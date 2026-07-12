from rest_framework import serializers

from apps.cms.models import Banner, FAQ, Page


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = (
            "id",
            "title",
            "slug",
            "content",
            "meta_title",
            "meta_description",
            "is_published",
            "published_at",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "slug", "published_at", "created_at", "updated_at")


class PageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = (
            "id",
            "title",
            "slug",
            "content",
            "meta_title",
            "meta_description",
            "is_published",
        )
        read_only_fields = ("id",)

    def validate_slug(self, value):
        if value:
            return value.strip().lower()
        return value


class PagePublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = (
            "id",
            "title",
            "slug",
            "content",
            "meta_title",
            "meta_description",
            "published_at",
        )


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = (
            "id",
            "title",
            "subtitle",
            "image",
            "link_url",
            "position",
            "is_active",
            "sort_order",
            "start_date",
            "end_date",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class BannerCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = (
            "id",
            "title",
            "subtitle",
            "image",
            "link_url",
            "position",
            "is_active",
            "sort_order",
            "start_date",
            "end_date",
        )
        read_only_fields = ("id",)

    def validate_position(self, value):
        valid_positions = [c[0] for c in Banner.POSITION_CHOICES]
        if value not in valid_positions:
            raise serializers.ValidationError(
                f"Invalid position. Must be one of: {', '.join(valid_positions)}"
            )
        return value

    def validate(self, attrs):
        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError(
                {"end_date": "End date must be after start date."}
            )
        return attrs


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = (
            "id",
            "question",
            "answer",
            "category",
            "sort_order",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class FAQCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = (
            "id",
            "question",
            "answer",
            "category",
            "sort_order",
            "is_active",
        )
        read_only_fields = ("id",)
