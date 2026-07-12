from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal
from typing import List, Optional


@dataclass
class OrderItemEntity:
    product_id: str
    seller_id: str
    store_name: str
    product_title: str
    quantity: Decimal
    price_per_unit: Decimal
    total_price: Decimal
    is_gold_by_gram: bool = False
    product_image: Optional[str] = None
    weight_grams: Optional[Decimal] = None
    id: Optional[str] = None

    def calculate_total(self) -> Decimal:
        if self.is_gold_by_gram and self.weight_grams:
            self.total_price = self.weight_grams * self.price_per_unit
        else:
            self.total_price = self.quantity * self.price_per_unit
        return self.total_price


@dataclass
class OrderEntity:
    user_id: str
    subtotal: Decimal
    total_amount: Decimal
    payment_method: str
    shipping_address: dict
    billing_address: dict
    currency: str = "USD"
    shipping_cost: Decimal = Decimal("0")
    discount_amount: Decimal = Decimal("0")
    coupon_code: Optional[str] = None
    notes: Optional[str] = None
    id: Optional[str] = None
    order_number: Optional[str] = None
    status: str = "pending"
    payment_status: str = "pending"
    estimated_delivery: Optional[datetime] = None
    items: List[OrderItemEntity] = field(default_factory=list)

    def calculate_total(self) -> Decimal:
        items_total = sum(item.total_price for item in self.items)
        self.subtotal = items_total
        self.total_amount = items_total + self.shipping_cost - self.discount_amount
        return self.total_amount
