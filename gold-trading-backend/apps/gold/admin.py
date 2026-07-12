from django.contrib import admin

from apps.gold.models import (
    GoldGramOrder,
    GoldInventory,
    GoldPrice,
    GoldWallet,
    GoldWalletTransaction,
)


@admin.register(GoldPrice)
class GoldPriceAdmin(admin.ModelAdmin):
    list_display = (
        "price_per_gram",
        "currency",
        "source",
        "is_active",
        "updated_by",
        "created_at",
    )
    list_filter = ("is_active", "currency", "source")
    search_fields = ("source",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(GoldInventory)
class GoldInventoryAdmin(admin.ModelAdmin):
    list_display = (
        "seller",
        "total_grams",
        "available_grams",
        "reserved_grams",
        "last_updated",
    )
    search_fields = ("seller__email",)
    readonly_fields = ("created_at", "updated_at", "last_updated")


@admin.register(GoldWallet)
class GoldWalletAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "balance_grams",
        "created_at",
        "updated_at",
    )
    search_fields = ("user__email",)
    readonly_fields = ("created_at", "updated_at")


@admin.register(GoldWalletTransaction)
class GoldWalletTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "wallet",
        "amount_grams",
        "transaction_type",
        "balance_after",
        "reference_id",
        "created_at",
    )
    list_filter = ("transaction_type",)
    search_fields = ("wallet__user__email", "description")
    readonly_fields = ("created_at",)


@admin.register(GoldGramOrder)
class GoldGramOrderAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "store",
        "product",
        "quantity_grams",
        "price_per_gram",
        "total_price",
        "status",
        "created_at",
    )
    list_filter = ("status",)
    search_fields = ("user__email", "store__name")
    readonly_fields = ("created_at",)
