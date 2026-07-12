import pytest
from decimal import Decimal
from django.utils import timezone
from datetime import timedelta

from apps.coupons.models import Coupon, CouponUsage
from apps.coupons.services.coupon_service import CouponService
from core.exceptions import ApplicationError, NotFoundError, ValidationError


@pytest.mark.django_db
class TestCouponModel:

    def test_create_coupon(self):
        coupon = Coupon.objects.create(
            code="SAVE20",
            discount_type="percentage",
            discount_value=Decimal("20.00"),
            is_active=True,
        )
        assert coupon.pk is not None
        assert coupon.code == "SAVE20"
        assert coupon.usage_count == 0

    def test_coupon_validity(self):
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="VALID10",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        assert coupon.is_active is True
        assert coupon.start_date < timezone.now()
        assert coupon.end_date > timezone.now()

    def test_coupon_expired(self):
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="EXPIRED",
            discount_type="percentage",
            discount_value=Decimal("15.00"),
            start_date=now - timedelta(days=30),
            end_date=now - timedelta(days=1),
            is_active=True,
        )
        assert coupon.end_date < timezone.now()

    def test_usage_limit(self):
        coupon = Coupon.objects.create(
            code="LIMITED",
            discount_type="fixed",
            discount_value=Decimal("50.00"),
            usage_limit=3,
            usage_count=3,
            is_active=True,
        )
        assert coupon.usage_count >= coupon.usage_limit

    def test_coupon_str(self):
        coupon = Coupon.objects.create(
            code="TESTCODE",
            discount_type="percentage",
            discount_value=Decimal("25.00"),
        )
        result = str(coupon)
        assert "TESTCODE" in result
        assert "25.00" in result

    def test_coupon_usage_model(self, create_user, create_store, seller_user, create_product):
        from apps.orders.models import Order
        user = create_user(email="couponuser@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        coupon = Coupon.objects.create(
            code="USEONCE",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
        )
        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("90.00"),
            payment_method="wallet",
            shipping_address={},
        )
        usage = CouponUsage.objects.create(
            coupon=coupon,
            user=user,
            order=order,
        )
        assert usage.pk is not None
        assert coupon.usages.count() == 1
