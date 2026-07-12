from django.contrib import admin

from apps.notifications.models import Notification, NotificationPreference


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "user",
        "notification_type",
        "is_read",
        "read_at",
        "created_at",
    )
    list_filter = ("notification_type", "is_read")
    search_fields = (
        "title",
        "message",
        "user__email",
    )
    readonly_fields = ("created_at", "updated_at", "read_at")
    raw_id_fields = ("user",)


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "email_enabled",
        "sms_enabled",
        "push_enabled",
        "in_app_enabled",
        "order_notifications",
        "promotion_notifications",
        "system_notifications",
        "review_notifications",
        "wallet_notifications",
    )
    list_filter = (
        "email_enabled",
        "sms_enabled",
        "push_enabled",
        "in_app_enabled",
    )
    search_fields = ("user__email",)
    readonly_fields = ("created_at", "updated_at")
    raw_id_fields = ("user",)
