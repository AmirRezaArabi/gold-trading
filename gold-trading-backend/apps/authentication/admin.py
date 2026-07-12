from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "phone", "role", "is_active", "is_phone_verified", "is_email_verified", "date_joined")
    list_filter = ("role", "is_active", "is_phone_verified", "is_email_verified", "date_joined")
    search_fields = ("email", "phone", "first_name", "last_name", "national_id")
    ordering = ("-date_joined",)

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Personal info"), {"fields": ("first_name", "last_name", "phone", "date_of_birth", "gender", "national_id", "avatar")}),
        (_("Permissions"), {"fields": ("is_active", "is_staff", "is_superuser", "role", "groups", "user_permissions")}),
        (_("Verification"), {"fields": ("is_phone_verified", "is_email_verified")}),
        (_("Important dates"), {"fields": ("last_login", "date_joined")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "password1", "password2", "role"),
        }),
    )

    readonly_fields = ("last_login", "date_joined")
