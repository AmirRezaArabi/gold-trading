import pytest
from rest_framework import status

from apps.sellers.models import SellerProfile, Store, StoreRating


@pytest.mark.django_db
class TestSellerProfileEndpoint:

    def test_list_seller_profiles(self, seller_client, create_user, create_seller_profile):
        user = create_user(email="seller@example.com", role="seller")
        create_seller_profile(user)
        response = seller_client.get("/api/v1/sellers/profiles/")
        assert response.status_code == status.HTTP_200_OK

    def test_create_seller_profile(self, seller_client, create_user):
        create_user(email="seller@example.com", role="seller")
        data = {
            "business_name": "New Gold Business",
            "business_registration_number": "BRN-NEW-001",
            "tax_id": "TAX-NEW-001",
            "business_type": "individual",
        }
        response = seller_client.post(
            "/api/v1/sellers/profiles/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_seller_profile_unauthenticated(self, api_client):
        response = api_client.get("/api/v1/sellers/profiles/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestStoreEndpoint:

    def test_list_stores(self, api_client, create_user, create_store):
        user = create_user(email="storeowner@example.com", role="seller")
        create_store(user)
        response = api_client.get("/api/v1/sellers/stores/")
        assert response.status_code == status.HTTP_200_OK

    def test_create_store_as_seller(self, seller_client, create_user):
        create_user(email="seller@example.com", role="seller")
        data = {
            "name": "My New Store",
            "description": "Best gold store",
            "city": "Dubai",
            "country": "UAE",
        }
        response = seller_client.post(
            "/api/v1/sellers/stores/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_create_store_unauthenticated(self, api_client):
        data = {"name": "Unauthorized Store"}
        response = api_client.post(
            "/api/v1/sellers/stores/", data, format="json"
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_retrieve_store(self, api_client, create_user, create_store):
        user = create_user(email="storeowner@example.com", role="seller")
        store = create_store(user)
        response = api_client.get(f"/api/v1/sellers/stores/{store.slug}/")
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestStoreRatingEndpoint:

    def test_list_ratings(self, seller_client, create_user, create_store):
        user = create_user(email="seller@example.com", role="seller")
        store = create_store(user)
        reviewer = create_user(email="reviewer@example.com", role="customer")
        StoreRating.objects.create(store=store, user=reviewer, rating=5)

        response = seller_client.get(
            f"/api/v1/sellers/ratings/?store_id={store.pk}"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_create_rating(self, seller_client, create_user, create_store):
        user = create_user(email="seller@example.com", role="seller")
        store = create_store(user)
        reviewer = create_user(email="reviewer@example.com", role="customer")

        from rest_framework_simplejwt.tokens import RefreshToken
        from rest_framework.test import APIClient
        client = APIClient()
        refresh = RefreshToken.for_user(reviewer)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

        data = {
            "store": str(store.pk),
            "rating": 4,
            "comment": "Good store",
        }
        response = client.post(
            "/api/v1/sellers/ratings/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED
