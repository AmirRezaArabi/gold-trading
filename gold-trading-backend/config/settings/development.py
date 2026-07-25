from .base import *  # noqa: F401,F403

DEBUG = True

ALLOWED_HOSTS = ALLOWED_HOSTS + ["testserver", "localhost", "127.0.0.1", "192.168.113.93"]

# Database - SQLite (no PostgreSQL)
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

# Redis -> InMemory
CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels.layers.InMemoryChannelLayer",
    },
}

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
    },
}

# Celery -> sync (no RabbitMQ, no Redis)
CELERY_BROKER_URL = "memory://"
CELERY_RESULT_BACKEND = "cache+memory://"
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True
CELERY_BEAT_SCHEDULER = None

# File storage -> local (no MinIO/S3)
DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"

# CORS - Allow all origins in development
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True

# Disable authentication/permissions for development
REST_FRAMEWORK["DEFAULT_AUTHENTICATION_CLASSES"] = (
    "core.dev_middleware.DevAuth",
)
REST_FRAMEWORK["DEFAULT_PERMISSION_CLASSES"] = (
    "rest_framework.permissions.AllowAny",
)
