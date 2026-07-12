from django.contrib import admin

from apps.analytics.models import PlatformAnalytics, ProductAnalytics, SellerAnalytics


@admin.register(SellerAnalytics)
class SellerAnalyticsAdmin(admin.ModelAdmin):
    list_display = (
        "date",
        "seller",
        "total_orders",
        "total_revenue",
        "total_products_sold",
        "new_customers",
        "returning_customers",
        "average_order_value",
        "views_count",
    )
    list_filter = ("date",)
    search_fields = ("seller__email", "seller__first_name", "seller__last_name")
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "date"


@admin.register(ProductAnalytics)
class ProductAnalyticsAdmin(admin.ModelAdmin):
    list_display = (
        "date",
        "product",
        "views",
        "unique_views",
        "add_to_cart",
        "purchases",
        "revenue",
    )
    list_filter = ("date",)
    search_fields = ("product__title",)
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "date"


@admin.register(PlatformAnalytics)
class PlatformAnalyticsAdmin(admin.ModelAdmin):
    list_display = (
        "date",
        "total_users",
        "active_users",
        "total_sellers",
        "total_orders",
        "total_revenue",
        "total_products",
        "gold_price",
        "gold_volume_traded",
    )
    list_filter = ("date",)
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "date"
