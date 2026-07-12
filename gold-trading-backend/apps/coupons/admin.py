from django.contrib import admin

from apps.coupons.models import Coupon, CouponUsage


class CouponUsageInline(admin.TabularInline):
    model = CouponUsage
    extra = 0
    readonly_fields = ["user", "order", "used_at"]
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = [
        "code",
        "description",
        "discount_type",
        "discount_value",
        "minimum_purchase",
        "usage_limit",
        "usage_count",
        "per_user_limit",
        "start_date",
        "end_date",
        "is_active",
        "applicable_to",
        "seller",
        "created_at",
    ]
    list_filter = ["is_active", "discount_type", "applicable_to"]
    search_fields = ["code", "description"]
    readonly_fields = ["usage_count", "created_at", "updated_at"]
    list_editable = ["is_active"]
    inlines = [CouponUsageInline]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("seller")


@admin.register(CouponUsage)
class CouponUsageAdmin(admin.ModelAdmin):
    list_display = [
        "coupon",
        "user",
        "order",
        "used_at",
    ]
    list_filter = ["used_at"]
    search_fields = ["coupon__code", "user__email"]
    readonly_fields = ["coupon", "user", "order", "used_at"]

    def has_add_permission(self, request, obj=None):
        return False
