import logging
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.core.cache import cache
from django.utils import timezone

from rest_framework_simplejwt.tokens import RefreshToken

from core.exceptions import ApplicationError, ConflictError, NotFoundError, ValidationError
from core.utils import generate_otp

from ..repositories.user_repository import UserRepository

logger = logging.getLogger(__name__)

OTP_CACHE_PREFIX = "otp_"
OTP_EXPIRY_SECONDS = 300
OTP_RESEND_LOCK_PREFIX = "otp_resend_"
OTP_RESEND_LOCK_SECONDS = 60


class AuthService:

    def __init__(self):
        self.user_repo = UserRepository()

    def register(self, email: str, password: str, **extra_fields) -> dict:
        if self.user_repo.exists_by_email(email):
            raise ConflictError("A user with this email already exists")

        user = self.user_repo.create(email=email, password=password, **extra_fields)
        tokens = self._generate_tokens(user)

        logger.info(f"User registered: {email}")
        return {
            "user": self.user_repo.to_entity(user),
            "tokens": tokens,
        }

    def login(self, email: str, password: str) -> dict:
        user = authenticate(email=email, password=password)
        if user is None:
            raise ValidationError("Invalid email or password")

        if not user.is_active:
            raise ApplicationError("Account is deactivated", code="account_disabled", status_code=403)

        tokens = self._generate_tokens(user)

        logger.info(f"User logged in: {email}")
        return {
            "user": self.user_repo.to_entity(user),
            "tokens": tokens,
        }

    def send_otp(self, recipient: str, channel: str = "email") -> dict:
        if channel == "email":
            user = self.user_repo.get_by_email(recipient)
            if not user:
                raise NotFoundError("No user found with this email")
            identifier = f"email_{recipient}"
        elif channel == "phone":
            user = self.user_repo.get_by_phone(recipient)
            if not user:
                raise NotFoundError("No user found with this phone number")
            identifier = f"phone_{recipient}"
        else:
            raise ValidationError("Invalid OTP channel. Must be 'email' or 'phone'")

        resend_key = f"{OTP_RESEND_LOCK_PREFIX}{identifier}"
        if cache.get(resend_key):
            raise ApplicationError(
                "Please wait before requesting another OTP",
                code="otp_resend_locked",
                status_code=429,
            )

        otp_code = generate_otp()
        cache_key = f"{OTP_CACHE_PREFIX}{identifier}"

        cache.set(cache_key, otp_code, timeout=OTP_EXPIRY_SECONDS)
        cache.set(resend_key, "1", timeout=OTP_RESEND_LOCK_SECONDS)

        logger.info(f"OTP sent via {channel} to {recipient}")
        return {
            "message": f"OTP sent to {recipient}",
            "expires_in_seconds": OTP_EXPIRY_SECONDS,
            "otp": otp_code,
        }

    def verify_otp(self, recipient: str, otp_code: str, channel: str = "email") -> dict:
        if channel == "email":
            identifier = f"email_{recipient}"
            user = self.user_repo.get_by_email(recipient)
            user_field = "is_email_verified"
        elif channel == "phone":
            identifier = f"phone_{recipient}"
            user = self.user_repo.get_by_phone(recipient)
            user_field = "is_phone_verified"
        else:
            raise ValidationError("Invalid OTP channel. Must be 'email' or 'phone'")

        if not user:
            raise NotFoundError(f"User not found for this {channel}")

        cache_key = f"{OTP_CACHE_PREFIX}{identifier}"
        stored_otp = cache.get(cache_key)

        if stored_otp is None:
            raise ValidationError("OTP has expired or was not requested")

        if stored_otp != otp_code:
            raise ValidationError("Invalid OTP code")

        cache.delete(cache_key)
        setattr(user, user_field, True)
        user.save(update_fields=[user_field])

        tokens = self._generate_tokens(user)

        logger.info(f"OTP verified for {channel}: {recipient}")
        return {
            "user": self.user_repo.to_entity(user),
            "tokens": tokens,
        }

    def change_password(self, user, old_password: str, new_password: str) -> dict:
        if not user.check_password(old_password):
            raise ValidationError("Current password is incorrect")

        user.set_password(new_password)
        user.save(update_fields=["password"])

        self._blacklist_user_tokens(user)

        logger.info(f"Password changed for user: {user.email}")
        return {"message": "Password changed successfully"}

    def refresh_token(self, refresh_token_str: str) -> dict:
        try:
            refresh = RefreshToken(refresh_token_str)
            access_token = str(refresh.access_token)

            return {
                "access_token": access_token,
                "refresh_token": str(refresh),
            }
        except Exception as e:
            raise ValidationError(f"Invalid or expired refresh token: {str(e)}")

    def get_user_profile(self, user) -> dict:
        return {"user": self.user_repo.to_entity(user)}

    def update_profile(self, user, **kwargs) -> dict:
        safe_fields = {"first_name", "last_name", "phone", "avatar", "date_of_birth", "gender", "national_id"}
        update_data = {k: v for k, v in kwargs.items() if k in safe_fields}

        if not update_data:
            raise ValidationError("No valid fields provided for update")

        user = self.user_repo.update(user, **update_data)
        return {"user": self.user_repo.to_entity(user)}

    @staticmethod
    def _generate_tokens(user) -> dict:
        refresh = RefreshToken.for_user(user)
        return {
            "access_token": str(refresh.access_token),
            "refresh_token": str(refresh),
            "access_token_expires_in": 900,
            "refresh_token_expires_in": 604800,
        }

    @staticmethod
    def _blacklist_user_tokens(user):
        from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
        tokens = OutstandingToken.objects.filter(user=user)
        for token in tokens:
            BlacklistedToken.objects.get_or_create(token=token)
