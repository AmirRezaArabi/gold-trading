from typing import Optional

from django.db.models import QuerySet

from apps.shipping.models import ShippingMethod, ShippingRate, ShippingZone


class ShippingZoneRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return ShippingZone.objects.all().order_by("name")

    @staticmethod
    def get_active() -> QuerySet:
        return ShippingZone.objects.filter(is_active=True).order_by("name")

    @staticmethod
    def get_by_id(zone_id: str) -> Optional[ShippingZone]:
        try:
            return ShippingZone.objects.get(id=zone_id)
        except ShippingZone.DoesNotExist:
            return None

    @staticmethod
    def get_by_country(country_code: str) -> QuerySet:
        return ShippingZone.objects.filter(
            is_active=True, countries__contains=country_code.upper()
        )

    @staticmethod
    def create(**kwargs) -> ShippingZone:
        return ShippingZone.objects.create(**kwargs)

    @staticmethod
    def update(zone: ShippingZone, **kwargs) -> ShippingZone:
        for key, value in kwargs.items():
            setattr(zone, key, value)
        zone.save()
        return zone

    @staticmethod
    def delete(zone: ShippingZone) -> None:
        zone.delete()


class ShippingMethodRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return ShippingMethod.objects.all().order_by("name")

    @staticmethod
    def get_active() -> QuerySet:
        return ShippingMethod.objects.filter(is_active=True).order_by("name")

    @staticmethod
    def get_by_id(method_id: str) -> Optional[ShippingMethod]:
        try:
            return ShippingMethod.objects.get(id=method_id)
        except ShippingMethod.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> ShippingMethod:
        return ShippingMethod.objects.create(**kwargs)

    @staticmethod
    def update(method: ShippingMethod, **kwargs) -> ShippingMethod:
        for key, value in kwargs.items():
            setattr(method, key, value)
        method.save()
        return method

    @staticmethod
    def delete(method: ShippingMethod) -> None:
        method.delete()


class ShippingRateRepository:

    @staticmethod
    def get_all() -> QuerySet:
        return ShippingRate.objects.select_related("zone", "method").all()

    @staticmethod
    def get_by_zone(zone) -> QuerySet:
        return ShippingRate.objects.filter(zone=zone).select_related("method")

    @staticmethod
    def get_by_zone_and_method(zone, method) -> Optional[ShippingRate]:
        try:
            return ShippingRate.objects.get(zone=zone, method=method)
        except ShippingRate.DoesNotExist:
            return None

    @staticmethod
    def get_by_id(rate_id: str) -> Optional[ShippingRate]:
        try:
            return ShippingRate.objects.select_related("zone", "method").get(id=rate_id)
        except ShippingRate.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> ShippingRate:
        return ShippingRate.objects.create(**kwargs)

    @staticmethod
    def update(rate: ShippingRate, **kwargs) -> ShippingRate:
        for key, value in kwargs.items():
            setattr(rate, key, value)
        rate.save()
        return rate

    @staticmethod
    def delete(rate: ShippingRate) -> None:
        rate.delete()

    @staticmethod
    def get_rates_for_zone_and_weight(zone, weight_kg=None) -> QuerySet:
        rates = ShippingRate.objects.filter(
            zone=zone, method__is_active=True
        ).select_related("method")
        if weight_kg is not None:
            from django.db.models import Q
            rates = rates.filter(
                Q(min_weight__isnull=True) | Q(min_weight__lte=weight_kg)
            ).filter(
                Q(max_weight__isnull=True) | Q(max_weight__gte=weight_kg)
            )
        return rates
