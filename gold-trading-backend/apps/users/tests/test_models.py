import pytest
from decimal import Decimal

from apps.users.models import UserProfile, Address


@pytest.mark.django_db
class TestUserProfileModel:

    def test_create_profile(self, create_user):
        user = create_user(email="profile@example.com")
        profile = UserProfile.objects.create(
            user=user,
            bio="Gold enthusiast",
            city="Dubai",
            country="UAE",
        )
        assert profile.pk is not None
        assert profile.bio == "Gold enthusiast"

    def test_profile_str(self, create_user):
        user = create_user(email="profilestr@example.com")
        profile = UserProfile.objects.create(user=user)
        assert "profilestr@example.com" in str(profile)

    def test_profile_full_name(self, create_user):
        user = create_user(
            email="fullname@example.com",
            first_name="John",
            last_name="Doe",
        )
        profile = UserProfile.objects.create(user=user)
        assert profile.full_name == "John Doe"

    def test_loyalty_points_add(self, create_user):
        user = create_user(email="loyalty@example.com")
        profile = UserProfile.objects.create(user=user, loyalty_points=0)
        profile.add_loyalty_points(500)
        profile.refresh_from_db()
        assert profile.loyalty_points == 500
        assert profile.loyalty_level == "bronze"

    def test_loyalty_level_calculation(self, create_user):
        user = create_user(email="loyaltylevel@example.com")
        profile = UserProfile.objects.create(user=user)

        profile.add_loyalty_points(1000)
        profile.refresh_from_db()
        assert profile.loyalty_level == "silver"

        profile.add_loyalty_points(4000)
        profile.refresh_from_db()
        assert profile.loyalty_level == "gold"

        profile.add_loyalty_points(10000)
        profile.refresh_from_db()
        assert profile.loyalty_level == "platinum"

    def test_deduct_loyalty_points(self, create_user):
        user = create_user(email="deduct@example.com")
        profile = UserProfile.objects.create(user=user, loyalty_points=500)
        result = profile.deduct_loyalty_points(200)
        assert result is True
        profile.refresh_from_db()
        assert profile.loyalty_points == 300

    def test_deduct_insufficient_loyalty_points(self, create_user):
        user = create_user(email="deductinsuf@example.com")
        profile = UserProfile.objects.create(user=user, loyalty_points=100)
        result = profile.deduct_loyalty_points(200)
        assert result is False
        profile.refresh_from_db()
        assert profile.loyalty_points == 100


@pytest.mark.django_db
class TestAddressModel:

    def test_create_address(self, create_user):
        user = create_user(email="address@example.com")
        address = Address.objects.create(
            user=user,
            title="Home",
            full_name="John Doe",
            phone="+971501234567",
            address_line_1="123 Main St",
            city="Dubai",
            country="UAE",
        )
        assert address.pk is not None
        assert address.title == "Home"

    def test_address_str(self, create_user):
        user = create_user(address="addressstr@example.com")
        address = Address.objects.create(
            user=user,
            title="Work",
            full_name="John Doe",
            phone="+971501234567",
            address_line_1="456 Office Blvd",
            city="Abu Dhabi",
            country="UAE",
        )
        result = str(address)
        assert "Work" in result
        assert "456 Office Blvd" in result

    def test_address_default(self, create_user):
        user = create_user(email="addrdefault@example.com")
        addr1 = Address.objects.create(
            user=user,
            title="Home",
            full_name="John",
            phone="123",
            address_line_1="Line 1",
            city="Dubai",
            country="UAE",
            is_default=True,
        )
        addr2 = Address.objects.create(
            user=user,
            title="Work",
            full_name="John",
            phone="456",
            address_line_1="Line 2",
            city="Abu Dhabi",
            country="UAE",
            is_default=True,
        )
        addr1.refresh_from_db()
        assert addr1.is_default is False
        assert addr2.is_default is True
