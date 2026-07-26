from decimal import Decimal

from rest_framework import serializers

from apps.wallets.models import (
    Cart,
    CartItem,
    DepositRequest,
    Wallet,
    WalletTransaction,
    WithdrawalRequest,
)


class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = [
            "id",
            "user",
            "balance",
            "currency",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "balance", "created_at", "updated_at"]


class WalletTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WalletTransaction
        fields = [
            "id",
            "wallet",
            "amount",
            "transaction_type",
            "balance_after",
            "reference_id",
            "description",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "wallet",
            "amount",
            "transaction_type",
            "balance_after",
            "reference_id",
            "description",
            "status",
            "created_at",
        ]


class WalletDepositSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=Decimal("0.01"))
    description = serializers.CharField(
        max_length=255, required=False, default="Deposit"
    )
    reference_id = serializers.UUIDField(required=False, allow_null=True)


class WalletWithdrawSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=Decimal("0.01"))
    description = serializers.CharField(
        max_length=255, required=False, default="Withdrawal"
    )
    reference_id = serializers.UUIDField(required=False, allow_null=True)


class WalletTransferSerializer(serializers.Serializer):
    receiver_id = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=Decimal("0.01"))
    description = serializers.CharField(
        max_length=255, required=False, default="Transfer"
    )


class CartItemSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)
    product_type = serializers.CharField(source="product.product_type", read_only=True)
    unit_price = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "cart",
            "product",
            "product_title",
            "product_type",
            "quantity",
            "weight_grams",
            "custom_price",
            "unit_price",
            "line_total",
            "added_at",
        ]
        read_only_fields = ["id", "cart", "added_at"]

    def get_unit_price(self, obj):
        request = self.context.get("request")
        if request is None:
            return None
        try:
            from apps.wallets.services.wallet_service import CartService
            service = CartService()
            price = service._calculate_item_price(
                obj.product, obj.weight_grams, obj.custom_price
            )
            return str(price)
        except Exception:
            return None

    def get_line_total(self, obj):
        unit_price_str = self.get_unit_price(obj)
        if unit_price_str is None:
            return None
        unit_price = Decimal(unit_price_str)
        is_gold_by_gram = obj.product.product_type == "gold_by_gram"
        if is_gold_by_gram and obj.weight_grams:
            return str(
                (obj.weight_grams * unit_price).quantize(Decimal("0.01"))
            )
        return str((obj.quantity * unit_price).quantize(Decimal("0.01")))


class CartItemAddSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    quantity = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.01"), default=Decimal("1")
    )
    weight_grams = serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=Decimal("0.001"),
        required=False, allow_null=True,
    )
    custom_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, min_value=Decimal("0"),
        required=False, allow_null=True,
    )

    def validate_product_id(self, value):
        from apps.products.models import Product
        try:
            product = Product.objects.get(id=value, is_active=True)
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found or inactive.")
        return value

    def validate(self, attrs):
        from apps.products.models import Product
        product = Product.objects.get(id=attrs["product_id"])
        if product.product_type == "gold_by_gram":
            if not attrs.get("weight_grams"):
                raise serializers.ValidationError(
                    {"weight_grams": "Weight in grams is required for gold_by_gram products."}
                )
        return attrs


class CartItemUpdateSerializer(serializers.Serializer):
    quantity = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.01"),
        required=False, allow_null=True,
    )
    weight_grams = serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=Decimal("0.001"),
        required=False, allow_null=True,
    )
    custom_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, min_value=Decimal("0"),
        required=False, allow_null=True,
    )

    def validate(self, attrs):
        if not attrs:
            raise serializers.ValidationError(
                "At least one field (quantity, weight_grams, custom_price) must be provided."
            )
        return attrs


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            "id",
            "user",
            "items",
            "item_count",
            "subtotal",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at"]

    def get_item_count(self, obj):
        return obj.items.count()

    def get_subtotal(self, obj):
        from decimal import ROUND_HALF_UP
        try:
            from apps.wallets.services.wallet_service import CartService
            service = CartService()
            summary = service.get_cart_summary(obj.user)
            return str(summary.subtotal)
        except Exception:
            return "0.00"


class DepositRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DepositRequest
        fields = [
            "id",
            "user",
            "amount",
            "payment_method",
            "status",
            "reference_id",
            "description",
            "created_at",
            "updated_at",
            "paid_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "status",
            "reference_id",
            "created_at",
            "updated_at",
            "paid_at",
        ]


class DepositRequestCreateSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=Decimal("0.01"))
    payment_method = serializers.ChoiceField(choices=DepositRequest.PAYMENT_METHOD_CHOICES)
    description = serializers.CharField(max_length=255, required=False, default="Deposit")


class WithdrawalRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalRequest
        fields = [
            "id",
            "user",
            "amount",
            "bank_account_id",
            "status",
            "description",
            "rejection_reason",
            "created_at",
            "updated_at",
            "processed_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "status",
            "rejection_reason",
            "created_at",
            "updated_at",
            "processed_at",
        ]


class WithdrawalRequestCreateSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=Decimal("0.01"))
    bank_account_id = serializers.CharField(max_length=100)
    description = serializers.CharField(max_length=255, required=False, default="Withdrawal")


class WithdrawalRequestAdminSerializer(serializers.ModelSerializer):
    action = serializers.ChoiceField(choices=["approve", "reject"], write_only=True)
    rejection_reason = serializers.CharField(max_length=255, required=False, allow_blank=True)

    class Meta:
        model = WithdrawalRequest
        fields = [
            "id",
            "user",
            "amount",
            "bank_account_id",
            "status",
            "description",
            "rejection_reason",
            "created_at",
            "updated_at",
            "processed_at",
            "action",
        ]
        read_only_fields = [
            "id",
            "user",
            "amount",
            "bank_account_id",
            "description",
            "status",
            "created_at",
            "updated_at",
            "processed_at",
        ]
