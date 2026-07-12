from rest_framework import serializers

from apps.analytics.models import PlatformAnalytics, ProductAnalytics, SellerAnalytics


class SellerAnalyticsSerializer(serializers.ModelSerializer):
    seller_email = serializers.CharField(source="seller.email", read_only=True)

    class Meta:
        model = SellerAnalytics
        fields = (
            "id",
            "date",
            "seller",
            "seller_email",
            "total_orders",
            "total_revenue",
            "total_products_sold",
            "new_customers",
            "returning_customers",
            "average_order_value",
            "views_count",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class ProductAnalyticsSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)

    class Meta:
        model = ProductAnalytics
        fields = (
            "id",
            "date",
            "product",
            "product_title",
            "views",
            "unique_views",
            "add_to_cart",
            "purchases",
            "revenue",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class PlatformAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformAnalytics
        fields = (
            "id",
            "date",
            "total_users",
            "active_users",
            "total_sellers",
            "total_orders",
            "total_revenue",
            "total_products",
            "gold_price",
            "gold_volume_traded",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class TopProductSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    product_title = serializers.CharField()
    total_sold = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)


class DailySellerAnalyticsSerializer(serializers.Serializer):
    date = serializers.DateField()
    total_orders = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_products_sold = serializers.IntegerField()
    views_count = serializers.IntegerField()


class SellerDashboardSerializer(serializers.Serializer):
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_orders = serializers.IntegerField()
    average_order_value = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_products_sold = serializers.IntegerField()
    new_customers = serializers.IntegerField()
    returning_customers = serializers.IntegerField()
    views_count = serializers.IntegerField()
    top_products = TopProductSerializer(many=True)
    daily_analytics = DailySellerAnalyticsSerializer(many=True)
    start_date = serializers.DateField()
    end_date = serializers.DateField()


class GoldPriceHistorySerializer(serializers.Serializer):
    date = serializers.DateField()
    gold_price = serializers.DecimalField(max_digits=12, decimal_places=2, allow_null=True)


class TopCategorySerializer(serializers.Serializer):
    category_id = serializers.UUIDField(allow_null=True)
    category_name = serializers.CharField(allow_null=True)
    product_count = serializers.IntegerField()
    total_sales = serializers.IntegerField(allow_null=True)


class DailyPlatformAnalyticsSerializer(serializers.Serializer):
    date = serializers.DateField()
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    total_orders = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_products = serializers.IntegerField()


class AdminDashboardSerializer(serializers.Serializer):
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_orders = serializers.IntegerField()
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    active_sellers = serializers.IntegerField()
    total_products = serializers.IntegerField()
    gold_price_history = GoldPriceHistorySerializer(many=True)
    top_categories = TopCategorySerializer(many=True)
    daily_analytics = DailyPlatformAnalyticsSerializer(many=True)
    start_date = serializers.DateField()
    end_date = serializers.DateField()


class DailyProductAnalyticsSerializer(serializers.Serializer):
    date = serializers.DateField()
    views = serializers.IntegerField()
    unique_views = serializers.IntegerField()
    add_to_cart = serializers.IntegerField()
    purchases = serializers.IntegerField()
    revenue = serializers.DecimalField(max_digits=15, decimal_places=2)


class ProductAnalyticsTotalsSerializer(serializers.Serializer):
    views = serializers.IntegerField()
    unique_views = serializers.IntegerField()
    add_to_cart = serializers.IntegerField()
    purchases = serializers.IntegerField()
    revenue = serializers.DecimalField(max_digits=15, decimal_places=2)


class ProductAnalyticsResponseSerializer(serializers.Serializer):
    product_id = serializers.CharField()
    totals = ProductAnalyticsTotalsSerializer()
    daily_analytics = DailyProductAnalyticsSerializer(many=True)
    start_date = serializers.DateField()
    end_date = serializers.DateField()
