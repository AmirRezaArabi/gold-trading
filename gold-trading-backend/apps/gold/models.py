import uuid

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models, transaction
from django.utils import timezone

from core.constants import GOLD_TRANSACTION_TYPE_CHOICES
from core.mixins import TimeStampedModel, UUIDModel


class GoldPrice(UUIDModel, TimeStampedModel):
    price_per_gram = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(0)]
    )
    currency = models.CharField(max_length=3, default="USD")
    source = models.CharField(max_length=50, default="admin")
    is_active = models.BooleanField(default=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="gold_prices_updated",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Price"
        verbose_name_plural = "Gold Prices"

    def __str__(self):
        return f"{self.price_per_gram} {self.currency} ({'active' if self.is_active else 'inactive'})"

    def save(self, *args, **kwargs):
        if self.is_active:
            with transaction.atomic():
                GoldPrice.objects.filter(is_active=True).exclude(
                    pk=self.pk
                ).update(is_active=False)
                super().save(*args, **kwargs)
        else:
            super().save(*args, **kwargs)

    @classmethod
    @transaction.atomic
    def get_current_price(cls):
        try:
            return cls.objects.select_for_update().get(is_active=True)
        except cls.DoesNotExist:
            return None


class GoldInventory(UUIDModel, TimeStampedModel):
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_inventory",
    )
    total_grams = models.DecimalField(
        max_digits=15, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )
    available_grams = models.DecimalField(
        max_digits=15, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )
    reserved_grams = models.DecimalField(
        max_digits=15, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )
    last_updated = models.DateTimeField(auto_now=True)
    is_platform = models.BooleanField(default=False)

    class Meta:
        ordering = ["-last_updated"]
        unique_together = ("seller",)
        verbose_name = "Gold Inventory"
        verbose_name_plural = "Gold Inventories"

    def __str__(self):
        return f"Inventory for {self.seller.email} - {self.available_grams}g available"


class GoldWallet(UUIDModel, TimeStampedModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_wallet",
    )
    balance_grams = models.DecimalField(
        max_digits=15, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )
    is_frozen = models.BooleanField(default=False)
    frozen_at = models.DateTimeField(null=True, blank=True)
    frozen_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="frozen_wallets",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Wallet"
        verbose_name_plural = "Gold Wallets"

    def __str__(self):
        return f"Gold Wallet for {self.user.email} - {self.balance_grams}g"


