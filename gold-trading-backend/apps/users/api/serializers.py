from rest_framework import serializers

from apps.users.models import Address, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="user.get_full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            "id",
            "email",
            "full_name",
            "bio",
            "avatar",
            "date_of_birth",
            "gender",
            "phone",
            "city",
            "country",
            "language_preference",
            "loyalty_points",
            "loyalty_level",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "email",
            "full_name",
            "loyalty_points",
            "loyalty_level",
            "created_at",
            "updated_at",
        ]


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "title",
            "full_name",
            "phone",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "postal_code",
            "country",
            "is_default",
            "latitude",
            "longitude",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class AddressCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "title",
            "full_name",
            "phone",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "postal_code",
            "country",
            "is_default",
            "latitude",
            "longitude",
        ]

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Address title cannot be empty.")
        return value.strip()

    def validate_full_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Full name cannot be empty.")
        return value.strip()

    def validate_phone(self, value):
        if not value.strip():
            raise serializers.ValidationError("Phone number cannot be empty.")
        return value.strip()

    def validate_address_line_1(self, value):
        if not value.strip():
            raise serializers.ValidationError("Address line 1 cannot be empty.")
        return value.strip()

    def validate_city(self, value):
        if not value.strip():
            raise serializers.ValidationError("City cannot be empty.")
        return value.strip()

    def validate_country(self, value):
        if not value.strip():
            raise serializers.ValidationError("Country cannot be empty.")
        return value.strip()
