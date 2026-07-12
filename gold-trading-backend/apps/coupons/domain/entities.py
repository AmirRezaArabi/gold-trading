from dataclasses import dataclass
from decimal import Decimal
from typing import Optional


@dataclass
class CouponEntity:
    code: str
    discount_type: str
    discount_value: Decimal
    minimum_purchase: Decimal = Decimal("0")
    maximum_discount: Optional[Decimal] = None
    usage_limit: Optional[int] = None
    usage_count: int = 0
    per_user_limit: int = 1
    is_active: bool = True
    applicable_to: str = "all"
    seller_id: Optional[str] = None
    id: Optional[str] = None

    def is_valid(self) -> bool:
        from django.utils import timezone
        from apps.coupons.models import Coupon

        coupon = Coupon.objects.get(pk=self.id) if self.id else None
        if not coupon:
            return False
        now = timezone.now()
        if not self.is_active:
            return False
        if self.usage_limit is not None and self.usage_count >= self.usage_limit:
            return False
        if coupon.start_date and now < coupon.start_date:
            return False
        if coupon.end_date and now > coupon.end_date:
            return False
        return True

    def calculate_discount(self, subtotal: Decimal) -> Decimal:
        if self.discount_type == "percentage":
            discount = subtotal * self.discount_value / Decimal("100")
            if self.maximum_discount and discount > self.maximum_discount:
                return self.maximum_discount
            return discount
        return min(self.discount_value, subtotal)


@dataclass
class CouponUsageEntity:
    coupon_id: str
    user_id: str
    order_id: str
    used_at: Optional[str] = None
    id: Optional[str] = None
