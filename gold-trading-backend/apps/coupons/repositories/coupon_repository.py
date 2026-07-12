from typing import Optional

from django.db.models import QuerySet
from django.utils import timezone

from apps.coupons.models import Coupon, CouponUsage


class CouponRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return Coupon.objects.all().order_by("-created_at")

    @staticmethod
    def get_active() -> QuerySet:
        now = timezone.now()
        return Coupon.objects.filter(
            is_active=True,
            start_date__lte=now,
        ).exclude(
            end_date__lt=now,
        ).order_by("-created_at")

    @staticmethod
    def get_by_id(coupon_id: str) -> Optional[Coupon]:
        try:
            return Coupon.objects.get(id=coupon_id)
        except Coupon.DoesNotExist:
            return None

    @staticmethod
    def get_by_code(code: str) -> Optional[Coupon]:
        try:
            return Coupon.objects.get(code__iexact=code)
        except Coupon.DoesNotExist:
            return None

    @staticmethod
    def get_by_seller(seller) -> QuerySet:
        return Coupon.objects.filter(seller=seller).order_by("-created_at")

    @staticmethod
    def get_active_by_seller(seller) -> QuerySet:
        now = timezone.now()
        return Coupon.objects.filter(
            seller=seller,
            is_active=True,
            start_date__lte=now,
        ).exclude(
            end_date__lt=now,
        ).order_by("-created_at")

    @staticmethod
    def create(**kwargs) -> Coupon:
        return Coupon.objects.create(**kwargs)

    @staticmethod
    def update(coupon: Coupon, **kwargs) -> Coupon:
        for key, value in kwargs.items():
            setattr(coupon, key, value)
        coupon.save()
        return coupon

    @staticmethod
    def delete(coupon: Coupon) -> None:
        coupon.delete()

    @staticmethod
    def code_exists(code: str, exclude_id=None) -> bool:
        qs = Coupon.objects.filter(code__iexact=code)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        return qs.exists()


class CouponUsageRepository:

    @staticmethod
    def get_by_coupon(coupon) -> QuerySet:
        return CouponUsage.objects.filter(coupon=coupon).select_related(
            "user", "order"
        ).order_by("-used_at")

    @staticmethod
    def get_by_user(user) -> QuerySet:
        return CouponUsage.objects.filter(user=user).select_related(
            "coupon", "order"
        ).order_by("-used_at")

    @staticmethod
    def get_by_coupon_and_user(coupon, user) -> QuerySet:
        return CouponUsage.objects.filter(coupon=coupon, user=user)

    @staticmethod
    def count_uses_by_user(coupon, user) -> int:
        return CouponUsage.objects.filter(coupon=coupon, user=user).count()

    @staticmethod
    def create(**kwargs) -> CouponUsage:
        return CouponUsage.objects.create(**kwargs)
