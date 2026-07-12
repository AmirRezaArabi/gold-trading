from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from typing import Optional


@dataclass
class SellerProfileEntity:
    user_id: str
    business_name: str
    business_registration_number: str
    tax_id: str
    business_type: str
    description: str = ""
    logo: Optional[str] = None
    is_verified: bool = False
    verification_date: Optional[datetime] = None
    commission_rate: Decimal = Decimal("5.00")
    total_sales: int = 0
    total_revenue: Decimal = Decimal("0.00")
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


@dataclass
class StoreEntity:
    seller_id: str
    name: str
    description: str = ""
    logo: Optional[str] = None
    banner: Optional[str] = None
    city: str = ""
    country: str = ""
    phone: str = ""
    email: str = ""
    website: str = ""
    is_active: bool = True
    is_featured: bool = False
    commission_rate: Decimal = Decimal("5.00")
    average_rating: Decimal = Decimal("0.00")
    total_orders: int = 0
    total_products: int = 0
    id: Optional[str] = None
    slug: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


@dataclass
class StoreRatingEntity:
    store_id: str
    user_id: str
    rating: int
    comment: str = ""
    id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    def __post_init__(self):
        if not 1 <= self.rating <= 5:
            raise ValueError("Rating must be between 1 and 5.")


@dataclass
class SellerStatsEntity:
    total_stores: int = 0
    active_stores: int = 0
    total_products: int = 0
    total_orders: int = 0
    total_revenue: Decimal = Decimal("0.00")
    average_rating: Decimal = Decimal("0.00")
    commission_rate: Decimal = Decimal("5.00")


@dataclass
class StoreStatsEntity:
    total_products: int = 0
    total_orders: int = 0
    average_rating: Decimal = Decimal("0.00")
    total_ratings: int = 0
    active_products: int = 0
