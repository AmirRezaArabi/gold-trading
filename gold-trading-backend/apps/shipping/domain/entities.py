from dataclasses import dataclass
from decimal import Decimal
from typing import List, Optional


@dataclass
class ShippingZoneEntity:
    name: str
    countries: List[str] = None
    is_active: bool = True
    id: Optional[str] = None

    def __post_init__(self):
        if self.countries is None:
            self.countries = []

    def contains_country(self, country_code: str) -> bool:
        return country_code.upper() in [c.upper() for c in self.countries]


@dataclass
class ShippingMethodEntity:
    name: str
    estimated_days_min: int = 1
    estimated_days_max: int = 7
    is_active: bool = True
    base_rate: Decimal = Decimal("0")
    per_kg_rate: Decimal = Decimal("0")
    id: Optional[str] = None

    def calculate_rate(self, weight_kg: Decimal) -> Decimal:
        return self.base_rate + (self.per_kg_rate * weight_kg)


@dataclass
class ShippingRateEntity:
    zone_id: str
    method_id: str
    rate: Decimal
    min_weight: Optional[Decimal] = None
    max_weight: Optional[Decimal] = None
    id: Optional[str] = None

    def is_weight_in_range(self, weight_kg: Decimal) -> bool:
        if self.min_weight is not None and weight_kg < self.min_weight:
            return False
        if self.max_weight is not None and weight_kg > self.max_weight:
            return False
        return True


@dataclass
class ShippingQuote:
    method_name: str
    rate: Decimal
    estimated_days_min: int
    estimated_days_max: int
    zone_name: str
