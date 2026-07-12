from django.contrib import admin

from apps.sellers.models import SellerProfile, Store, StoreRating


@admin.register(SellerProfile)
class SellerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "business_name",
        "user",
        "business_type",
        "is_verified",
        "commission_rate",
        "total_sales",
        "created_at",
    )
    list_filter = ("is_verified", "business_type")
    search_fields = ("business_name", "business_registration_number", "tax_id")
    readonly_fields = ("created_at", "updated_at")


@admin.register(Store)
class StoreAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "seller",
        "city",
        "country",
        "is_active",
        "is_featured",
        "average_rating",
        "total_orders",
        "created_at",
    )
    list_filter = ("is_active", "is_featured", "country")
    search_fields = ("name", "seller__email")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("created_at", "updated_at")


@admin.register(StoreRating)
class StoreRatingAdmin(admin.ModelAdmin):
    list_display = (
        "store",
        "user",
        "rating",
        "created_at",
    )
    list_filter = ("rating",)
    search_fields = ("store__name", "user__email")
    readonly_fields = ("created_at", "updated_at")
