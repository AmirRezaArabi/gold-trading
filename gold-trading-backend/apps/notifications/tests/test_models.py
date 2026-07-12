import pytest

from apps.notifications.models import Notification, NotificationPreference


@pytest.mark.django_db
class TestNotificationModel:

    def test_create_notification(self, create_user):
        user = create_user(email="notif@example.com")
        notification = Notification.objects.create(
            user=user,
            notification_type="order",
            title="Order Confirmed",
            message="Your order GT-123 has been confirmed",
            data={"order_id": "123"},
        )
        assert notification.pk is not None
        assert notification.is_read is False

    def test_notification_str(self, create_user):
        user = create_user(email="notifstr@example.com")
        notification = Notification.objects.create(
            user=user,
            notification_type="payment",
            title="Payment Received",
            message="Payment of $100 received",
        )
        result = str(notification)
        assert "payment" in result
        assert "Payment Received" in result
        assert "notifstr@example.com" in result

    def test_notification_with_data(self, create_user):
        user = create_user(email="notifdata@example.com")
        notification = Notification.objects.create(
            user=user,
            notification_type="shipping",
            title="Shipped",
            message="Your order has been shipped",
            data={"tracking_number": "TRK-999", "carrier": "DHL"},
        )
        assert notification.data["tracking_number"] == "TRK-999"

    def test_notification_preference(self, create_user):
        user = create_user(email="pref@example.com")
        pref = NotificationPreference.objects.create(user=user)
        assert pref.email_enabled is True
        assert pref.push_enabled is True
        assert pref.order_notifications is True

    def test_notification_preference_str(self, create_user):
        user = create_user(email="prefstr@example.com")
        pref = NotificationPreference.objects.create(user=user)
        assert "prefstr@example.com" in str(pref)
