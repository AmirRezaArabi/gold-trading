import pytest
from decimal import Decimal

from apps.orders.models import Order, OrderItem, OrderStatusHistory, Payment


@pytest.mark.django_db
class TestOrderModel:

    def test_create_order(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="orderuser@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        order = Order.objects.create(
            user=user,
            subtotal=Decimal("300.00"),
            shipping_cost=Decimal("10.00"),
            discount_amount=Decimal("0.00"),
            total_amount=Decimal("310.00"),
            payment_method="wallet",
            shipping_address={"city": "Dubai", "country": "UAE"},
        )
        assert order.pk is not None
        assert order.status == "pending"
        assert order.payment_status == "pending"
        assert order.total_amount == Decimal("310.00")

    def test_order_number_unique(self, create_user):
        user = create_user(email="ordnum@example.com")
        order1 = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        order2 = Order.objects.create(
            user=user,
            subtotal=Decimal("200.00"),
            total_amount=Decimal("200.00"),
            payment_method="wallet",
            shipping_address={},
        )
        assert order1.order_number != order2.order_number

    def test_order_items(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="items@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        order = Order.objects.create(
            user=user,
            subtotal=Decimal("150.00"),
            total_amount=Decimal("150.00"),
            payment_method="wallet",
            shipping_address={},
        )
        item = OrderItem.objects.create(
            order=order,
            product=product,
            seller=seller_user,
            store_name=store.name,
            product_title=product.title,
            quantity=Decimal("1.00"),
            price_per_unit=Decimal("150.00"),
            total_price=Decimal("150.00"),
        )
        assert order.items.count() == 1
        assert item.product_title == product.title

    def test_status_history(self, create_user):
        user = create_user(email="history@example.com")
        order = Order.objects.create(
            user=user,
            subtotal=Decimal("50.00"),
            total_amount=Decimal("50.00"),
            payment_method="wallet",
            shipping_address={},
        )
        history = OrderStatusHistory.objects.create(
            order=order,
            status="pending",
            note="Order created",
            changed_by=user,
        )
        assert order.status_history.count() == 1
        assert history.status == "pending"

    def test_order_str(self, create_user):
        user = create_user(email="orderstr@example.com")
        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        assert order.order_number in str(order)

    def test_payment_model(self, create_user):
        user = create_user(email="payment@example.com")
        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        payment = Payment.objects.create(
            order=order,
            amount=Decimal("100.00"),
            method="wallet",
            status="completed",
        )
        assert payment.pk is not None
        assert payment.status == "completed"
