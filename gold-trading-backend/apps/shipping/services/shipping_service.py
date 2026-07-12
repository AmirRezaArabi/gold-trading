from decimal import Decimal
from typing import List, Optional

from django.db.models import QuerySet

from core.exceptions import ApplicationError, NotFoundError, ValidationError

from apps.shipping.domain.entities import ShippingQuote
from apps.shipping.models import ShippingMethod, ShippingRate, ShippingZone
from apps.shipping.repositories.shipping_repository import (
    ShippingMethodRepository,
    ShippingRateRepository,
    ShippingZoneRepository,
)


class ShippingZoneService:
    def __init__(self):
        self.zone_repo = ShippingZoneRepository()

    def create_zone(self, **kwargs) -> ShippingZone:
        countries = kwargs.get("countries", [])
        if not isinstance(countries, list):
            raise ValidationError("Countries must be a list.")
        kwargs["countries"] = [c.upper() for c in countries]
        return self.zone_repo.create(**kwargs)

    def update_zone(self, zone_id: str, **kwargs) -> ShippingZone:
        zone = self.zone_repo.get_by_id(zone_id)
        if not zone:
            raise NotFoundError("Shipping zone not found.")
        if "countries" in kwargs:
            kwargs["countries"] = [c.upper() for c in kwargs["countries"]]
        return self.zone_repo.update(zone, **kwargs)

    def delete_zone(self, zone_id: str) -> None:
        zone = self.zone_repo.get_by_id(zone_id)
        if not zone:
            raise NotFoundError("Shipping zone not found.")
        if zone.rates.exists():
            raise ApplicationError(
                "Cannot delete zone with existing shipping rates.",
                code="zone_has_rates",
            )
        self.zone_repo.delete(zone)

    def get_zone(self, zone_id: str) -> ShippingZone:
        zone = self.zone_repo.get_by_id(zone_id)
        if not zone:
            raise NotFoundError("Shipping zone not found.")
        return zone

    def get_zones(self, active_only: bool = False) -> QuerySet:
        if active_only:
            return self.zone_repo.get_active()
        return self.zone_repo.get_all()

    def get_zones_for_country(self, country_code: str) -> QuerySet:
        return self.zone_repo.get_by_country(country_code)


class ShippingMethodService:
    def __init__(self):
        self.method_repo = ShippingMethodRepository()

    def create_method(self, **kwargs) -> ShippingMethod:
        min_days = kwargs.get("estimated_days_min", 1)
        max_days = kwargs.get("estimated_days_max", 7)
        if min_days < 1:
            raise ValidationError("Minimum days must be at least 1.")
        if max_days < min_days:
            raise ValidationError("Maximum days must be greater than or equal to minimum days.")
        return self.method_repo.create(**kwargs)

    def update_method(self, method_id: str, **kwargs) -> ShippingMethod:
        method = self.method_repo.get_by_id(method_id)
        if not method:
            raise NotFoundError("Shipping method not found.")
        if "estimated_days_min" in kwargs or "estimated_days_max" in kwargs:
            min_days = kwargs.get("estimated_days_min", method.estimated_days_min)
            max_days = kwargs.get("estimated_days_max", method.estimated_days_max)
            if max_days < min_days:
                raise ValidationError("Maximum days must be >= minimum days.")
        return self.method_repo.update(method, **kwargs)

    def delete_method(self, method_id: str) -> None:
        method = self.method_repo.get_by_id(method_id)
        if not method:
            raise NotFoundError("Shipping method not found.")
        if method.rates.exists():
            raise ApplicationError(
                "Cannot delete method with existing shipping rates.",
                code="method_has_rates",
            )
        self.method_repo.delete(method)

    def get_method(self, method_id: str) -> ShippingMethod:
        method = self.method_repo.get_by_id(method_id)
        if not method:
            raise NotFoundError("Shipping method not found.")
        return method

    def get_methods(self, active_only: bool = False) -> QuerySet:
        if active_only:
            return self.method_repo.get_active()
        return self.method_repo.get_all()


class ShippingRateService:
    def __init__(self):
        self.rate_repo = ShippingRateRepository()
        self.zone_repo = ShippingZoneRepository()
        self.method_repo = ShippingMethodRepository()

    def create_rate(self, **kwargs) -> ShippingRate:
        zone_id = kwargs.get("zone")
        method_id = kwargs.get("method")
        zone = self.zone_repo.get_by_id(str(zone_id))
        if not zone:
            raise NotFoundError("Shipping zone not found.")
        method = self.method_repo.get_by_id(str(method_id))
        if not method:
            raise NotFoundError("Shipping method not found.")
        existing = self.rate_repo.get_by_zone_and_method(zone, method)
        if existing:
            raise ApplicationError(
                "A rate for this zone and method combination already exists.",
                code="rate_exists",
            )
        min_weight = kwargs.get("min_weight")
        max_weight = kwargs.get("max_weight")
        if min_weight is not None and max_weight is not None:
            if max_weight < min_weight:
                raise ValidationError("Max weight must be >= min weight.")
        return self.rate_repo.create(**kwargs)

    def update_rate(self, rate_id: str, **kwargs) -> ShippingRate:
        rate = self.rate_repo.get_by_id(rate_id)
        if not rate:
            raise NotFoundError("Shipping rate not found.")
        min_weight = kwargs.get("min_weight", rate.min_weight)
        max_weight = kwargs.get("max_weight", rate.max_weight)
        if min_weight is not None and max_weight is not None:
            if max_weight < min_weight:
                raise ValidationError("Max weight must be >= min weight.")
        return self.rate_repo.update(rate, **kwargs)

    def delete_rate(self, rate_id: str) -> None:
        rate = self.rate_repo.get_by_id(rate_id)
        if not rate:
            raise NotFoundError("Shipping rate not found.")
        self.rate_repo.delete(rate)

    def get_rate(self, rate_id: str) -> ShippingRate:
        rate = self.rate_repo.get_by_id(rate_id)
        if not rate:
            raise NotFoundError("Shipping rate not found.")
        return rate

    def get_rates(self) -> QuerySet:
        return self.rate_repo.get_all()

    def get_rates_for_zone(self, zone_id: str) -> QuerySet:
        zone = self.zone_repo.get_by_id(zone_id)
        if not zone:
            raise NotFoundError("Shipping zone not found.")
        return self.rate_repo.get_by_zone(zone)

    def get_shipping_quotes(
        self, country_code: str, weight_kg: Optional[Decimal] = None
    ) -> List[ShippingQuote]:
        zones = self.zone_repo.get_by_country(country_code)
        if not zones:
            return []

        quotes = []
        for zone in zones:
            rates = self.rate_repo.get_rates_for_zone_and_weight(zone, weight_kg)
            for rate in rates:
                quote = ShippingQuote(
                    method_name=rate.method.name,
                    rate=rate.rate,
                    estimated_days_min=rate.method.estimated_days_min,
                    estimated_days_max=rate.method.estimated_days_max,
                    zone_name=zone.name,
                )
                quotes.append(quote)

        quotes.sort(key=lambda q: q.rate)
        return quotes
