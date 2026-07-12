import pytest
from django.contrib.auth import get_user_model
from rest_framework import status

User = get_user_model()

REGISTER_URL = "/api/v1/auth/register/"
LOGIN_URL = "/api/v1/auth/login/"
ME_URL = "/api/v1/auth/me/"
REFRESH_URL = "/api/v1/auth/token/refresh/"


@pytest.mark.django_db
class TestRegisterEndpoint:

    def test_register_endpoint(self, api_client):
        data = {
            "email": "newuser@example.com",
            "password": "strongpass123",
            "first_name": "New",
            "last_name": "User",
        }
        response = api_client.post(REGISTER_URL, data, format="json")
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["success"] is True
        assert "user" in response.data["data"]
        assert "tokens" in response.data["data"]
        assert response.data["data"]["user"]["email"] == "newuser@example.com"

    def test_register_duplicate_email(self, api_client, customer_user):
        data = {
            "email": customer_user.email,
            "password": "pass123456",
        }
        response = api_client.post(REGISTER_URL, data, format="json")
        assert response.status_code == status.HTTP_409_CONFLICT

    def test_register_invalid_email(self, api_client):
        data = {
            "email": "not-an-email",
            "password": "pass123456",
        }
        response = api_client.post(REGISTER_URL, data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestLoginEndpoint:

    def test_login_endpoint(self, api_client, customer_user):
        data = {
            "email": customer_user.email,
            "password": "testpass123",
        }
        response = api_client.post(LOGIN_URL, data, format="json")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["success"] is True
        assert "tokens" in response.data["data"]

    def test_login_wrong_password(self, api_client, customer_user):
        data = {
            "email": customer_user.email,
            "password": "wrongpassword",
        }
        response = api_client.post(LOGIN_URL, data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_login_nonexistent_user(self, api_client):
        data = {
            "email": "nobody@example.com",
            "password": "pass123",
        }
        response = api_client.post(LOGIN_URL, data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestRefreshToken:

    def test_refresh_token(self, api_client, customer_user):
        from rest_framework_simplejwt.tokens import RefreshToken

        refresh = RefreshToken.for_user(customer_user)
        data = {"refresh_token": str(refresh)}
        response = api_client.post(REFRESH_URL, data, format="json")
        assert response.status_code == status.HTTP_200_OK
        assert "access_token" in response.data["data"]
        assert "refresh_token" in response.data["data"]

    def test_refresh_token_invalid(self, api_client):
        data = {"refresh_token": "invalid-token-string"}
        response = api_client.post(REFRESH_URL, data, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserProfile:

    def test_user_profile(self, authenticated_client):
        response = authenticated_client.get(ME_URL)
        assert response.status_code == status.HTTP_200_OK
        assert response.data["success"] is True
        assert response.data["data"]["email"] == "customer@example.com"

    def test_user_profile_unauthenticated(self, api_client):
        response = api_client.get(ME_URL)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_update_user_profile(self, authenticated_client):
        data = {"first_name": "Updated"}
        response = authenticated_client.patch(ME_URL, data, format="json")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["first_name"] == "Updated"
