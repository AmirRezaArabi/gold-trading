from rest_framework import serializers

from apps.coupons.models import Coupon, CouponUsage


class CouponSerializer(serializers.ModelSerializer):
    seller_email = serializers.CharField(
        source="seller.email", read_only=True, default=None
    )
    is_valid = serializers.SerializerMethodField()
    times_used = serializers.SerializerMethodField()

    class Meta:
        model = Coupon
        fields = (
            "id",
            "code",
            "description",
            "discount_type",
            "discount_value",
            "minimum_purchase",
            "maximum_discount",
            "usage_limit",
            "usage_count",
            "per_user_limit",
            "start_date",
            "end_date",
            "is_active",
            "applicable_to",
            "seller",
            "seller_email",
            "is_valid",
            "times_used",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "usage_count",
            "created_at",
            "updated_at",
        )

    def get_is_valid(self, obj):
        from django.utils import timezone

        now = timezone.now()
        if not obj.is_active:
            return False
        if obj.start_date and now < obj.start_date:
            return False
        if obj.end_date and now > obj.end_date:
            return False
        if obj.usage_limit is not None and obj.usage_count >= obj.usage_limit:
            return False
        return True

    def get_times_used(self, obj):
        return obj.usages.count()


class CouponCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = (
            "id",
            "code",
            "description",
            "discount_type",
            "discount_value",
            "minimum_purchase",
            "maximum_discount",
            "usage_limit",
            "per_user_limit",
            "start_date",
            "end_date",
            "is_active",
            "applicable_to",
            "seller",
        )
        read_only_fields = ("id",)

    def validate_code(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Coupon code is required.")
        return value.strip().upper()

    def validate_discount_value(self, value):
        if value <= 0:
            raise serializers.ValidationError("Discount value must be greater than zero.")
        return value

    def validate(self, attrs):
        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError(
                {"end_date": "End date must be after start date."}
            )

        discount_type = attrs.get("discount_type")
        discount_value = attrs.get("discount_value")
        if discount_type == "percentage" and discount_value and discount_value > 100:
            raise serializers.ValidationError(
                {"discount_value": "Percentage discount cannot exceed 100%."}
            )
        return attrs


class CouponValidateSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=50)
    subtotal = serializers.DecimalField(max_digits=15, decimal_places=2, min_value=0)

    def validate_code(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Coupon code is required.")
        return value.strip().upper()


class CouponUsageSerializer(serializers.ModelSerializer):
    coupon_code = serializers.CharField(source="coupon.code", read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)
    order_id_display = serializers.CharField(
        source="order.id", read_only=True
    )

    class Meta:
        model = CouponUsage
        fields = (
            "id",
            "coupon",
            "coupon_code",
            "user",
            "user_email",
            "order",
            "order_id_display",
            "used_at",
        )
        read_only_fields = ("id", "used_at")
