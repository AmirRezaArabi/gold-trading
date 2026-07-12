import pytest
from decimal import Decimal
from unittest.mock import MagicMock

from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.authentication.models import User
from apps.gold.models import GoldPrice
from apps.products.models import Category, Product, Brand
from apps.sellers.models import Store, SellerProfile

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def create_user(db):
    def _create_user(
        email="test@example.com",
        password="testpass123",
        role="customer",
        first_name="Test",
        last_name="User",
        **extra_fields,
    ):
        user = User.objects.create_user(
            email=email,
            password=password,
            role=role,
            first_name=first_name,
            last_name=last_name,
            **extra_fields,
        )
        return user

    return _create_user


@pytest.fixture
def customer_user(create_user):
    return create_user(email="customer@example.com", role="customer")


@pytest.fixture
def seller_user(create_user):
    return create_user(email="seller@example.com", role="seller", first_name="Seller", last_name="Test")


@pytest.fixture
def admin_user(create_user):
    return User.objects.create_superuser(
        email="admin@example.com",
        password="adminpass123",
        first_name="Admin",
        last_name="Super",
    )


@pytest.fixture
def create_seller_profile(db):
    def _create_seller_profile(user, **kwargs):
        defaults = {
            "business_name": f"Business of {user.email}",
            "business_registration_number": f"BRN-{user.email[:8]}",
            "tax_id": f"TAX-{user.email[:8]}",
            "business_type": "individual",
        }
        defaults.update(kwargs)
        return SellerProfile.objects.create(user=user, **defaults)

    return _create_seller_profile


@pytest.fixture
def create_store(db):
    def _create_store(seller, **kwargs):
        defaults = {
            "name": f"Store of {seller.email}",
            "description": "Test store",
            "city": "Dubai",
            "country": "UAE",
            "phone": "+971501234567",
            "email": seller.email,
        }
        defaults.update(kwargs)
        return Store.objects.create(seller=seller, **defaults)

    return _create_store


@pytest.fixture
def create_category(db):
    def _create_category(**kwargs):
        defaults = {
            "name": "Gold Jewelry",
            "description": "Fine gold jewelry",
            "is_active": True,
        }
        defaults.update(kwargs)
        return Category.objects.create(**defaults)

    return _create_category


@pytest.fixture
def create_brand(db):
    def _create_brand(**kwargs):
        defaults = {
            "name": "TestBrand",
            "description": "A test brand",
            "is_active": True,
        }
        defaults.update(kwargs)
        return Brand.objects.create(**defaults)

    return _create_brand


@pytest.fixture
def create_product(db):
    def _create_product(store, **kwargs):
        defaults = {
            "title": "Gold Ring 21K",
            "description": "Beautiful gold ring",
            "product_type": "jewelry",
            "weight": Decimal("5.000"),
            "purity": "916",
            "gold_karat": 21,
            "making_fee": Decimal("50.00"),
            "profit_percentage": Decimal("10.00"),
            "vat_percentage": Decimal("15.00"),
            "stock_quantity": 10,
            "is_active": True,
        }
        defaults.update(kwargs)
        return Product.objects.create(store=store, **defaults)

    return _create_product


@pytest.fixture
def gold_price(db):
    return GoldPrice.objects.create(
        price_per_gram=Decimal("60.00"),
        currency="USD",
        source="admin",
        is_active=True,
    )


@pytest.fixture
def authenticated_client(api_client, customer_user):
    from rest_framework_simplejwt.tokens import RefreshToken

    refresh = RefreshToken.for_user(customer_user)
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return api_client


@pytest.fixture
def seller_client(api_client, seller_user):
    from rest_framework_simplejwt.tokens import RefreshToken

    refresh = RefreshToken.for_user(seller_user)
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return api_client


@pytest.fixture
def admin_client(api_client, admin_user):
    from rest_framework_simplejwt.tokens import RefreshToken

    refresh = RefreshToken.for_user(admin_user)
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return api_client
