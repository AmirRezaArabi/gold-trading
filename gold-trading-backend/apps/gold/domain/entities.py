from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from typing import Optional


@dataclass
class GoldPriceEntity:
    price_per_gram: Decimal
    currency: str = "USD"
    source: str = "admin"
    is_active: bool = True
    updated_by_id: Optional[str] = None
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


@dataclass
class GoldInventoryEntity:
    seller_id: str
    total_grams: Decimal = Decimal("0.000")
    available_grams: Decimal = Decimal("0.000")
    reserved_grams: Decimal = Decimal("0.000")
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    last_updated: Optional[datetime] = None


@dataclass
class GoldWalletEntity:
    user_id: str
    balance_grams: Decimal = Decimal("0.000")
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
