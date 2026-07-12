import pytest
from decimal import Decimal

from apps.orders.services.order_service import OrderService
from apps.orders.domain.services import OrderDomainService
from apps.orders.models import Order, OrderItem
from core.exceptions import ValidationError, NotFoundError


@pytest.mark.django_db
class TestOrderService:

    def setup_method(self):
        self.service = OrderService()

    def test_create_order(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="svcorder@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "items": [
                {
                    "product_id": str(product.pk),
                    "seller_id": str(seller_user.pk),
                    "store_name": store.name,
                    "product_title": product.title,
                    "quantity": 2,
                    "price_per_unit": "100.00",
                }
            ],
            "shipping_address": {"city": "Dubai", "country": "UAE"},
            "payment_method": "wallet",
        }
        order = self.service.create_order(user, data)
        assert order.pk is not None
        assert order.total_amount == Decimal("200.00")
        assert order.items.count() == 1
        assert order.status_history.count() >= 1

    def test_create_order_no_items(self, create_user):
        user = create_user(email="noitems@example.com")
        data = {
            "items": [],
            "shipping_address": {"city": "Dubai"},
            "payment_method": "wallet",
        }
        with pytest.raises(ValidationError, match="at least one item"):
            self.service.create_order(user, data)

    def test_create_order_no_shipping(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="noship@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "items": [
                {
                    "product_id": str(product.pk),
                    "seller_id": str(seller_user.pk),
                    "store_name": store.name,
                    "product_title": product.title,
                    "quantity": 1,
                    "price_per_unit": "100.00",
                }
            ],
            "payment_method": "wallet",
        }
        with pytest.raises(ValidationError, match="Shipping address"):
            self.service.create_order(user, data)

    def test_cancel_order(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="cancelorder@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "items": [
                {
                    "product_id": str(product.pk),
                    "seller_id": str(seller_user.pk),
                    "store_name": store.name,
                    "product_title": product.title,
                    "quantity": 1,
                    "price_per_unit": "100.00",
                }
            ],
            "shipping_address": {"city": "Dubai"},
            "payment_method": "wallet",
        }
        order = self.service.create_order(user, data)
        cancelled = self.service.cancel_order(user, str(order.pk), reason="Changed mind")
        assert cancelled.status == "cancelled"
        assert cancelled.cancel_reason == "Changed mind"

    def test_update_status(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="updatestatus@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "items": [
                {
                    "product_id": str(product.pk),
                    "seller_id": str(seller_user.pk),
                    "store_name": store.name,
                    "product_title": product.title,
                    "quantity": 1,
                    "price_per_unit": "100.00",
                }
            ],
            "shipping_address": {"city": "Dubai"},
            "payment_method": "wallet",
        }
        order = self.service.create_order(user, data)
        updated = self.service.update_status(
            str(order.pk), "paid", note="Payment received"
        )
        assert updated.status == "paid"

    def test_status_transition_validation(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="transition@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "items": [
                {
                    "product_id": str(product.pk),
                    "seller_id": str(seller_user.pk),
                    "store_name": store.name,
                    "product_title": product.title,
                    "quantity": 1,
                    "price_per_unit": "100.00",
                }
            ],
            "shipping_address": {"city": "Dubai"},
            "payment_method": "wallet",
        }
        order = self.service.create_order(user, data)
        with pytest.raises(ValidationError):
            self.service.update_status(str(order.pk), "delivered")


@pytest.mark.django_db
class TestOrderDomainService:

    def test_validate_status_transition(self):
        assert OrderDomainService.validate_status_transition("pending", "paid") is True
        assert OrderDomainService.validate_status_transition("pending", "cancelled") is True
        assert OrderDomainService.validate_status_transition("pending", "delivered") is False

    def test_can_cancel(self):
        assert OrderDomainService.can_cancel("pending") is True
        assert OrderDomainService.can_cancel("paid") is True
        assert OrderDomainService.can_cancel("shipped") is False
        assert OrderDomainService.can_cancel("delivered") is False

    def test_get_valid_next_statuses(self):
        statuses = OrderDomainService.get_valid_next_statuses("pending")
        assert "paid" in statuses
        assert "cancelled" in statuses

    def test_calculate_totals(self):
        items = [
            {"total_price": Decimal("100.00")},
            {"total_price": Decimal("50.00")},
        ]
        result = OrderDomainService.calculate_totals(
            items, shipping_cost=Decimal("10.00"), discount_amount=Decimal("5.00")
        )
        assert result["subtotal"] == Decimal("150.00")
        assert result["total_amount"] == Decimal("155.00")
