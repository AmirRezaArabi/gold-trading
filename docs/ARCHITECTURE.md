# Gold Trading Platform - Architecture Document

## 1. System Overview

A production-ready multi-vendor gold marketplace supporting thousands of sellers and millions of users. Specialized for gold jewelry, investment gold, and gold-by-gram trading.

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENTS                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│  │ Web App  │  │Mobile App│  │  Admin   │                  │
│  │(Next.js) │  │  (PWA)   │  │  Panel   │                  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘                 │
└───────┼──────────────┼──────────────┼───────────────────────┘
        │              │              │
        ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────┐
│                    NGINX (Reverse Proxy)                     │
│            TLS Termination / Rate Limiting / CORS            │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  API Gateway │ │  WebSocket   │ │  Static CDN  │
│  (DRF v1/)   │ │  (Channels)  │ │  (MinIO/S3)  │
└──────┬───────┘ └──────┬───────┘ └──────────────┘
       │                │
       ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   Auth   │ │ Products │ │  Orders  │ │  Gold    │      │
│  │ Service  │ │ Service  │ │ Service  │ │ Service  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ Wallet   │ │ Reviews  │ │Notif.    │ │ Search   │      │
│  │ Service  │ │ Service  │ │ Service  │ │ Service  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  PostgreSQL  │ │    Redis     │ │   RabbitMQ   │
│  (Primary DB)│ │  (Cache/Pub) │ │  (Celery)    │
└──────────────┘ └──────────────┘ └──────────────┘
```

## 3. Backend Architecture - Clean Architecture

### 3.1 Layer Separation

```
gold-trading-backend/
├── goldTradingBackend/          # Django project settings
├── apps/                        # All Django apps
│   ├── authentication/          # Auth, JWT, OTP
│   ├── users/                   # User profiles, addresses
│   ├── sellers/                 # Seller management, stores
│   ├── products/                # Products, categories, brands
│   ├── gold/                    # Gold pricing, inventory, grams
│   ├── orders/                  # Order processing, status
│   ├── wallets/                 # Wallet, gold wallet
│   ├── reviews/                 # Reviews, ratings
│   ├── notifications/           # Email, SMS, push, in-app
│   ├── search/                  # Advanced search
│   ├── coupons/                 # Coupons, discounts
│   ├── shipping/                # Shipping management
│   ├── cms/                     # CMS content
│   ├── analytics/               # Analytics, reports
│   └── ai/                      # AI features
├── core/                        # Shared utilities
│   ├── exceptions.py
│   ├── pagination.py
│   ├── permissions.py
│   ├── mixins.py
│   └── utils.py
├── config/                      # Configuration
│   ├── settings/
│   │   ├── base.py
│   │   ├── development.py
│   │   ├── production.py
│   │   └── testing.py
│   ├── urls.py
│   ├── celery.py
│   └── asgi.py
└── requirements/
    ├── base.txt
    ├── development.txt
    └── production.txt
```

### 3.2 Layer Responsibilities

**Domain Layer** (within each app's `domain/`):
- Business entities and value objects
- Domain services (pricing logic, gold calculations)
- Domain events
- Repository interfaces (abstract)

**Application Layer** (within each app's `services/`):
- Use cases / application services
- DTOs for data transfer
- Orchestrates domain objects and infrastructure

**Infrastructure Layer** (within each app's `repositories/` and `infrastructure/`):
- Django ORM repository implementations
- External service integrations (email, SMS, payment)
- File storage (MinIO/S3)
- Cache implementations (Redis)

**Presentation Layer** (within each app's `api/`):
- DRF serializers
- DRF viewsets and views
- URL routing
- API documentation (Swagger)

### 3.3 Per-App Structure

```
apps/products/
├── __init__.py
├── admin.py
├── apps.py
├── domain/
│   ├── __init__.py
│   ├── entities.py          # Product, Category, Brand entities
│   ├── value_objects.py     # GoldKarat, Weight, Price
│   ├── services.py          # DynamicPricingService
│   ├── events.py            # ProductCreated, PriceChanged
│   └── repositories.py      # Abstract repository interfaces
├── services/
│   ├── __init__.py
│   ├── product_service.py   # Application service
│   └── category_service.py
├── repositories/
│   ├── __init__.py
│   ├── product_repository.py  # Django ORM implementation
│   └── category_repository.py
├── api/
│   ├── __init__.py
│   ├── serializers.py
│   ├── viewsets.py
│   ├── urls.py
│   └── filters.py
├── models.py                # Django models
├── migrations/
└── tests/
```

## 4. Database Design

### 4.1 Entity Relationship Summary

- **User** 1:1 **UserProfile**
- **User** 1:1 **SellerProfile**
- **User** 1:N **Address**
- **User** 1:1 **Wallet**
- **User** 1:1 **GoldWallet**
- **User** 1:N **Order**
- **User** 1:N **Review**
- **SellerProfile** 1:N **Store**
- **Store** 1:N **Product**
- **Store** 1:N **StoreRating**
- **Product** N:1 **Category**
- **Product** N:1 **Brand**
- **Product** 1:N **ProductImage**
- **Product** 1:N **ProductVideo**
- **Product** 1:N **Review**
- **Product** 1:N **OrderItem**
- **Product** 1:N **GoldInventory**
- **GoldPrice** (singleton - live price per gram)
- **Order** 1:N **OrderItem**
- **Order** 1:N **Payment**
- **Order** 1:N **OrderStatusHistory**
- **Wallet** 1:N **WalletTransaction**
- **GoldWallet** 1:N **GoldWalletTransaction**
- **Coupon** M:N **User** (via CouponUsage)
- **User** M:N **Product** (via Wishlist)
- **User** M:N **Product** (via Compare)

### 4.2 Key Tables (40+ tables)

See `docs/DATABASE_SCHEMA.md` for complete schema.

## 5. Dynamic Pricing Engine

```
Price = (GoldPricePerGram × WeightGrams) + MakingFee + (ProfitPercentage × Subtotal) + (VATPercentage × (Subtotal + Profit))

