from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import List, Optional


@dataclass
class SellerAnalyticsEntity:
    date: date
    seller_id: str
    total_orders: int = 0
    total_revenue: Decimal = Decimal("0")
    total_products_sold: int = 0
    new_customers: int = 0
    returning_customers: int = 0
    average_order_value: Decimal = Decimal("0")
    views_count: int = 0
    id: Optional[str] = None


@dataclass
class ProductAnalyticsEntity:
    date: date
    product_id: str
    views: int = 0
    unique_views: int = 0
    add_to_cart: int = 0
    purchases: int = 0
    revenue: Decimal = Decimal("0")
    id: Optional[str] = None


@dataclass
class PlatformAnalyticsEntity:
    date: date
    total_users: int = 0
    active_users: int = 0
    total_sellers: int = 0
    total_orders: int = 0
    total_revenue: Decimal = Decimal("0")
    total_products: int = 0
    gold_price: Optional[Decimal] = None
    gold_volume_traded: Decimal = Decimal("0")
    id: Optional[str] = None


@dataclass
class SellerDashboardData:
    total_revenue: Decimal = Decimal("0")
    total_orders: int = 0
    average_order_value: Decimal = Decimal("0")
    total_products_sold: int = 0
    new_customers: int = 0
    returning_customers: int = 0
    views_count: int = 0
    top_products: List[dict] = field(default_factory=list)
    daily_analytics: List[dict] = field(default_factory=list)


@dataclass
class AdminDashboardData:
    total_revenue: Decimal = Decimal("0")
    total_orders: int = 0
    total_users: int = 0
    active_sellers: int = 0
    total_products: int = 0
    active_users: int = 0
    gold_price_history: List[dict] = field(default_factory=list)
    top_categories: List[dict] = field(default_factory=list)
    daily_analytics: List[dict] = field(default_factory=list)
