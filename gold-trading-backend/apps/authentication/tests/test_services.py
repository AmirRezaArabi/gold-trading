import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache

from apps.authentication.services.auth_service import AuthService
from core.exceptions import ConflictError, ValidationError, NotFoundError

User = get_user_model()


@pytest.mark.django_db
class TestAuthService:

    def setup_method(self):
        self.service = AuthService()

    def test_register_user(self):
        result = self.service.register(
            email="newuser@example.com",
            password="testpass123",
            first_name="New",
            last_name="User",
        )
        assert "user" in result
        assert "tokens" in result
        assert result["user"].email == "newuser@example.com"
        assert "access_token" in result["tokens"]
        assert "refresh_token" in result["tokens"]

    def test_register_duplicate_email(self):
        User.objects.create_user(
            email="dup@example.com",
            password="pass123",
        )
        with pytest.raises(ConflictError, match="already exists"):
            self.service.register(
                email="dup@example.com",
                password="pass456",
            )

    def test_login_success(self):
        User.objects.create_user(
            email="login@example.com",
            password="correctpass",
        )
        result = self.service.login(
            email="login@example.com",
            password="correctpass",
        )
        assert "user" in result
        assert "tokens" in result
        assert result["user"].email == "login@example.com"

    def test_login_wrong_password(self):
        User.objects.create_user(
            email="wrong@example.com",
            password="correctpass",
        )
        with pytest.raises(ValidationError, match="Invalid email or password"):
            self.service.login(
                email="wrong@example.com",
                password="wrongpass",
            )

    def test_send_otp(self):
        User.objects.create_user(
            email="otp@example.com",
            password="pass123",
        )
        result = self.service.send_otp(
            recipient="otp@example.com",
            channel="email",
        )
        assert "otp" in result
        assert "expires_in_seconds" in result
        assert len(result["otp"]) == 6

    def test_verify_otp_correct(self):
        User.objects.create_user(
            email="verify@example.com",
            password="pass123",
        )
        otp_result = self.service.send_otp(
            recipient="verify@example.com",
            channel="email",
        )
        otp_code = otp_result["otp"]
        result = self.service.verify_otp(
            recipient="verify@example.com",
            otp_code=otp_code,
            channel="email",
        )
        assert "user" in result
        assert "tokens" in result
        assert result["user"].is_email_verified is True

    def test_verify_otp_wrong(self):
        User.objects.create_user(
            email="wrongotp@example.com",
            password="pass123",
        )
        self.service.send_otp(
            recipient="wrongotp@example.com",
            channel="email",
        )
        with pytest.raises(ValidationError, match="Invalid OTP code"):
            self.service.verify_otp(
                recipient="wrongotp@example.com",
                otp_code="000000",
                channel="email",
            )

    def test_send_otp_nonexistent_email(self):
        with pytest.raises(NotFoundError):
            self.service.send_otp(
                recipient="nonexistent@example.com",
                channel="email",
            )

    def test_login_deactivated_account(self):
        user = User.objects.create_user(
            email="deactivated@example.com",
            password="pass123",
        )
        user.is_active = False
        user.save()

        with pytest.raises(Exception):
            self.service.login(
                email="deactivated@example.com",
                password="pass123",
            )
