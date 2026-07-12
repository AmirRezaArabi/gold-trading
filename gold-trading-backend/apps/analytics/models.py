from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from core.mixins import TimeStampedModel, UUIDModel


class SellerAnalytics(UUIDModel, TimeStampedModel):
    date = models.DateField(db_index=True)
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="seller_analytics",
    )
    total_orders = models.IntegerField(default=0)
    total_revenue = models.DecimalField(
        max_digits=15, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )
    total_products_sold = models.IntegerField(default=0)
    new_customers = models.IntegerField(default=0)
    returning_customers = models.IntegerField(default=0)
    average_order_value = models.DecimalField(
        max_digits=12, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )
    views_count = models.IntegerField(default=0)

    class Meta:
        unique_together = ("date", "seller")
        ordering = ["-date"]
        verbose_name = "Seller Analytics"
        verbose_name_plural = "Seller Analytics"

    def __str__(self):
        return f"Analytics for {self.seller} on {self.date}"


class ProductAnalytics(UUIDModel, TimeStampedModel):
    date = models.DateField(db_index=True)
    product = models.ForeignKey(
        "products.Product",
        on_delete=models.CASCADE,
        related_name="product_analytics",
    )
    views = models.IntegerField(default=0)
    unique_views = models.IntegerField(default=0)
    add_to_cart = models.IntegerField(default=0)
    purchases = models.IntegerField(default=0)
    revenue = models.DecimalField(
        max_digits=15, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )

    class Meta:
        unique_together = ("date", "product")
        ordering = ["-date"]
        verbose_name = "Product Analytics"
        verbose_name_plural = "Product Analytics"

    def __str__(self):
        return f"Analytics for {self.product} on {self.date}"


class PlatformAnalytics(UUIDModel, TimeStampedModel):
    date = models.DateField(unique=True, db_index=True)
    total_users = models.IntegerField(default=0)
    active_users = models.IntegerField(default=0)
    total_sellers = models.IntegerField(default=0)
    total_orders = models.IntegerField(default=0)
    total_revenue = models.DecimalField(
        max_digits=15, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )
    total_products = models.IntegerField(default=0)
    gold_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
    )
    gold_volume_traded = models.DecimalField(
        max_digits=15, decimal_places=2, default=0,
        validators=[MinValueValidator(0)],
    )

    class Meta:
        ordering = ["-date"]
        verbose_name = "Platform Analytics"
        verbose_name_plural = "Platform Analytics"

    def __str__(self):
        return f"Platform Analytics for {self.date}"
