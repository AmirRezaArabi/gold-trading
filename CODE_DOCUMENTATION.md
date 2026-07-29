# Gold Trading Platform - Code Documentation

## Project Overview

Full-stack gold trading platform with Django REST backend and Next.js frontend.
Users can buy/sell gold by the gram, convert cash to gold and vice versa, manage their gold wallets, and admins can manage prices, freeze wallets, and adjust balances.

### Technology Stack
- **Backend**: Django REST Framework, PostgreSQL (production), SQLite (dev)
- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui
- **Auth**: JWT (SimpleJWT + token blacklist), Guardian for object permissions
- **Storage**: Local filesystem (django-filebrowser) replacing AWS S3
- **Cache**: Redis (celery/caching)
- **Queue**: Celery + Redis/RabbitMQ

---

## Backend Structure (`gold-trading-backend/`)

### Key Apps
| App | Purpose |
|-----|---------|
| `apps/gold/` | Core gold trading: prices, wallets, trades, exchanges |
| `apps/authentication/` | User model, JWT, OTP |
| `apps/users/` | User profiles, addresses |
| `apps/sellers/` | Seller profiles, stores |
| `apps/products/` | Product catalog |
| `apps/orders/` | Order management |
| `apps/wallets/` | Fiat wallets |
| `apps/cms/` | Content management |
| `apps/analytics/` | Platform/seller analytics |

### Gold Models (`apps/gold/models.py`)

```
GoldPrice - Live gold price per gram, currency, source, is_active flag
GoldWallet - User gold balance in grams, frozen status
GoldWalletTransaction - Buy/sell/deposit/withdraw transactions
GoldTrade - Full trade record with fees, spread, platform cut
GoldExchange - Gold-to-gold conversion offers
GoldInventory - Seller/Platform gold inventory in grams
GoldGramOrder - By-gram purchase orders
AdjustmentLog - Admin wallet/inventory adjustments
```

### Serializers (`apps/gold/api/serializers.py`)

`GoldPriceSerializer` fields:
- `id`, `price_per_gram`, `currency`, `source`, `is_active`
- `buy_price` (computed = price_per_gram)
- `sell_price` (computed = price_per_gram * 0.97)
- `change_24h` (computed = 0)
- `change_percent_24h` (computed = 0)
- `high_24h` (computed = price_per_gram)
- `low_24h` (computed = price_per_gram)
- `updated_by`, `updated_by_email`, `created_at`, `updated_at`

### Gold Service (`apps/gold/services/gold_service.py`)

Key static methods:
- `get_current_price()` - Returns active price; seeds default 6,000,000 IRR if none exists (NO MORE 503!)
- `update_price()` - Admin creates new price
- `buy_gold_grams()` - Gold transfer between users
- `buy_with_cash()` - Buy gold with money wallet (3% fee, 2% spread)
- `sell_for_cash()` - Sell gold for money wallet
- `calculate_buy_preview()` / `calculate_sell_preview()` - Real-time calculation
- `freeze_wallet()` / `unfreeze_wallet()` - Admin wallet freeze
- `adjust_balance()` - Admin wallet/inventory adjustment
- `get_exchange_rate()` - Returns current rate for conversion
- `get_admin_dashboard()` - Stats for admin

### Views (`apps/gold/api/views.py`)

**GoldPriceViewSet** (Public): `/api/gold/prices/`
- `list` - List all active prices (paginated)
- `retrieve` - Get specific price
- `current_price` (GET `/api/gold/prices/current`) - Current live price
- `create`/`update` (Admin only)

**GoldInventoryViewSet** (Seller/Admin): `/api/gold/inventory/`
- CRUD for inventory managed by sellers or admins

**GoldWalletViewSet** (Authenticated): `/api/gold/wallets/`
- `balance` (GET) - User's gold balance
- `buy-grams` (POST) - Buy grams from seller
- `sell-grams` (POST) - Sell grams to seller
- `buy-with-cash` (POST) - Buy gold with money wallet
- `sell-for-cash` (POST) - Sell gold for money wallet
- `buy-preview` (POST) - Calculate buy result
- `sell-preview` (POST) - Calculate sell result
- `history` (GET) - Transaction history

**GoldExchangeViewSet** (Authenticated): `/api/gold/exchange/`
- `rate` (GET) - Current exchange rate

**AdminGoldViewSet** (Admin only): `/api/gold/admin/`
- `dashboard` - Overview stats
- `wallets` - All customer wallets
- `trades` - All trade records
- `adjustment-logs` - Adjustment history
- `freeze-wallet` (POST)
- `unfreeze-wallet` (POST)
- `adjust-balance` (POST)

**GoldGramOrderViewSet**: `/api/gold/orders/`
- By-gram purchase order tracking

