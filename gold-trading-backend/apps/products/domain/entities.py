from dataclasses import dataclass
from decimal import Decimal
from typing import Optional
from uuid import UUID


@dataclass
class CategoryEntity:
    id: UUID
    name: str
    slug: str
    description: str
    parent_id: Optional[UUID]
    is_active: bool
    sort_order: int
    level: int


@dataclass
class BrandEntity:
    id: UUID
    name: str
    slug: str
    description: str
    is_active: bool


@dataclass
class ProductEntity:
    id: UUID
    store_id: UUID
    title: str
    slug: str
    description: str
    product_type: str
    category_id: Optional[UUID]
    brand_id: Optional[UUID]
    weight: Decimal
    purity: str
    gold_karat: int
    making_fee: Decimal
    profit_percentage: Decimal
    vat_percentage: Decimal
    is_active: bool
    is_featured: bool
    stock_quantity: int
    minimum_order_quantity: Decimal
    views_count: int
    sales_count: int
    average_rating: Decimal
    review_count: int
