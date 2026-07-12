from rest_framework import serializers

from apps.orders.models import Order, OrderItem, OrderStatusHistory, Payment


class OrderItemSerializer(serializers.ModelSerializer):
    seller_email = serializers.CharField(source="seller.email", read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "seller",
            "seller_email",
            "store_name",
            "product_title",
            "product_image",
            "quantity",
            "weight_grams",
            "price_per_unit",
            "total_price",
            "is_gold_by_gram",
        )
        read_only_fields = ("id", "total_price")


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.CharField(
        source="changed_by.email", read_only=True, default=None
    )

    class Meta:
        model = OrderStatusHistory
        fields = (
            "id",
            "status",
            "note",
            "changed_by",
            "changed_by_email",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = (
            "id",
            "order",
            "amount",
            "method",
            "status",
            "transaction_id",
            "gateway_response",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class OrderListSerializer(serializers.ModelSerializer):
    items_count = serializers.IntegerField(source="items.count", read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "status",
            "subtotal",
            "shipping_cost",
            "discount_amount",
            "total_amount",
            "currency",
            "payment_method",
            "payment_status",
            "items_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "order_number", "created_at", "updated_at")


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "user",
            "user_email",
            "status",
            "subtotal",
            "shipping_cost",
            "discount_amount",
            "total_amount",
            "currency",
            "payment_method",
            "payment_status",
            "notes",
            "shipping_address",
            "billing_address",
            "coupon_code",
            "estimated_delivery",
            "delivered_at",
            "cancelled_at",
            "cancel_reason",
            "items",
            "status_history",
            "payments",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "order_number",
            "user",
            "created_at",
            "updated_at",
        )


class OrderCreateItemSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    seller_id = serializers.UUIDField()
    store_name = serializers.CharField(max_length=255)
    product_title = serializers.CharField(max_length=255)
    product_image = serializers.CharField(max_length=500, required=False, allow_blank=True)
    quantity = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0.01)
    weight_grams = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, allow_null=True
    )
    price_per_unit = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    is_gold_by_gram = serializers.BooleanField(default=False)


class OrderCreateSerializer(serializers.Serializer):
    items = OrderCreateItemSerializer(many=True)
    shipping_address = serializers.DictField()
    billing_address = serializers.DictField(required=False, default=dict)
    payment_method = serializers.ChoiceField(
        choices=["wallet", "online", "gold_wallet", "mixed"]
    )
    currency = serializers.ChoiceField(
        choices=["USD", "EUR", "GBP", "SAR", "AED", "TRY"],
        default="USD",
    )
    shipping_cost = serializers.DecimalField(
        max_digits=10, decimal_places=2, default=0, min_value=0
    )
    discount_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, default=0, min_value=0
    )
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    coupon_code = serializers.CharField(required=False, allow_blank=True, default=None)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        return value

    def validate_shipping_address(self, value):
        if not value:
            raise serializers.ValidationError("Shipping address is required.")
        return value


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=[
            "pending", "paid", "preparing", "shipped",
            "delivered", "cancelled", "returned", "refunded",
        ]
    )
    note = serializers.CharField(required=False, allow_blank=True, default="")

    def validate_status(self, value):
        valid_statuses = [choice[0] for choice in Order.STATUS_CHOICES]
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Invalid status: {value}")
        return value
