from rest_framework import serializers

from apps.notifications.models import Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = (
            "id",
            "notification_type",
            "title",
            "message",
            "data",
            "is_read",
            "read_at",
            "created_at",
        )
        read_only_fields = ("id", "read_at", "created_at")


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = (
            "id",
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
        read_only_fields = ("id",)
