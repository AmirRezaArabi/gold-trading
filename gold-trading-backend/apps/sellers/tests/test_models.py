import pytest
from decimal import Decimal

from apps.sellers.models import SellerProfile, Store, StoreRating


@pytest.mark.django_db
class TestSellerProfileModel:

    def test_create_seller_profile(self, create_user):
        user = create_user(email="sellerprof@example.com", role="seller")
        profile = SellerProfile.objects.create(
            user=user,
            business_name="Gold Traders LLC",
            business_registration_number="BRN-001",
            tax_id="TAX-001",
            business_type="llc",
            description="Premium gold dealer",
        )
        assert profile.pk is not None
        assert profile.business_name == "Gold Traders LLC"
        assert profile.is_verified is False

    def test_seller_profile_str(self, create_user):
        user = create_user(email="spstr@example.com", role="seller")
        profile = SellerProfile.objects.create(
            user=user,
            business_name="Test Business",
            business_registration_number="BRN-002",
            tax_id="TAX-002",
            business_type="individual",
        )
        result = str(profile)
        assert "Test Business" in result


@pytest.mark.django_db
class TestStoreModel:

    def test_create_store(self, create_user):
        user = create_user(email="store@example.com", role="seller")
        store = Store.objects.create(
            seller=user,
            name="Gold Palace",
            description="Best gold store",
            city="Dubai",
            country="UAE",
        )
        assert store.pk is not None
        assert store.slug == "gold-palace"
        assert store.is_active is True

    def test_store_str(self, create_user):
        user = create_user(email="storestr@example.com", role="seller")
        store = Store.objects.create(seller=user, name="My Store")
        assert str(store) == "My Store"

    def test_store_slug_unique(self, create_user):
        user1 = create_user(email="store1@example.com", role="seller")
        user2 = create_user(email="store2@example.com", role="seller")
        Store.objects.create(seller=user1, name="Unique Name")
        store2 = Store.objects.create(seller=user2, name="Unique Name")
        assert store2.slug == "unique-name-1"


@pytest.mark.django_db
class TestStoreRatingModel:

    def test_create_store_rating(self, create_user):
        seller = create_user(email="rating_seller@example.com", role="seller")
        reviewer = create_user(email="rating_reviewer@example.com", role="customer")
        store = Store.objects.create(seller=seller, name="Rating Store")

        rating = StoreRating.objects.create(
            store=store,
            user=reviewer,
            rating=5,
            comment="Excellent store",
        )
        assert rating.pk is not None
        assert rating.rating == 5

    def test_store_rating_unique_together(self, create_user):
        seller = create_user(email="s_unique@example.com", role="seller")
        reviewer = create_user(email="r_unique@example.com", role="customer")
        store = Store.objects.create(seller=seller, name="Unique Rating Store")

        StoreRating.objects.create(store=store, user=reviewer, rating=4)
        with pytest.raises(Exception):
            StoreRating.objects.create(store=store, user=reviewer, rating=5)

    def test_store_rating_str(self, create_user):
        seller = create_user(email="s_str@example.com", role="seller")
        reviewer = create_user(email="r_str@example.com", role="customer")
        store = Store.objects.create(seller=seller, name="Str Store")

        rating = StoreRating.objects.create(store=store, user=reviewer, rating=3)
        result = str(rating)
        assert "Str Store" in result
        assert "3" in result