class GoldWalletTransaction(UUIDModel, TimeStampedModel):
    wallet = models.ForeignKey(
        GoldWallet,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    amount_grams = models.DecimalField(max_digits=15, decimal_places=6)
    transaction_type = models.CharField(
        max_length=30, choices=GOLD_TRANSACTION_TYPE_CHOICES
    )
    balance_after = models.DecimalField(max_digits=15, decimal_places=6)
    reference_id = models.UUIDField(null=True, blank=True)
    description = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Wallet Transaction"
        verbose_name_plural = "Gold Wallet Transactions"

    def __str__(self):
        return (
            f"{self.transaction_type} {self.amount_grams}g - "
            f"balance: {self.balance_after}g"
        )


class GoldGramOrder(UUIDModel, TimeStampedModel):
    ORDER_STATUS_CHOICES = [
        ("pending", "Pending"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_gram_orders",
    )
    store = models.ForeignKey(
        "sellers.Store",
        on_delete=models.CASCADE,
        related_name="gold_gram_sales",
    )
    product = models.ForeignKey(
        "products.Product",
        on_delete=models.CASCADE,
        related_name="gold_gram_orders",
    )
    quantity_grams = models.DecimalField(
        max_digits=12, decimal_places=3, validators=[MinValueValidator(0)]
    )
    price_per_gram = models.DecimalField(
        max_digits=15, decimal_places=2, validators=[MinValueValidator(0)]
    )
    total_price = models.DecimalField(
        max_digits=15, decimal_places=2, validators=[MinValueValidator(0)]
    )
    status = models.CharField(
        max_length=20, choices=ORDER_STATUS_CHOICES, default="pending"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Gram Order"
        verbose_name_plural = "Gold Gram Orders"

    def __str__(self):
        return (
            f"Order by {self.user.email} - {self.quantity_grams}g "
            f"@ {self.price_per_gram} = {self.total_price}"
        )


class GoldTrade(UUIDModel, TimeStampedModel):
    TRADE_TYPE_CHOICES = [
        ("buy", "Buy"),
        ("sell", "Sell"),
    ]
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_trades",
    )
    trade_type = models.CharField(max_length=10, choices=TRADE_TYPE_CHOICES)
    grams = models.DecimalField(max_digits=15, decimal_places=6)
    price_per_gram = models.DecimalField(max_digits=15, decimal_places=2)
    total_amount = models.DecimalField(max_digits=15, decimal_places=2)
    platform_fee = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    platform_spread = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    net_amount = models.DecimalField(max_digits=15, decimal_places=2)
    cash_wallet_before = models.DecimalField(max_digits=15, decimal_places=2)
    cash_wallet_after = models.DecimalField(max_digits=15, decimal_places=2)
    gold_wallet_before = models.DecimalField(max_digits=15, decimal_places=6)
    gold_wallet_after = models.DecimalField(max_digits=15, decimal_places=6)
    reference_id = models.UUIDField(default=uuid.uuid4, unique=True)
    status = models.CharField(max_length=20, default="completed")
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Trade"
        verbose_name_plural = "Gold Trades"

    def __str__(self):
        return f"{self.trade_type} {self.grams}g by {self.user.email} @ {self.price_per_gram}"


class GoldExchange(UUIDModel, TimeStampedModel):
    DIRECTION_CHOICES = [
        ("cash_to_gold", "Cash to Gold"),
        ("gold_to_cash", "Gold to Cash"),
    ]
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_exchanges",
    )
    direction = models.CharField(max_length=15, choices=DIRECTION_CHOICES)
    source_amount = models.DecimalField(max_digits=15, decimal_places=2)
    source_currency = models.CharField(max_length=3, default="IRR")
    target_amount = models.DecimalField(max_digits=15, decimal_places=6)
    target_unit = models.CharField(max_length=10, default="g")
    exchange_rate = models.DecimalField(max_digits=15, decimal_places=2)
    platform_fee = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    platform_spread = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    reference_id = models.UUIDField(default=uuid.uuid4, unique=True)
    status = models.CharField(max_length=20, default="completed")
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gold Exchange"
        verbose_name_plural = "Gold Exchanges"

    def __str__(self):
        return f"{self.direction} {self.source_amount} {self.source_currency} by {self.user.email}"


class AdjustmentLog(UUIDModel, TimeStampedModel):
    ADJUSTMENT_TYPE_CHOICES = [
        ("wallet_credit", "Wallet Credit"),
        ("wallet_debit", "Wallet Debit"),
        ("inventory_adjust", "Inventory Adjust"),
        ("freeze_wallet", "Freeze Wallet"),
        ("unfreeze_wallet", "Unfreeze Wallet"),
        ("manual_trade", "Manual Trade"),
    ]
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="gold_adjustments",
    )
    adjustment_type = models.CharField(max_length=30, choices=ADJUSTMENT_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=15, decimal_places=6)
    currency = models.CharField(max_length=3, default="IRR")
    balance_before = models.DecimalField(max_digits=15, decimal_places=6)
    balance_after = models.DecimalField(max_digits=15, decimal_places=6)
    reason = models.TextField()
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_adjustments",
    )
    status = models.CharField(max_length=20, default="pending")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Adjustment Log"
        verbose_name_plural = "Adjustment Logs"

    def __str__(self):
        return f"{self.adjustment_type} {self.amount} for {self.user.email}"
