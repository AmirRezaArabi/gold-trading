from typing import Optional

from django.contrib.auth import get_user_model

from apps.users.models import Address, UserProfile

User = get_user_model()


class UserProfileRepository:
    @staticmethod
    def get_by_user(user: User) -> Optional[UserProfile]:
        try:
            return UserProfile.objects.select_related("user").get(user=user)
        except UserProfile.DoesNotExist:
            return None

    @staticmethod
    def get_by_id(profile_id: str) -> Optional[UserProfile]:
        try:
            return UserProfile.objects.select_related("user").get(id=profile_id)
        except UserProfile.DoesNotExist:
            return None

    @staticmethod
    def update(profile: UserProfile, **kwargs) -> UserProfile:
        for key, value in kwargs.items():
            setattr(profile, key, value)
        profile.save()
        return profile

    @staticmethod
    def exists(user: User) -> bool:
        return UserProfile.objects.filter(user=user).exists()


class AddressRepository:
    @staticmethod
    def get_by_id(address_id: str) -> Optional[Address]:
        try:
            return Address.objects.get(id=address_id)
        except Address.DoesNotExist:
            return None

    @staticmethod
    def get_user_addresses(user: User):
        return Address.objects.filter(user=user).order_by("-is_default", "-created_at")

    @staticmethod
    def get_default_address(user: User) -> Optional[Address]:
        try:
            return Address.objects.get(user=user, is_default=True)
        except Address.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> Address:
        return Address.objects.create(**kwargs)

    @staticmethod
    def update(address: Address, **kwargs) -> Address:
        for key, value in kwargs.items():
            setattr(address, key, value)
        address.save()
        return address

    @staticmethod
    def delete(address: Address) -> None:
        address.delete()

    @staticmethod
    def clear_default(user: User) -> None:
        Address.objects.filter(user=user, is_default=True).update(is_default=False)

    @staticmethod
    def count(user: User) -> int:
        return Address.objects.filter(user=user).count()
