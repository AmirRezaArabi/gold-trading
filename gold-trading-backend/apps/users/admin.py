from django.contrib import admin

from apps.users.models import Address, UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "loyalty_level",
        "loyalty_points",
        "city",
        "country",
        "language_preference",
        "created_at",
    )
    list_filter = ("loyalty_level", "country", "language_preference")
    search_fields = ("user__email", "user__first_name", "user__last_name", "phone", "city")
    readonly_fields = ("loyalty_points", "loyalty_level", "created_at", "updated_at")


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "full_name",
        "city",
        "country",
        "is_default",
        "user",
        "created_at",
    )
    list_filter = ("is_default", "country")
    search_fields = ("full_name", "city", "user__email")
    readonly_fields = ("created_at", "updated_at")
