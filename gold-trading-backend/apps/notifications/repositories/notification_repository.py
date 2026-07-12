from typing import Optional

from django.db import models
from django.db.models import QuerySet
from django.utils import timezone

from apps.notifications.models import Notification, NotificationPreference


class NotificationRepository:

    @staticmethod
    def get_by_id(notification_id: str) -> Optional[Notification]:
        try:
            return Notification.objects.select_related("user").get(id=notification_id)
        except Notification.DoesNotExist:
            return None

    @staticmethod
    def get_user_notifications(user, is_read: bool = None) -> QuerySet:
        queryset = Notification.objects.filter(user=user)
        if is_read is not None:
            queryset = queryset.filter(is_read=is_read)
        return queryset

    @staticmethod
    def get_unread_count(user) -> int:
        return Notification.objects.filter(user=user, is_read=False).count()

    @staticmethod
    def create(**kwargs) -> Notification:
        return Notification.objects.create(**kwargs)

    @staticmethod
    def mark_read(notification: Notification) -> Notification:
        notification.is_read = True
        notification.read_at = timezone.now()
        notification.save(update_fields=["is_read", "read_at", "updated_at"])
        return notification

    @staticmethod
    def mark_all_read(user) -> int:
        return Notification.objects.filter(
            user=user, is_read=False
        ).update(is_read=True, read_at=timezone.now())


class NotificationPreferenceRepository:

    @staticmethod
    def get_by_user(user) -> Optional[NotificationPreference]:
        try:
            return NotificationPreference.objects.get(user=user)
        except NotificationPreference.DoesNotExist:
            return None

    @staticmethod
    def get_or_create(user) -> tuple:
        return NotificationPreference.objects.get_or_create(user=user)

    @staticmethod
    def create(**kwargs) -> NotificationPreference:
        return NotificationPreference.objects.create(**kwargs)

    @staticmethod
    def update(preference: NotificationPreference, **kwargs) -> NotificationPreference:
        for key, value in kwargs.items():
            setattr(preference, key, value)
        preference.save()
        return preference
