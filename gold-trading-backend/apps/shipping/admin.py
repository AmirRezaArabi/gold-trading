from django.contrib import admin

from apps.shipping.models import ShippingMethod, ShippingRate, ShippingZone


class ShippingRateInline(admin.TabularInline):
    model = ShippingRate
    extra = 0
    fields = ["method", "rate", "min_weight", "max_weight"]


@admin.register(ShippingZone)
class ShippingZoneAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "is_active",
        "countries_display",
        "created_at",
        "updated_at",
    ]
    list_filter = ["is_active"]
    search_fields = ["name", "description"]
    list_editable = ["is_active"]
    readonly_fields = ["created_at", "updated_at"]
    inlines = [ShippingRateInline]

    def countries_display(self, obj):
        return ", ".join(obj.countries) if obj.countries else "-"

    countries_display.short_description = "Countries"


@admin.register(ShippingMethod)
class ShippingMethodAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "estimated_days_min",
        "estimated_days_max",
        "base_rate",
        "per_kg_rate",
        "is_active",
        "created_at",
    ]
    list_filter = ["is_active"]
    search_fields = ["name", "description"]
    list_editable = ["is_active"]
    readonly_fields = ["created_at", "updated_at"]


@admin.register(ShippingRate)
class ShippingRateAdmin(admin.ModelAdmin):
    list_display = [
        "zone",
        "method",
        "rate",
        "min_weight",
        "max_weight",
        "created_at",
    ]
    list_filter = ["zone", "method"]
    search_fields = ["zone__name", "method__name"]
    readonly_fields = ["created_at", "updated_at"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("zone", "method")