### URL Configuration (`apps/gold/api/urls.py`)
```
/api/gold/prices/        -> GoldPriceViewSet
/api/gold/inventory/     -> GoldInventoryViewSet
/api/gold/wallets/       -> GoldWalletViewSet
/api/gold/exchange/      -> GoldExchangeViewSet
/api/gold/admin/         -> AdminGoldViewSet
/api/gold/orders/        -> GoldGramOrderViewSet
```

### 503 Fix (`apps/gold/services/gold_service.py:38-43`)

**Before (caused 503):**
```python
@staticmethod
def get_current_price() -> GoldPrice:
    price = GoldPriceRepository.get_active()
    if not price:
        raise GoldPriceError("No active gold price available.")
    return price
```

**After (no more 503):**
```python
@staticmethod
def get_current_price() -> GoldPrice:
    price = GoldPriceRepository.get_active()
    if price:
        return price
    price = GoldPriceRepository.create(
        price_per_gram=Decimal("6000000.00"),
        currency="IRR",
        source="system_default",
        is_active=True,
    )
    return price
```

---

## Frontend Structure (`gold-trading-frontend/`)

### Pages

```
app/
  (shop)/
    page.tsx                    - Homepage
    gold/
      page.tsx                  - Gold landing page
      buy/page.tsx             - Buy with money or grams
      sell/page.tsx            - Sell with fee breakdown
      history/page.tsx         - Transaction history
      wallet/page.tsx           - Wallet detail
      gold-landing-page-content.tsx
    help/page.tsx               - Help/support
    shipping/page.tsx           - Shipping info
    returns/page.tsx            - Returns policy
    warranty/page.tsx           - Warranty info
    faq/page.tsx                - FAQ
    exchange/page.tsx           - Cash <-> Gold conversion
  (admin)/
    admin/gold/page.tsx         - Admin gold management
  (auth)/
    login/page.tsx
    register/page.tsx
    verify-otp/page.tsx
```

### Types (`types/gold.ts`)

**GoldPrice Interface:**
```typescript
interface GoldPrice {
  id, price_per_gram, currency, source, is_active,
  buy_price, sell_price, change_24h, change_percent_24h,
  high_24h, low_24h, updated_by, updated_by_email,
  created_at, updated_at,
  // Legacy aliases
  buyPrice, sellPrice, change24h, changePercent24h,
  high24h, low24h
}
```

**GoldWallet Interface:**
```typescript
interface GoldWallet {
  id, user, user_email, balance_grams, is_frozen,
  frozen_at, frozen_by, created_at, updated_at,
  // Legacy aliases
  balance, currentValue, profitLoss, profitLossPercent,
  totalInvested, averageBuyPrice
}
```

**GoldWalletTransaction Interface:**
```typescript
interface GoldWalletTransaction {
  id, wallet, wallet_id, amount_grams, transaction_type,
  balance_after, reference_id, description, created_at,
  // Legacy aliases
  type, grams, pricePerGram, totalAmount, status, createdAt
}
```

### Hooks (`hooks/`)
- `use-gold.ts` - Gold price queries
- `use-gold-buy.ts` - Buy mutations (money + grams)
- `use-gold-sell.ts` - Sell mutations
- `use-gold-history.ts` - Transaction history
- `use-gold-wallet.ts` - Wallet balance queries and mutations
- `use-admin-gold.ts` - Admin gold management (dashboard, wallets, trades, freeze, adjust)
- `use-exchange-rate.ts` - Exchange rate queries and mutations
- `use-adjustment-logs.ts` - Adjustment log queries
- `use-all-wallets.ts` - Admin wallet listing

### API Client (`lib/api/gold-api.ts`)

```typescript
goldApi (base: /api/gold)
  .get('/prices/')              -> GoldPrice[]
  .get('/prices/current')       -> GoldPrice (latest active)
  .get('/wallets/me')           -> GoldWallet
  .get('/wallets/me/history')   -> GoldWalletTransaction[]
  .post('/wallets/buy-with-cash', data)
  .post('/wallets/sell-for-cash', data)
  .post('/wallets/buy-preview', data)
  .post('/wallets/sell-preview', data)
  .post('/wallets/buy-grams', data)
  .post('/wallets/sell-grams', data)

adminGoldApi (base: /api/gold/admin)
  .get('/dashboard')            -> admin stats
  .get('/wallets')              -> all wallets
  .get('/trades')               -> all trades
  .get('/adjustment-logs')      -> logs
  .post('/freeze-wallet', data)
  .post('/unfreeze-wallet', data)
  .post('/adjust-balance', data)

exchangeApi (base: /api/gold/exchange)
  .get('/rate')                 -> exchange rate
```

### Navigation (`components/layout/header.tsx`, `components/layout/mobile-nav.tsx`)

Main nav links: Home, Categories, Investment Gold, Conversion, Help, Shipping, Returns, Warranty, FAQ

