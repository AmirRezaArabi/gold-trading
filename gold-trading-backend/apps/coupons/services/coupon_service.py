from decimal import Decimal
from typing import Optional

from django.db.models import QuerySet
from django.db import transaction as db_transaction
from django.utils import timezone

from core.exceptions import ApplicationError, NotFoundError, ValidationError

from apps.coupons.domain.entities import CouponEntity, CouponUsageEntity
from apps.coupons.models import Coupon
from apps.coupons.repositories.coupon_repository import (
    CouponRepository,
    CouponUsageRepository,
)


class CouponService:
    def __init__(self):
        self.coupon_repo = CouponRepository()
        self.usage_repo = CouponUsageRepository()

    def create_coupon(self, seller=None, **kwargs) -> Coupon:
        code = kwargs.get("code", "")
        if self.coupon_repo.code_exists(code):
            raise ApplicationError(
                "A coupon with this code already exists.",
                code="coupon_code_exists",
            )

        start_date = kwargs.get("start_date")
        end_date = kwargs.get("end_date")
        if start_date and end_date and end_date < start_date:
            raise ValidationError("End date must be after start date.")

        discount_type = kwargs.get("discount_type", "percentage")
        discount_value = kwargs.get("discount_value", Decimal("0"))
        if discount_value <= 0:
            raise ValidationError("Discount value must be greater than zero.")
        if discount_type == "percentage" and discount_value > 100:
            raise ValidationError("Percentage discount cannot exceed 100%.")

        coupon = self.coupon_repo.create(seller=seller, **kwargs)
        return coupon

    def update_coupon(self, coupon_id: str, user, **kwargs) -> Coupon:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundError("Coupon not found.")

        if user.role not in ("admin", "super_admin"):
            if coupon.seller and coupon.seller != user:
                raise ApplicationError(
                    "You can only edit your own coupons.",
                    code="permission_denied",
                    status_code=403,
                )

        if "code" in kwargs:
            new_code = kwargs["code"]
            if self.coupon_repo.code_exists(new_code, exclude_id=coupon.id):
                raise ApplicationError(
                    "A coupon with this code already exists.",
                    code="coupon_code_exists",
                )

        if "discount_type" in kwargs or "discount_value" in kwargs:
            discount_type = kwargs.get("discount_type", coupon.discount_type)
            discount_value = kwargs.get("discount_value", coupon.discount_value)
            if discount_value <= 0:
                raise ValidationError("Discount value must be greater than zero.")
            if discount_type == "percentage" and discount_value > 100:
                raise ValidationError("Percentage discount cannot exceed 100%.")

        coupon = self.coupon_repo.update(coupon, **kwargs)
        return coupon

    def delete_coupon(self, coupon_id: str, user) -> None:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundError("Coupon not found.")
        if user.role not in ("admin", "super_admin"):
            if coupon.seller and coupon.seller != user:
                raise ApplicationError(
                    "You can only delete your own coupons.",
                    code="permission_denied",
                    status_code=403,
                )
        self.coupon_repo.delete(coupon)

    def get_coupon(self, coupon_id: str) -> Coupon:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundError("Coupon not found.")
        return coupon

    def get_coupons(self, user=None, is_active=None) -> QuerySet:
        if user and user.role in ("admin", "super_admin"):
            return self.coupon_repo.get_all()
        if user and user.role == "seller":
            if is_active:
                return self.coupon_repo.get_active_by_seller(user)
            return self.coupon_repo.get_by_seller(user)
        if is_active:
            return self.coupon_repo.get_active()
        return self.coupon_repo.get_all()

    def validate_coupon(self, code: str, user, subtotal: Decimal) -> Coupon:
        coupon = self.coupon_repo.get_by_code(code)
        if not coupon:
            raise NotFoundError("Coupon not found.")

        if not coupon.is_active:
            raise ApplicationError(
                "This coupon is no longer active.",
                code="coupon_inactive",
            )

        now = timezone.now()
        if coupon.start_date and now < coupon.start_date:
            raise ApplicationError(
                "This coupon is not yet valid.",
                code="coupon_not_started",
            )
        if coupon.end_date and now > coupon.end_date:
            raise ApplicationError(
                "This coupon has expired.",
                code="coupon_expired",
            )

        if coupon.usage_limit is not None and coupon.usage_count >= coupon.usage_limit:
            raise ApplicationError(
                "This coupon has reached its usage limit.",
                code="coupon_usage_limit",
            )

        user_usage_count = self.usage_repo.count_uses_by_user(coupon, user)
        if user_usage_count >= coupon.per_user_limit:
            raise ApplicationError(
                "You have already used this coupon the maximum number of times.",
                code="coupon_per_user_limit",
            )

        if subtotal < coupon.minimum_purchase:
            raise ApplicationError(
                f"Minimum purchase amount is {coupon.minimum_purchase}.",
                code="coupon_minimum_purchase",
            )

        return coupon

    def calculate_discount(
        self, coupon: Coupon, subtotal: Decimal
    ) -> Decimal:
        if coupon.discount_type == "percentage":
            discount = subtotal * coupon.discount_value / Decimal("100")
            if coupon.maximum_discount and discount > coupon.maximum_discount:
                discount = coupon.maximum_discount
            return discount.quantize(Decimal("0.01"))
        return min(coupon.discount_value, subtotal).quantize(Decimal("0.01"))

    @db_transaction.atomic
    def apply_coupon(
        self, coupon: Coupon, user, order, subtotal: Decimal
    ) -> dict:
        discount = self.calculate_discount(coupon, subtotal)

        coupon.usage_count += 1
        coupon.save(update_fields=["usage_count", "updated_at"])

        self.usage_repo.create(
            coupon=coupon,
            user=user,
            order=order,
            used_at=timezone.now(),
        )

        return {
            "coupon_code": coupon.code,
            "discount_type": coupon.discount_type,
            "discount_value": str(coupon.discount_value),
            "discount_amount": str(discount),
            "subtotal": str(subtotal),
            "total_after_discount": str(subtotal - discount),
        }

    def get_coupon_usages(self, coupon_id: str) -> QuerySet:
        coupon = self.coupon_repo.get_by_id(coupon_id)
        if not coupon:
            raise NotFoundError("Coupon not found.")
        return self.usage_repo.get_by_coupon(coupon)

    def get_user_usages(self, user) -> QuerySet:
        return self.usage_repo.get_by_user(user)
