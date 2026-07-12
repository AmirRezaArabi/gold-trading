from rest_framework import serializers

from apps.reviews.models import Review, ReviewImage, ReviewReply


class ReviewImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewImage
        fields = [
            "id",
            "image",
            "alt_text",
            "sort_order",
        ]
        read_only_fields = ("id",)


class ReviewReplySerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    user_full_name = serializers.SerializerMethodField()

    class Meta:
        model = ReviewReply
        fields = [
            "id",
            "review",
            "user",
            "user_email",
            "user_full_name",
            "comment",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ("id", "user", "created_at", "updated_at")

    def get_user_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.email


class ReviewListSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    user_full_name = serializers.SerializerMethodField()
    product_title = serializers.CharField(source="product.title", read_only=True)
    product_id = serializers.UUIDField(source="product.id", read_only=True)
    images = ReviewImageSerializer(many=True, read_only=True)
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "user",
            "user_email",
            "user_full_name",
            "product",
            "product_id",
            "product_title",
            "order",
            "rating",
            "title",
            "comment",
            "is_verified_purchase",
            "is_approved",
            "helpful_count",
            "images",
            "replies_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = (
            "id",
            "user",
            "is_verified_purchase",
            "is_approved",
            "helpful_count",
            "created_at",
            "updated_at",
        )

    def get_user_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.email

    def get_replies_count(self, obj):
        return obj.replies.count()


class ReviewDetailSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    user_full_name = serializers.SerializerMethodField()
    product_title = serializers.CharField(source="product.title", read_only=True)
    product_id = serializers.UUIDField(source="product.id", read_only=True)
    images = ReviewImageSerializer(many=True, read_only=True)
    replies = ReviewReplySerializer(many=True, read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "user",
            "user_email",
            "user_full_name",
            "product",
            "product_id",
            "product_title",
            "order",
            "rating",
            "title",
            "comment",
            "is_verified_purchase",
            "is_approved",
            "helpful_count",
            "images",
            "replies",
            "created_at",
            "updated_at",
        ]
        read_only_fields = (
            "id",
            "user",
            "is_verified_purchase",
            "is_approved",
            "helpful_count",
            "created_at",
            "updated_at",
        )

    def get_user_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.email


class ReviewCreateSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    order_id = serializers.UUIDField(required=False, allow_null=True, default=None)
    rating = serializers.IntegerField(min_value=1, max_value=5)
    title = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    comment = serializers.CharField(required=False, allow_blank=True, default="")
    images = ReviewImageSerializer(many=True, required=False, default=list)

    def validate_product_id(self, value):
        from apps.products.models import Product

        try:
            Product.objects.get(pk=value, is_active=True)
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found or is inactive.")
        return value

    def validate_order_id(self, value):
        if value is None:
            return value
        from apps.orders.models import Order

        try:
            Order.objects.get(pk=value)
        except Order.DoesNotExist:
            raise serializers.ValidationError("Order not found.")
        return value
