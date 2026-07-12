from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from core.mixins import TimeStampedModel, UUIDModel


class ShippingZone(UUIDModel, TimeStampedModel):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    countries = models.JSONField(
        default=list,
        blank=True,
        help_text="List of ISO country codes",
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Shipping Zone"
        verbose_name_plural = "Shipping Zones"

    def __str__(self):
        return self.name


class ShippingMethod(UUIDModel, TimeStampedModel):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    estimated_days_min = models.PositiveIntegerField(
        help_text="Minimum estimated delivery days"
    )
    estimated_days_max = models.PositiveIntegerField(
        help_text="Maximum estimated delivery days"
    )
    is_active = models.BooleanField(default=True)
    base_rate = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )
    per_kg_rate = models.DecimalField(
        max_digits=10, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )

    class Meta:
        ordering = ["name"]
        verbose_name = "Shipping Method"
        verbose_name_plural = "Shipping Methods"

    def __str__(self):
        return f"{self.name} ({self.estimated_days_min}-{self.estimated_days_max} days)"


class ShippingRate(UUIDModel, TimeStampedModel):
    zone = models.ForeignKey(
        ShippingZone,
        on_delete=models.CASCADE,
        related_name="rates",
    )
    method = models.ForeignKey(
        ShippingMethod,
        on_delete=models.CASCADE,
        related_name="rates",
    )
    rate = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(0)]
    )
    min_weight = models.DecimalField(
        max_digits=10, decimal_places=3, null=True, blank=True,
        help_text="Minimum weight in kg",
    )
    max_weight = models.DecimalField(
        max_digits=10, decimal_places=3, null=True, blank=True,
        help_text="Maximum weight in kg",
    )

    class Meta:
        ordering = ["zone", "method"]
        verbose_name = "Shipping Rate"
        verbose_name_plural = "Shipping Rates"
        unique_together = ("zone", "method")

    def __str__(self):
        return f"{self.zone.name} - {self.method.name}: {self.rate}"
