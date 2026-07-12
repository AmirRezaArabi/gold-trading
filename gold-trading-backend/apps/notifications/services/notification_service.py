from django.db import transaction
from django.utils import timezone

from core.exceptions import NotFoundError, ValidationError

from apps.notifications.repositories.notification_repository import (
    NotificationPreferenceRepository,
    NotificationRepository,
)


class NotificationService:
    def __init__(self):
        self.notification_repo = NotificationRepository()
        self.preference_repo = NotificationPreferenceRepository()

    def create_notification(self, user, notification_type, title, message, data=None):
        preference = self.preference_repo.get_by_user(user)
        if preference:
            preference_map = {
                "order": preference.order_notifications,
                "payment": preference.order_notifications,
                "shipping": preference.order_notifications,
                "promotion": preference.promotion_notifications,
                "system": preference.system_notifications,
                "review": preference.review_notifications,
                "wallet": preference.wallet_notifications,
            }
            if not preference_map.get(notification_type, True):
                return None

        return self.notification_repo.create(
            user=user,
            notification_type=notification_type,
            title=title,
            message=message,
            data=data,
        )

    def mark_read(self, user, notification_id):
        notification = self.notification_repo.get_by_id(notification_id)
        if not notification:
            raise NotFoundError("Notification not found.")
        if notification.user != user:
            raise ValidationError("This notification does not belong to you.")
        return self.notification_repo.mark_read(notification)

    @transaction.atomic
    def mark_all_read(self, user):
        return self.notification_repo.mark_all_read(user)

    def get_unread_count(self, user):
        return self.notification_repo.get_unread_count(user)

    def get_notifications(self, user, is_read=None):
        return self.notification_repo.get_user_notifications(user, is_read=is_read)

    def get_notification(self, user, notification_id):
        notification = self.notification_repo.get_by_id(notification_id)
        if not notification:
            raise NotFoundError("Notification not found.")
        if notification.user != user:
            raise NotFoundError("Notification not found.")
        return notification

    def update_preferences(self, user, **data):
        preference, _ = self.preference_repo.get_or_create(user)
        return self.preference_repo.update(preference, **data)

    def get_preferences(self, user):
        preference, _ = self.preference_repo.get_or_create(user)
        return preference

    def send_order_notification(self, user, order_id, order_number, status, extra=None):
        title = f"Order {order_number} Updated"
        message = f"Your order {order_number} status has been updated to {status}."
        data = {"order_id": str(order_id), "order_number": order_number, "status": status}
        if extra:
            data.update(extra)
        return self.create_notification(user, "order", title, message, data)

    def send_payment_notification(self, user, order_id, order_number, amount, status):
        title = f"Payment {status.title()}"
        message = f"Payment of {amount} for order {order_number} has been {status}."
        data = {
            "order_id": str(order_id),
            "order_number": order_number,
            "amount": str(amount),
            "status": status,
        }
        return self.create_notification(user, "payment", title, message, data)

    def send_shipping_notification(self, user, order_id, order_number, status, tracking_number=None):
        title = f"Shipping Update - Order {order_number}"
        message = f"Your order {order_number} shipping status: {status}."
        data = {
            "order_id": str(order_id),
            "order_number": order_number,
            "status": status,
        }
        if tracking_number:
            data["tracking_number"] = tracking_number
            message += f" Tracking number: {tracking_number}."
        return self.create_notification(user, "shipping", title, message, data)
