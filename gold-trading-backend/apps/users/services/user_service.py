from typing import Optional

from core.exceptions import NotFoundError, ValidationError

from apps.users.models import Address, UserProfile
from apps.users.repositories.user_repository import AddressRepository, UserProfileRepository


LOYALTY_THRESHOLDS = {
    "bronze": (0, 999),
    "silver": (1000, 4999),
    "gold": (5000, 14999),
    "platinum": (15000, float("inf")),
}


class UserService:
    def __init__(self):
        self.profile_repo = UserProfileRepository()
        self.address_repo = AddressRepository()

    def get_profile(self, user) -> Optional[UserProfile]:
        return self.profile_repo.get_by_user(user)

    def update_profile(self, user, data: dict) -> UserProfile:
        profile = self.profile_repo.get_by_user(user)
        if not profile:
            raise NotFoundError("User profile not found.")

        allowed_fields = {
            "bio",
            "avatar",
            "date_of_birth",
            "gender",
            "phone",
            "city",
            "country",
            "language_preference",
        }
        filtered = {k: v for k, v in data.items() if k in allowed_fields and v is not None}
        profile = self.profile_repo.update(profile, **filtered)
        return profile

    def add_loyalty_points(self, user, points: int) -> UserProfile:
        if points <= 0:
            raise ValidationError("Points must be a positive integer.")
        profile = self.profile_repo.get_by_user(user)
        if not profile:
            raise NotFoundError("User profile not found.")
        profile.add_loyalty_points(points)
        return profile

    def deduct_loyalty_points(self, user, points: int) -> UserProfile:
        if points <= 0:
            raise ValidationError("Points must be a positive integer.")
        profile = self.profile_repo.get_by_user(user)
        if not profile:
            raise NotFoundError("User profile not found.")
        success = profile.deduct_loyalty_points(points)
        if not success:
            raise ValidationError("Insufficient loyalty points.")
        return profile

    def get_loyalty_info(self, user) -> dict:
        profile = self.profile_repo.get_by_user(user)
        if not profile:
            raise NotFoundError("User profile not found.")
        current_min, _ = LOYALTY_THRESHOLDS[profile.loyalty_level]
        if profile.loyalty_level == "platinum":
            next_level = None
            points_to_next = 0
        else:
            level_order = ["bronze", "silver", "gold", "platinum"]
            current_index = level_order.index(profile.loyalty_level)
            next_level = level_order[current_index + 1]
            next_min, _ = LOYALTY_THRESHOLDS[next_level]
            points_to_next = next_min - profile.loyalty_points
        return {
            "loyalty_points": profile.loyalty_points,
            "loyalty_level": profile.loyalty_level,
            "next_level": next_level,
            "points_to_next_level": max(points_to_next, 0),
        }

    def get_addresses(self, user):
        return self.address_repo.get_user_addresses(user)

    def get_address(self, user, address_id: str) -> Address:
        address = self.address_repo.get_by_id(address_id)
        if not address:
            raise NotFoundError("Address not found.")
        if address.user != user:
            raise NotFoundError("Address not found.")
        return address

    def create_address(self, user, data: dict) -> Address:
        if data.get("is_default"):
            self.address_repo.clear_default(user)
        data["user"] = user
        address = self.address_repo.create(**data)
        return address

    def update_address(self, user, address_id: str, data: dict) -> Address:
        address = self.get_address(user, address_id)
        if data.get("is_default"):
            self.address_repo.clear_default(user)
        allowed_fields = {
            "title",
            "full_name",
            "phone",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "postal_code",
            "country",
            "is_default",
            "latitude",
            "longitude",
        }
        filtered = {k: v for k, v in data.items() if k in allowed_fields}
        address = self.address_repo.update(address, **filtered)
        return address

    def delete_address(self, user, address_id: str) -> None:
        address = self.get_address(user, address_id)
        self.address_repo.delete(address)

    def set_default_address(self, user, address_id: str) -> Address:
        address = self.get_address(user, address_id)
        self.address_repo.clear_default(user)
        address = self.address_repo.update(address, is_default=True)
        return address
