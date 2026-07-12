from dataclasses import dataclass, field
from datetime import date
from typing import Optional


@dataclass
class UserEntity:
    id: str
    email: str
    first_name: str = ""
    last_name: str = ""
    phone: Optional[str] = None
    role: str = "customer"
    is_active: bool = True
    is_phone_verified: bool = False
    is_email_verified: bool = False
    avatar: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    national_id: Optional[str] = None
    date_joined: Optional[str] = None
    last_login: Optional[str] = None
    groups: list = field(default_factory=list)
    user_permissions: list = field(default_factory=list)
