#!/usr/bin/env bash
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:-/opt/gold-trading}"
COMPOSE_FILE="docker-compose.yml"
COMPOSE_PROD="docker-compose.prod.yml"
HEALTH_URL="http://localhost/healthz"
HEALTH_TIMEOUT=180
ROLLBACK_SHA=""

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()   { echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $*"; }
warn()  { echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $*"; }
error() { echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $*" >&2; }

cleanup() {
    if [[ -n "$ROLLBACK_SHA" ]]; then
        warn "Deployment failed. Rolling back to $ROLLBACK_SHA..."
        cd "$DEPLOY_DIR"
        git reset --hard "$ROLLBACK_SHA"
        docker compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD" up -d --remove-orphans
        log "Rollback complete."
    fi
}
trap cleanup ERR

health_check() {
    local elapsed=0
    log "Running health check..."
    while (( elapsed < HEALTH_TIMEOUT )); do
        if curl -sf "$HEALTH_URL" > /dev/null 2>&1; then
            log "Health check passed."
            return 0
        fi
        sleep 5
        elapsed=$((elapsed + 5))
    done
    error "Health check failed after ${HEALTH_TIMEOUT}s"
    return 1
}

main() {
    log "Starting deployment..."

    cd "$DEPLOY_DIR"

    ROLLBACK_SHA=$(git rev-parse HEAD)
    log "Current commit: $ROLLBACK_SHA"

    log "Pulling latest code..."
    git fetch origin main
    git reset --hard origin/main

    NEW_SHA=$(git rev-parse HEAD)
    if [[ "$ROLLBACK_SHA" == "$NEW_SHA" ]]; then
        log "No new commits. Skipping deployment."
        exit 0
    fi
    log "New commit: $NEW_SHA"

    log "Building Docker images..."
    docker compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD" build --parallel

    log "Running database migrations..."
    docker compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD" run --rm \
        backend python manage.py migrate --noinput

    log "Collecting static files..."
    docker compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD" run --rm \
        backend python manage.py collectstatic --noinput

    log "Restarting services..."
    docker compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD" up -d --remove-orphans

    health_check

    ROLLBACK_SHA=""
    log "Deployment successful! ($ROLLBACK_SHA -> $NEW_SHA)"
}

main "$@"
