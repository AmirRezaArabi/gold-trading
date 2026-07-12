from dataclasses import dataclass, field
from decimal import Decimal
from typing import List, Optional


@dataclass
class WalletEntity:
    user_id: str
    balance: Decimal = Decimal("0")
    currency: str = "USD"
    is_active: bool = True
    id: Optional[str] = None

    def can_debit(self, amount: Decimal) -> bool:
        return self.is_active and self.balance >= amount

    def credit(self, amount: Decimal) -> Decimal:
        self.balance += amount
        return self.balance

    def debit(self, amount: Decimal) -> Decimal:
        self.balance -= amount
        return self.balance


@dataclass
class WalletTransactionEntity:
    wallet_id: str
    amount: Decimal
    transaction_type: str
    balance_after: Decimal
    description: str = ""
    reference_id: Optional[str] = None
    id: Optional[str] = None


@dataclass
class CartItemEntity:
    cart_id: str
    product_id: str
    quantity: Decimal = Decimal("1")
    weight_grams: Optional[Decimal] = None
    custom_price: Optional[Decimal] = None
    id: Optional[str] = None


@dataclass
class CartItemSummary:
    cart_item_id: str
    product_id: str
    product_title: str
    quantity: Decimal
    weight_grams: Optional[Decimal]
    unit_price: Decimal
    line_total: Decimal
    is_gold_by_gram: bool


@dataclass
class CartSummary:
    items: List[CartItemSummary] = field(default_factory=list)
    subtotal: Decimal = Decimal("0")
    total: Decimal = Decimal("0")
    item_count: int = 0
