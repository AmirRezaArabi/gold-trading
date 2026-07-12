from rest_framework import serializers

from apps.shipping.models import ShippingMethod, ShippingRate, ShippingZone


class ShippingZoneSerializer(serializers.ModelSerializer):
    rates_count = serializers.SerializerMethodField()

    class Meta:
        model = ShippingZone
        fields = (
            "id",
            "name",
            "description",
            "countries",
            "is_active",
            "rates_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def get_rates_count(self, obj):
        return obj.rates.count()


class ShippingZoneCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingZone
        fields = (
            "id",
            "name",
            "description",
            "countries",
            "is_active",
        )
        read_only_fields = ("id",)

    def validate_countries(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Countries must be a list of ISO codes.")
        return [c.upper() for c in value]


class ShippingMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingMethod
        fields = (
            "id",
            "name",
            "description",
            "estimated_days_min",
            "estimated_days_max",
            "is_active",
            "base_rate",
            "per_kg_rate",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class ShippingMethodCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingMethod
        fields = (
            "id",
            "name",
            "description",
            "estimated_days_min",
            "estimated_days_max",
            "is_active",
            "base_rate",
            "per_kg_rate",
        )
        read_only_fields = ("id",)

    def validate(self, attrs):
        min_days = attrs.get("estimated_days_min", 1)
        max_days = attrs.get("estimated_days_max", 7)
        if max_days < min_days:
            raise serializers.ValidationError(
                {"estimated_days_max": "Must be >= minimum days."}
            )
        return attrs


class ShippingRateSerializer(serializers.ModelSerializer):
    zone_name = serializers.CharField(source="zone.name", read_only=True)
    method_name = serializers.CharField(source="method.name", read_only=True)

    class Meta:
        model = ShippingRate
        fields = (
            "id",
            "zone",
            "zone_name",
            "method",
            "method_name",
            "rate",
            "min_weight",
            "max_weight",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class ShippingRateCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingRate
        fields = (
            "id",
            "zone",
            "method",
            "rate",
            "min_weight",
            "max_weight",
        )
        read_only_fields = ("id",)

    def validate(self, attrs):
        min_weight = attrs.get("min_weight")
        max_weight = attrs.get("max_weight")
        if min_weight is not None and max_weight is not None:
            if max_weight < min_weight:
                raise serializers.ValidationError(
                    {"max_weight": "Must be >= min weight."}
                )
        return attrs


class ShippingQuoteSerializer(serializers.Serializer):
    method_name = serializers.CharField()
    rate = serializers.DecimalField(max_digits=10, decimal_places=2)
    estimated_days_min = serializers.IntegerField()
    estimated_days_max = serializers.IntegerField()
    zone_name = serializers.CharField()


class CalculateShippingSerializer(serializers.Serializer):
    country_code = serializers.CharField(max_length=2)
    weight_kg = serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=0, required=False, allow_null=True
    )
