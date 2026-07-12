from rest_framework import serializers

from apps.sellers.models import SellerProfile, Store, StoreRating


class SellerProfileSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = SellerProfile
        fields = (
            "id",
            "user",
            "user_email",
            "business_name",
            "business_registration_number",
            "tax_id",
            "business_type",
            "description",
            "logo",
            "is_verified",
            "verification_date",
            "commission_rate",
            "total_sales",
            "total_revenue",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "is_verified",
            "verification_date",
            "total_sales",
            "total_revenue",
            "created_at",
            "updated_at",
        )


class StoreSerializer(serializers.ModelSerializer):
    seller_email = serializers.CharField(source="seller.email", read_only=True)
    ratings_count = serializers.IntegerField(source="ratings.count", read_only=True)

    class Meta:
        model = Store
        fields = (
            "id",
            "seller",
            "seller_email",
            "name",
            "slug",
            "description",
            "logo",
            "banner",
            "city",
            "country",
            "phone",
            "email",
            "website",
            "is_active",
            "is_featured",
            "commission_rate",
            "average_rating",
            "total_orders",
            "total_products",
            "ratings_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "slug",
            "is_featured",
            "average_rating",
            "total_orders",
            "total_products",
            "created_at",
            "updated_at",
        )


class StoreCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Store
        fields = (
            "id",
            "name",
            "description",
            "logo",
            "banner",
            "city",
            "country",
            "phone",
            "email",
            "website",
        )
        read_only_fields = ("id",)

    def create(self, validated_data):
        validated_data["seller"] = self.context["request"].user
        return super().create(validated_data)


class StoreRatingSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = StoreRating
        fields = (
            "id",
            "store",
            "user",
            "user_email",
            "rating",
            "comment",
            "created_at",
        )
        read_only_fields = ("id", "created_at")

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, data):
        request = self.context["request"]
        store = data.get("store")
        user = request.user

        if StoreRating.objects.filter(store=store, user=user).exists():
            raise serializers.ValidationError(
                {"store": "You have already rated this store."}
            )
        return data

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        rating = super().create(validated_data)
        self._update_store_average_rating(rating.store)
        return rating

    def update(self, instance, validated_data):
        rating = super().update(instance, validated_data)
        self._update_store_average_rating(rating.store)
        return rating

    @staticmethod
    def _update_store_average_rating(store):
        from django.db.models import Avg

        avg = store.ratings.aggregate(average=Avg("rating"))["average"]
        store.average_rating = avg or 0
        store.save(update_fields=["average_rating"])
