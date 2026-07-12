from dataclasses import dataclass, field
from datetime import date
from typing import Optional


@dataclass
class UserProfileEntity:
    user_id: str
    bio: str = ""
    avatar: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: str = ""
    phone: str = ""
    city: str = ""
    country: str = ""
    language_preference: str = "en"
    loyalty_points: int = 0
    loyalty_level: str = "bronze"

    def calculate_loyalty_level(self) -> str:
        if self.loyalty_points >= 15000:
            return "platinum"
        if self.loyalty_points >= 5000:
            return "gold"
        if self.loyalty_points >= 1000:
            return "silver"
        return "bronze"

    def add_points(self, points: int) -> None:
        self.loyalty_points += points
        self.loyalty_level = self.calculate_loyalty_level()

    def deduct_points(self, points: int) -> bool:
        if self.loyalty_points < points:
            return False
        self.loyalty_points -= points
        self.loyalty_level = self.calculate_loyalty_level()
        return True


@dataclass
class AddressEntity:
    user_id: str
    title: str
    full_name: str
    phone: str
    address_line_1: str
    city: str
    country: str
    address_line_2: str = ""
    state: str = ""
    postal_code: str = ""
    is_default: bool = False
    latitude: Optional[float] = None
    longitude: Optional[float] = None
