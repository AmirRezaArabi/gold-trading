#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${PROJECT_DIR}/.env"
ENV_EXAMPLE="${PROJECT_DIR}/.env.example"
COMPOSE_FILE="docker-compose.yml"
COMPOSE_PROD="docker-compose.prod.yml"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()   { echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $*"; }
warn()  { echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING:${NC} $*"; }
error() { echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR:${NC} $*" >&2; }

generate_secret_key() {
    python3 -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())" 2>/dev/null \
        || openssl rand -hex 32
}

check_prerequisites() {
    log "Checking prerequisites..."

    local missing=0

    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Install it from https://docs.docker.com/get-docker/"
        missing=1
    fi

    if ! docker compose version &> /dev/null 2>&1; then
        error "Docker Compose is not installed or too old."
        missing=1
    fi

    if ! docker info > /dev/null 2>&1; then
        error "Docker daemon is not running."
        missing=1
    fi

    if (( missing )); then
        exit 1
    fi

    log "All prerequisites met."
}

setup_env() {
    if [[ -f "$ENV_FILE" ]]; then
        warn ".env file already exists. Skipping creation."
        return
    fi

    log "Creating .env file from template..."
    cp "$ENV_EXAMPLE" "$ENV_FILE"

    local secret_key
    secret_key=$(generate_secret_key)
    sed -i.bak "s/DJANGO_SECRET_KEY=.*/DJANGO_SECRET_KEY=${secret_key}/" "$ENV_FILE" 2>/dev/null \
        || sed -i '' "s/DJANGO_SECRET_KEY=.*/DJANGO_SECRET_KEY=${secret_key}/" "$ENV_FILE" 2>/dev/null \
        || sed -e "s|DJANGO_SECRET_KEY=.*|DJANGO_SECRET_KEY=${secret_key}|" "$ENV_FILE" > "${ENV_FILE}.tmp" && mv "${ENV_FILE}.tmp" "$ENV_FILE"

    local jwt_key
    jwt_key=$(generate_secret_key)
    sed -i.bak "s/^JWT_SIGNING_KEY=$/JWT_SIGNING_KEY=${jwt_key}/" "$ENV_FILE" 2>/dev/null \
        || sed -i '' "s/^JWT_SIGNING_KEY=$/JWT_SIGNING_KEY=${jwt_key}/" "$ENV_FILE" 2>/dev/null \
        || sed -e "s|^JWT_SIGNING_KEY=$|JWT_SIGNING_KEY=${jwt_key}|" "$ENV_FILE" > "${ENV_FILE}.tmp" && mv "${ENV_FILE}.tmp" "$ENV_FILE"

    rm -f "${ENV_FILE}.bak"
    log ".env file created with generated secrets."
}

build_images() {
    log "Building Docker images..."
    docker compose -f "$COMPOSE_FILE" build --parallel
    log "Docker images built."
}

start_services() {
    log "Starting all services..."
    docker compose -f "$COMPOSE_FILE" up -d postgres redis rabbitmq minio

    log "Waiting for infrastructure services..."
    sleep 10

    local retries=30
    while (( retries > 0 )); do
        if docker compose -f "$COMPOSE_FILE" exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
            log "PostgreSQL is ready."
            break
        fi
        retries=$((retries - 1))
        sleep 2
    done

    if (( retries == 0 )); then
        error "PostgreSQL failed to start."
        exit 1
    fi

    docker compose -f "$COMPOSE_FILE" up -d
    log "All services started."
}

run_migrations() {
    log "Running database migrations..."
    docker compose -f "$COMPOSE_FILE" exec -T backend python manage.py migrate --noinput
    log "Migrations complete."
}

create_superuser() {
    log "Creating Django superuser..."
    echo "from django.contrib.auth import get_user_model; User = get_user_model(); User.objects.filter(is_superuser=True).exists() or User.objects.create_superuser('admin', 'admin@gold-trading.com', 'admin')" \
        | docker compose -f "$COMPOSE_FILE" exec -T backend python manage.py shell --settings=config.settings.development
    log "Superuser created (admin / admin)."
}

seed_data() {
    log "Seeding initial data..."
    docker compose -f "$COMPOSE_FILE" exec -T backend python manage.py seed_data --settings=config.settings.development 2>/dev/null \
        || warn "Seed command not found. Skipping."
    log "Seeding complete."
}

health_check() {
    log "Running health check..."
    local retries=30
    while (( retries > 0 )); do
        if curl -sf http://localhost/healthz > /dev/null 2>&1; then
            log "Health check passed!"
            return 0
        fi
        retries=$((retries - 1))
        sleep 5
    done
    warn "Health check did not pass within timeout."
}

main() {
    cd "$PROJECT_DIR"

    log "=== Gold Trading Platform Setup ==="

    check_prerequisites
    setup_env
    build_images
    start_services
    run_migrations
    create_superuser
    seed_data
    health_check

    log ""
    log "=== Setup Complete ==="
    log ""
    log "Services:"
    log "  Frontend:   http://localhost:3000"
    log "  Backend:    http://localhost:8000"
    log "  API Docs:   http://localhost:8000/api/schema/swagger-ui/"
    log "  Admin:      http://localhost:8000/admin/"
    log "  RabbitMQ:   http://localhost:15672 (guest/guest)"
    log "  MinIO:      http://localhost:9001 (minioadmin/minioadmin)"
    log ""
    log "Default admin credentials: admin / admin"
}

main "$@"