---

## Configuration

### Django Settings (`config/settings/base.py`)

Key settings:
- `DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"` (replaced S3)
- `FILEBROWSER_DIRECTORY = "uploads/"`
- `INSTALLED_APPS` includes: `filebrowser`, `versatileimagefield`
- Removed: `storages`, all AWS_* settings

### AWS Replacement

**Before (S3):**
```python
DEFAULT_FILE_STORAGE = "storages.backends.s3boto3.S3Boto3Storage"
AWS_ACCESS_KEY_ID = config("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = config("AWS_SECRET_ACCESS_KEY")
AWS_STORAGE_BUCKET_NAME = config("AWS_STORAGE_BUCKET_NAME")
...
```

**After (Django Filebrowser + Local Storage):**
```python
DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"
FILEBROWSER_DIRECTORY = "uploads/"
```

Installed packages: `django-filebrowser==5.0.0`, `django-versatileimagefield==3.1`

---

## Running the Project

### Backend
```bash
cd gold-trading-backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd gold-trading-frontend
npm install
npm run dev
```

### Verification
```bash
# Backend
python manage.py check

# Frontend TypeScript
cd gold-trading-frontend && npx tsc --noEmit

# Frontend ESLint
cd gold-trading-frontend && npx next lint
```

---

## How to Make Changes

### Adding a New API Endpoint (Backend)
1. Add method to appropriate ViewSet in `apps/gold/api/views.py`
2. The URL is auto-generated by ViewSet router
3. Add serializer if needed in `apps/gold/api/serializers.py`
4. Add model logic in `apps/gold/services/gold_service.py`

### Adding a New Frontend Page
1. Create directory in `app/(shop)/your-page/`
2. Add `page.tsx` with proper metadata
3. Add link to `components/layout/header.tsx` and `mobile-nav.tsx`
4. Add TypeScript types if needed in `types/gold.ts`

### Adding New Data Models
1. Add model to `apps/gold/models.py`
2. Create migration: `python manage.py makemigrations gold`
3. Add serializer to `apps/gold/api/serializers.py`
4. Add viewset actions or new ViewSet to `apps/gold/api/views.py`
5. Register in `apps/gold/api/urls.py`

### Modifying the Gold Price Calculation
- Edit `apps/gold/domain/services.py` for percentage changes (platform fee, spread)
- Platform fee: 3% (`PLATFORM_FEE_PERCENT`)
- Platform spread: 2% (`PLATFORM_SPREAD_PERCENT`)

### File Uploads
- Files are stored locally in `media/uploads/` directory
- Access via `/media/uploads/filename`
- For production, switch `DEFAULT_FILE_STORAGE` to S3 or CDN-backed storage

---

## Key File Paths Summary

### Backend
| File | Purpose |
|------|---------|
| `apps/gold/models.py` | Gold database models |
| `apps/gold/api/serializers.py` | API serialization (incl. computed fields) |
| `apps/gold/api/views.py` | API endpoints (ViewSets) |
| `apps/gold/api/urls.py` | URL routing |
| `apps/gold/services/gold_service.py` | Business logic |
| `apps/gold/domain/services.py` | Calculation constants (fee %, spread %) |
| `apps/gold/repositories/gold_repository.py` | Database query layer |
| `core/exceptions.py` | Custom error classes (+custom exception handler) |
| `config/settings/base.py` | Django settings (file storage config) |
| `apps/gold/migrations/0002_gold_by_gram_models_v2.py` | Latest migration |

### Frontend
| File | Purpose |
|------|---------|
| `types/gold.ts` | TypeScript interfaces for gold types |
| `lib/api/gold-api.ts` | API client functions |
| `lib/api/admin-gold-api.ts` | Admin API client |
| `hooks/use-gold*.ts` | React Query hooks |
| `components/layout/header.tsx` | Desktop navigation |
| `components/layout/mobile-nav.tsx` | Mobile navigation |
| `app/(shop)/gold/page.tsx` | Gold landing page |
| `app/(shop)/gold/buy/page.tsx` | Buy page |
| `app/(shop)/gold/sell/page.tsx` | Sell page |
| `app/(shop)/gold/history/page.tsx` | History page |
| `app/(shop)/gold/wallet/page.tsx` | Wallet detail |
| `app/(shop)/exchange/page.tsx` | Cash<->Gold conversion |
| `app/(shop)/help/page.tsx` | Help page |
| `app/(shop)/shipping/page.tsx` | Shipping page |
| `app/(shop)/returns/page.tsx` | Returns page |
| `app/(shop)/warranty/page.tsx` | Warranty page |
| `app/(shop)/faq/page.tsx` | FAQ page |
| `app/(admin)/admin/gold/page.tsx` | Admin gold management |
| `app/page.tsx` | Homepage |
