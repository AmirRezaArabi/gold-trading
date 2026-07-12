import pytest
from decimal import Decimal
from django.utils import timezone
from datetime import timedelta

from apps.coupons.models import Coupon
from apps.coupons.services.coupon_service import CouponService
from core.exceptions import ApplicationError, NotFoundError, ValidationError


@pytest.mark.django_db
class TestCouponService:

    def setup_method(self):
        self.service = CouponService()

    def test_validate_coupon(self, create_user):
        user = create_user(email="validate@example.com")
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="VALID",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        validated = self.service.validate_coupon("VALID", user, Decimal("100.00"))
        assert validated.pk == coupon.pk

    def test_apply_coupon_percentage(self, create_user):
        user = create_user(email="pct@example.com")
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="PCT20",
            discount_type="percentage",
            discount_value=Decimal("20.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        validated = self.service.validate_coupon("PCT20", user, Decimal("200.00"))
        discount = self.service.calculate_discount(validated, Decimal("200.00"))
        assert discount == Decimal("40.00")

    def test_apply_coupon_fixed(self, create_user):
        user = create_user(email="fixed@example.com")
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="FIXED50",
            discount_type="fixed",
            discount_value=Decimal("50.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        validated = self.service.validate_coupon("FIXED50", user, Decimal("200.00"))
        discount = self.service.calculate_discount(validated, Decimal("200.00"))
        assert discount == Decimal("50.00")

    def test_coupon_expired(self, create_user):
        user = create_user(email="expired@example.com")
        now = timezone.now()
        Coupon.objects.create(
            code="EXPIRED",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            start_date=now - timedelta(days=30),
            end_date=now - timedelta(days=1),
            is_active=True,
        )
        with pytest.raises(ApplicationError, match="expired"):
            self.service.validate_coupon("EXPIRED", user, Decimal("100.00"))

    def test_coupon_usage_limit(self, create_user):
        user = create_user(email="limit@example.com")
        now = timezone.now()
        Coupon.objects.create(
            code="LIMITED",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            usage_limit=1,
            usage_count=1,
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        with pytest.raises(ApplicationError, match="usage limit"):
            self.service.validate_coupon("LIMITED", user, Decimal("100.00"))

    def test_coupon_not_found(self, create_user):
        user = create_user(email="notfound@example.com")
        with pytest.raises(NotFoundError):
            self.service.validate_coupon("NONEXISTENT", user, Decimal("100.00"))

    def test_coupon_minimum_purchase(self, create_user):
        user = create_user(email="minpurchase@example.com")
        now = timezone.now()
        Coupon.objects.create(
            code="MIN100",
            discount_type="percentage",
            discount_value=Decimal("10.00"),
            minimum_purchase=Decimal("200.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        with pytest.raises(ApplicationError, match="Minimum purchase"):
            self.service.validate_coupon("MIN100", user, Decimal("50.00"))

    def test_percentage_discount_with_maximum(self, create_user):
        user = create_user(email="maxdisc@example.com")
        now = timezone.now()
        coupon = Coupon.objects.create(
            code="MAX25",
            discount_type="percentage",
            discount_value=Decimal("25.00"),
            maximum_discount=Decimal("100.00"),
            start_date=now - timedelta(days=1),
            end_date=now + timedelta(days=7),
            is_active=True,
        )
        validated = self.service.validate_coupon("MAX25", user, Decimal("1000.00"))
        discount = self.service.calculate_discount(validated, Decimal("1000.00"))
        assert discount == Decimal("100.00")
