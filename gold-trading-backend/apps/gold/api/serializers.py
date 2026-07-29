from decimal import Decimal

from rest_framework import serializers

from apps.gold.models import (
    AdjustmentLog,
    GoldExchange,
    GoldGramOrder,
    GoldInventory,
    GoldPrice,
    GoldTrade,
    GoldWallet,
    GoldWalletTransaction,
)


class GoldPriceSerializer(serializers.ModelSerializer):
    updated_by_email = serializers.CharField(
        source="updated_by.email", read_only=True, default=None
    )
    buy_price = serializers.SerializerMethodField()
    sell_price = serializers.SerializerMethodField()
    change_24h = serializers.SerializerMethodField()
    change_percent_24h = serializers.SerializerMethodField()
    high_24h = serializers.SerializerMethodField()
    low_24h = serializers.SerializerMethodField()

    class Meta:
        model = GoldPrice
        fields = (
            "id",
            "price_per_gram",
            "currency",
            "source",
            "is_active",
            "buy_price",
            "sell_price",
            "change_24h",
            "change_percent_24h",
            "high_24h",
            "low_24h",
            "updated_by",
            "updated_by_email",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_buy_price(self, obj):
        return obj.price_per_gram

    def get_sell_price(self, obj):
        return (obj.price_per_gram * Decimal("0.97")).quantize(Decimal("0.01"))

    def get_change_24h(self, obj):
        return Decimal("0")

    def get_change_percent_24h(self, obj):
        return Decimal("0")

    def get_high_24h(self, obj):
        return obj.price_per_gram

    def get_low_24h(self, obj):
        return obj.price_per_gram


class GoldPriceCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoldPrice
        fields = (
            "id",
            "price_per_gram",
            "currency",
            "source",
            "is_active",
        )
        read_only_fields = ("id",)

    def validate_price_per_gram(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price per gram must be greater than zero.")
        return value


class GoldInventorySerializer(serializers.ModelSerializer):
    seller_email = serializers.CharField(source="seller.email", read_only=True)
    total_grams = serializers.DecimalField(max_digits=15, decimal_places=6)
    available_grams = serializers.DecimalField(max_digits=15, decimal_places=6)
    reserved_grams = serializers.DecimalField(max_digits=15, decimal_places=6, read_only=True)

    class Meta:
        model = GoldInventory
        fields = (
            "id",
            "seller",
            "seller_email",
            "total_grams",
            "available_grams",
            "reserved_grams",
            "is_platform",
            "last_updated",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "reserved_grams",
            "is_platform",
            "last_updated",
            "created_at",
            "updated_at",
        )


class GoldWalletSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    balance_grams = serializers.DecimalField(max_digits=15, decimal_places=6)

    class Meta:
        model = GoldWallet
        fields = (
            "id",
            "user",
            "user_email",
            "balance_grams",
            "is_frozen",
            "frozen_at",
            "frozen_by",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "balance_grams", "is_frozen", "frozen_at", "frozen_by", "created_at", "updated_at")


class GoldWalletTransactionSerializer(serializers.ModelSerializer):
    wallet_id = serializers.UUIDField(source="wallet.id", read_only=True)
    amount_grams = serializers.DecimalField(max_digits=15, decimal_places=6)
    balance_after = serializers.DecimalField(max_digits=15, decimal_places=6)

    class Meta:
        model = GoldWalletTransaction
        fields = (
            "id",
            "wallet",
            "wallet_id",
            "amount_grams",
            "transaction_type",
            "balance_after",
            "reference_id",
            "description",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class GoldGramOrderSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    store_name = serializers.CharField(source="store.name", read_only=True)

    class Meta:
        model = GoldGramOrder
        fields = (
            "id",
            "user",
            "user_email",
            "store",
            "store_name",
            "product",
            "quantity_grams",
            "price_per_gram",
            "total_price",
            "status",
            "created_at",
        )
        read_only_fields = (
            "id",
            "user",
            "price_per_gram",
            "total_price",
            "status",
            "created_at",
        )


class BuyGoldGramSerializer(serializers.Serializer):
    seller_id = serializers.UUIDField()
    quantity_grams = serializers.DecimalField(max_digits=12, decimal_places=3, min_value=0.001)

    def validate_quantity_grams(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_seller_id(self, value):
        from apps.authentication.models import User
        try:
            seller = User.objects.get(pk=value, role="seller")
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid seller ID.")
        return value


class SellGoldGramSerializer(serializers.Serializer):
    seller_id = serializers.UUIDField()
    quantity_grams = serializers.DecimalField(max_digits=12, decimal_places=3, min_value=0.001)

    def validate_quantity_grams(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_seller_id(self, value):
        from apps.authentication.models import User
        try:
            seller = User.objects.get(pk=value, role="seller")
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid seller ID.")
        return value


class BuyGoldWithCashSerializer(serializers.Serializer):
    amount_irr = serializers.DecimalField(max_digits=15, decimal_places=2, required=False)
    grams = serializers.DecimalField(max_digits=12, decimal_places=3, required=False)

    def validate(self, data):
        if not data.get("amount_irr") and not data.get("grams"):
            raise serializers.ValidationError("Either amount_irr or grams must be provided.")
        if data.get("amount_irr") and data.get("grams"):
            raise serializers.ValidationError("Provide only one of amount_irr or grams, not both.")
        if data.get("amount_irr") and data["amount_irr"] <= 0:
            raise serializers.ValidationError("Amount must be positive.")
        if data.get("grams") and data["grams"] <= 0:
            raise serializers.ValidationError("Grams must be positive.")
        return data


class SellGoldForCashSerializer(serializers.Serializer):
    grams = serializers.DecimalField(max_digits=12, decimal_places=3, min_value=0.001)
    keep_minimum_balance = serializers.BooleanField(default=False, required=False)

    def validate_grams(self, value):
        if value <= 0:
            raise serializers.ValidationError("Grams must be positive.")
        return value


class GoldTradeSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = GoldTrade
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at", "reference_id")


class GoldExchangeSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = GoldExchange
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at", "reference_id")


class ExchangeRateSerializer(serializers.Serializer):
    buy_price = serializers.DecimalField(max_digits=15, decimal_places=2)
    sell_price = serializers.DecimalField(max_digits=15, decimal_places=2)
    currency = serializers.CharField()
    spread = serializers.DecimalField(max_digits=15, decimal_places=2)
    spread_percent = serializers.DecimalField(max_digits=5, decimal_places=2)
    platform_fee_percent = serializers.DecimalField(max_digits=5, decimal_places=2, default=Decimal("3.00"))
    updated_at = serializers.DateTimeField()


class BuyGoldCalculateSerializer(serializers.Serializer):
    amount_irr = serializers.DecimalField(max_digits=15, decimal_places=2, required=False)
    grams = serializers.DecimalField(max_digits=12, decimal_places=6, required=False)

    def validate(self, data):
        if not data.get("amount_irr") and not data.get("grams"):
            raise serializers.ValidationError("Either amount_irr or grams must be provided.")
        if data.get("amount_irr") and data.get("grams"):
            raise serializers.ValidationError("Provide only one of amount_irr or grams, not both.")
        if data.get("amount_irr") and data["amount_irr"] <= 0:
            raise serializers.ValidationError("Amount must be positive.")
        if data.get("grams") and data["grams"] <= 0:
            raise serializers.ValidationError("Grams must be positive.")
        return data


class SellGoldCalculateSerializer(serializers.Serializer):
    grams = serializers.DecimalField(max_digits=12, decimal_places=6, min_value=0.001)

    def validate_grams(self, value):
        if value <= 0:
            raise serializers.ValidationError("Grams must be positive.")
        return value


class AdjustmentLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    approved_by_email = serializers.CharField(source="approved_by.email", read_only=True, default=None)

    class Meta:
        model = AdjustmentLog
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")


class FreezeWalletSerializer(serializers.Serializer):
    user_id = serializers.UUIDField()
    reason = serializers.CharField(required=False, allow_blank=True)


class AdjustBalanceSerializer(serializers.Serializer):
    user_id = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=15, decimal_places=6)
    adjustment_type = serializers.ChoiceField(choices=["wallet_credit", "wallet_debit", "inventory_adjust"])
    reason = serializers.CharField()
