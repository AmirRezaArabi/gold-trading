import pytest
from rest_framework import status


@pytest.mark.django_db
class TestUserProfileEndpoint:

    def test_get_profile(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/users/profile/me/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["success"] is True

    def test_update_profile(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        data = {"bio": "Updated bio", "city": "Sharjah"}
        response = authenticated_client.put(
            "/api/v1/users/profile/me/", data, format="json"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_profile_unauthenticated(self, api_client):
        response = api_client.get("/api/v1/users/profile/me/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestAddressEndpoint:

    def test_list_addresses(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/users/addresses/")
        assert response.status_code == status.HTTP_200_OK

    def test_create_address(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        data = {
            "title": "Home",
            "full_name": "Test User",
            "phone": "+971501234567",
            "address_line_1": "123 Main St",
            "city": "Dubai",
            "country": "UAE",
        }
        response = authenticated_client.post(
            "/api/v1/users/addresses/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_create_address_invalid(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        data = {}
        response = authenticated_client.post(
            "/api/v1/users/addresses/", data, format="json"
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_delete_address(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        from apps.users.models import Address
        addr = Address.objects.create(
            user=user,
            title="Temp",
            full_name="Temp",
            phone="123",
            address_line_1="Temp",
            city="Temp",
            country="Temp",
        )
        response = authenticated_client.delete(
            f"/api/v1/users/addresses/{addr.pk}/"
        )
        assert response.status_code == status.HTTP_204_NO_CONTENT
