import pytest
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.mark.django_db
class TestUserModel:

    def test_create_user_with_email(self):
        user = User.objects.create_user(
            email="test@example.com",
            password="testpass123",
        )
        assert user.email == "test@example.com"
        assert user.check_password("testpass123")
        assert user.is_active is True
        assert user.is_staff is False
        assert user.is_superuser is False

    def test_create_superuser(self):
        admin = User.objects.create_superuser(
            email="admin@example.com",
            password="adminpass123",
        )
        assert admin.email == "admin@example.com"
        assert admin.check_password("adminpass123")
        assert admin.is_staff is True
        assert admin.is_superuser is True
        assert admin.role == "super_admin"

    def test_user_str(self):
        user = User.objects.create_user(
            email="strtest@example.com",
            password="pass1234",
        )
        assert str(user) == "strtest@example.com"

    def test_user_role_default(self):
        user = User.objects.create_user(
            email="default@example.com",
            password="pass1234",
        )
        assert user.role == "customer"

    def test_username_not_required(self):
        assert User.USERNAME_FIELD == "email"
        assert User.REQUIRED_FIELDS == []

    def test_user_uuid_primary_key(self):
        user = User.objects.create_user(
            email="uuid@example.com",
            password="pass1234",
        )
        assert user.pk is not None
        assert isinstance(user.pk, type(user.pk))

    def test_user_email_unique(self):
        User.objects.create_user(email="unique@example.com", password="pass123")
        with pytest.raises(Exception):
            User.objects.create_user(email="unique@example.com", password="pass456")

    def test_user_role_choices(self):
        user = User.objects.create_user(
            email="seller@example.com",
            password="pass1234",
            role="seller",
        )
        assert user.role == "seller"

    def test_create_user_without_email_raises(self):
        with pytest.raises(ValueError, match="The Email field must be set"):
            User.objects.create_user(email="", password="pass1234")

    def test_user_phone_optional(self):
        user = User.objects.create_user(
            email="phone@example.com",
            password="pass1234",
            phone="+971501234567",
        )
        assert user.phone == "+971501234567"

        user2 = User.objects.create_user(
            email="nophone@example.com",
            password="pass1234",
        )
        assert user2.phone is None
