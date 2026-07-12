from django.contrib import admin

from apps.wallets.models import Cart, CartItem, Wallet, WalletTransaction


class WalletTransactionInline(admin.TabularInline):
    model = WalletTransaction
    extra = 0
    readonly_fields = [
        "amount",
        "transaction_type",
        "balance_after",
        "reference_id",
        "description",
        "status",
        "created_at",
    ]
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Wallet)
class WalletAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "balance",
        "currency",
        "is_active",
        "created_at",
        "updated_at",
    ]
    list_filter = ["is_active", "currency"]
    search_fields = ["user__email"]
    list_editable = ["is_active"]
    readonly_fields = ["created_at", "updated_at"]
    inlines = [WalletTransactionInline]


@admin.register(WalletTransaction)
class WalletTransactionAdmin(admin.ModelAdmin):
    list_display = [
        "wallet",
        "amount",
        "transaction_type",
        "balance_after",
        "status",
        "created_at",
    ]
    list_filter = ["transaction_type", "status"]
    search_fields = ["wallet__user__email", "description"]
    readonly_fields = [
        "wallet",
        "amount",
        "transaction_type",
        "balance_after",
        "reference_id",
        "description",
        "status",
        "created_at",
    ]

    def has_add_permission(self, request, obj=None):
        return False


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    fields = ["product", "quantity", "weight_grams", "custom_price", "added_at"]
    readonly_fields = ["added_at"]


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = [
        "user",
        "created_at",
        "updated_at",
    ]
    search_fields = ["user__email"]
    readonly_fields = ["created_at", "updated_at"]
    inlines = [CartItemInline]


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = [
        "cart",
        "product",
        "quantity",
        "weight_grams",
        "custom_price",
        "added_at",
    ]
    list_filter = ["added_at"]
    search_fields = ["cart__user__email", "product__title"]
    readonly_fields = ["added_at"]
