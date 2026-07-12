from typing import Optional
from uuid import UUID

from django.contrib.auth import get_user_model
from django.db.models import QuerySet

from core.exceptions import NotFoundError

from ..domain.entities import UserEntity

User = get_user_model()


class UserRepository:

    @staticmethod
    def get_by_id(user_id: UUID) -> User:
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise NotFoundError(f"User with id {user_id} not found")

    @staticmethod
    def get_by_email(email: str) -> Optional[User]:
        try:
            return User.objects.get(email=email)
        except User.DoesNotExist:
            return None

    @staticmethod
    def get_by_phone(phone: str) -> Optional[User]:
        try:
            return User.objects.get(phone=phone)
        except User.DoesNotExist:
            return None

    @staticmethod
    def get_queryset() -> QuerySet:
        return User.objects.all()

    @staticmethod
    def create(email: str, password: str = None, **kwargs) -> User:
        return User.objects.create_user(email=email, password=password, **kwargs)

    @staticmethod
    def update(user: User, **kwargs) -> User:
        for key, value in kwargs.items():
            setattr(user, key, value)
        user.save()
        return user

    @staticmethod
    def delete(user: User) -> None:
        user.delete()

    @staticmethod
    def exists_by_email(email: str) -> bool:
        return User.objects.filter(email=email).exists()

    @staticmethod
    def exists_by_phone(phone: str) -> bool:
        return User.objects.filter(phone=phone).exists()

    @staticmethod
    def to_entity(user: User) -> UserEntity:
        return UserEntity(
            id=str(user.id),
            email=user.email,
            first_name=user.first_name or "",
            last_name=user.last_name or "",
            phone=user.phone,
            role=user.role,
            is_active=user.is_active,
            is_phone_verified=user.is_phone_verified,
            is_email_verified=user.is_email_verified,
            avatar=user.avatar.url if user.avatar else None,
            date_of_birth=user.date_of_birth,
            gender=user.gender,
            national_id=user.national_id,
            date_joined=user.date_joined.isoformat() if user.date_joined else None,
            last_login=user.last_login.isoformat() if user.last_login else None,
        )
