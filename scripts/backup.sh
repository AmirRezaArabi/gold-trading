#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP=$(date +'%Y%m%d_%H%M%S')
BACKUP_DIR="/tmp/backups"
BACKUP_FILE="gold_trading_${TIMESTAMP}.sql.gz"
RETENTION_DAYS=30
S3_BUCKET="${BACKUP_S3_BUCKET:-gold-trading-backups}"
DB_NAME="${DB_NAME:-gold_trading}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

log()  { echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $*"; }
error() { echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $*" >&2; }

mkdir -p "$BACKUP_DIR"

log "Starting database backup..."

log "Dumping PostgreSQL database..."
PGPASSWORD="${DB_PASSWORD:-postgres}" pg_dump \
    -h "$DB_HOST" \
    -p "$DB_PORT" \
    -U "$DB_USER" \
    -d "$DB_NAME" \
    --no-owner \
    --no-privileges \
    --clean \
    --if-exists \
    | gzip > "${BACKUP_DIR}/${BACKUP_FILE}"

BACKUP_SIZE=$(du -h "${BACKUP_DIR}/${BACKUP_FILE}" | cut -f1)
log "Backup created: ${BACKUP_FILE} (${BACKUP_SIZE})"

if command -v aws &> /dev/null; then
    log "Uploading to S3: s3://${S3_BUCKET}/backups/${BACKUP_FILE}"
    aws s3 cp \
        "${BACKUP_DIR}/${BACKUP_FILE}" \
        "s3://${S3_BUCKET}/backups/${BACKUP_FILE}" \
        --storage-class STANDARD_IA \
        --only-show-errors
    log "Upload complete."
else
    warn "AWS CLI not found. Skipping S3 upload."
fi

log "Cleaning up backups older than ${RETENTION_DAYS} days..."
find "$BACKUP_DIR" -name "gold_trading_*.sql.gz" -type f -mtime "+${RETENTION_DAYS}" -delete

if command -v aws &> /dev/null; then
    CUTOFF_DATE=$(date -d "-${RETENTION_DAYS} days" +'%Y%m%d_%H%M%S' 2>/dev/null || date -v "-${RETENTION_DAYS}d" +'%Y%m%d_%H%M%S' 2>/dev/null || echo "")
    if [[ -n "$CUTOFF_DATE" ]]; then
        aws s3 ls "s3://${S3_BUCKET}/backups/" | while read -r line; do
            FILE_DATE=$(echo "$line" | awk '{print $4}' | grep -oP '\d{8}_\d{6}' | head -1)
            if [[ -n "$FILE_DATE" && "$FILE_DATE" < "$CUTOFF_DATE" ]]; then
                FILE_NAME=$(echo "$line" | awk '{print $4}')
                log "Deleting old backup: $FILE_NAME"
                aws s3 rm "s3://${S3_BUCKET}/backups/${FILE_NAME}" --only-show-errors
            fi
        done
    fi
fi

log "Backup completed successfully."