Where:
  - GoldPricePerGram: Admin-managed, updated in real-time
  - WeightGrams: Product weight in grams
  - MakingFee: Seller-defined manufacturing cost
  - ProfitPercentage: Seller-defined profit margin
  - VATPercentage: Configurable tax rate
```

## 6. Gold Wallet System

- Users accumulate gold in grams through purchases
- Each gram transaction is immutable and auditable
- Supported operations: buy, sell, transfer, convert_to_jewelry, withdraw, deposit
- Balance calculated as sum of all positive transactions minus negatives
- Atomic operations using database transactions

## 7. API Design

### 7.1 Versioned REST API

```
/api/v1/auth/register/
/api/v1/auth/login/
/api/v1/auth/refresh/
/api/v1/auth/otp/send/
/api/v1/auth/otp/verify/

/api/v1/products/
/api/v1/products/{id}/
/api/v1/products/{id}/price/
/api/v1/products/search/

/api/v1/categories/
/api/v1/brands/

/api/v1/orders/
/api/v1/orders/{id}/
/api/v1/orders/{id}/status/

/api/v1/wallet/
/api/v1/wallet/deposit/
/api/v1/wallet/withdraw/

/api/v1/gold-wallet/
/api/v1/gold-wallet/buy/
/api/v1/gold-wallet/sell/
/api/v1/gold-wallet/history/

/api/v1/sellers/stores/
/api/v1/sellers/stores/{id}/
/api/v1/sellers/stores/{id}/products/
/api/v1/sellers/stores/{id}/inventory/

/api/v1/reviews/
/api/v1/reviews/{id}/

/api/v1/admin/gold-price/
/api/v1/admin/users/
/api/v1/admin/sellers/
/api/v1/admin/orders/
/api/v1/admin/reports/
```

### 7.2 Authentication Flow

```
1. User registers with email/phone
2. OTP sent via SMS/email
3. User verifies OTP
4. JWT access token (15min) + refresh token (7 days) issued
5. Access token used in Authorization: Bearer <token>
6. Refresh token used to obtain new access tokens
```

## 8. Security Architecture

- JWT with RS256 signing
- Refresh token rotation
- Rate limiting: 100 req/min for API, 5 req/min for auth
- RBAC with 4 roles: Customer, Seller, Admin, Super Admin
- CORS restricted to frontend domain
- CSRF protection for session-based routes
- SQL injection: Django ORM parameterized queries
- XSS: Output encoding via Django templates + React
- File upload validation: type, size, content inspection
- Audit logging for all state changes
- Encryption at rest for sensitive data

## 9. Scalability Strategy

- **Horizontal**: Stateless API servers behind load balancer
- **Database**: Read replicas, connection pooling (pgbouncer)
- **Cache**: Redis cluster for session, product cache, gold price
- **Queue**: RabbitMQ for async tasks (email, notifications, reports)
- **Search**: PostgreSQL full-text search (upgradeable to Elasticsearch)
- **Storage**: MinIO/S3 for media files with CDN
- **WebSocket**: Django Channels with Redis backend for real-time updates

## 10. Deployment Architecture

```
GitHub Actions CI/CD
    → Build Docker images
    → Run tests
    → Deploy to production

Production:
    Docker Compose (or Kubernetes)
    ├── Nginx (reverse proxy, static files)
    ├── Django API (gunicorn, 4 workers)
    ├── Django Channels (daphne, WebSocket)
    ├── Celery Worker (4 concurrency)
    ├── Celery Beat (scheduled tasks)
    ├── PostgreSQL 16
    ├── Redis 7
    ├── RabbitMQ 3
    └── MinIO (S3 compatible storage)
```
