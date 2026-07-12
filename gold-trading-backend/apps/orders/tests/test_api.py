import pytest
from decimal import Decimal
from rest_framework import status

from apps.orders.models import Order


@pytest.mark.django_db
class TestCreateOrderEndpoint:

    def test_create_order(self, authenticated_client, create_user, create_store, seller_user, create_product):
        user = create_user(email="customer@example.com", role="customer")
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
            "shipping_address": {"city": "Dubai", "country": "UAE"},
            "payment_method": "wallet",
        }
        response = authenticated_client.post(
            "/api/v1/orders/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_create_order_empty_items(self, authenticated_client):
        data = {
            "items": [],
            "shipping_address": {"city": "Dubai"},
            "payment_method": "wallet",
        }
        response = authenticated_client.post(
            "/api/v1/orders/", data, format="json"
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_order_unauthenticated(self, api_client):
        data = {"items": []}
        response = api_client.post("/api/v1/orders/", data, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestListOrdersEndpoint:

    def test_list_orders(self, authenticated_client, create_user, create_store, seller_user, create_product):
        user = create_user(email="customer@example.com", role="customer")
        store = create_store(seller_user)
        product = create_product(store=store)

        Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        response = authenticated_client.get("/api/v1/orders/")
        assert response.status_code == status.HTTP_200_OK

    def test_list_orders_empty(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/orders/")
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestOrderDetailEndpoint:

    def test_order_detail(self, authenticated_client, create_user, create_store, seller_user, create_product):
        user = create_user(email="customer@example.com", role="customer")
        store = create_store(seller_user)
        product = create_product(store=store)

        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        response = authenticated_client.get(f"/api/v1/orders/{order.pk}/")
        assert response.status_code == status.HTTP_200_OK

    def test_order_detail_not_found(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        import uuid
        fake_id = uuid.uuid4()
        response = authenticated_client.get(f"/api/v1/orders/{fake_id}/")
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestCancelOrderEndpoint:

    def test_cancel_order(self, authenticated_client, create_user, create_store, seller_user, create_product):
        user = create_user(email="customer@example.com", role="customer")
        store = create_store(seller_user)
        product = create_product(store=store)

        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
        )
        response = authenticated_client.post(
            f"/api/v1/orders/{order.pk}/cancel/",
            {"reason": "Changed mind"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK

    def test_cancel_shipped_order(self, authenticated_client, create_user, create_store, seller_user, create_product):
        user = create_user(email="customer@example.com", role="customer")
        store = create_store(seller_user)
        product = create_product(store=store)

        order = Order.objects.create(
            user=user,
            subtotal=Decimal("100.00"),
            total_amount=Decimal("100.00"),
            payment_method="wallet",
            shipping_address={},
            status="shipped",
        )
        response = authenticated_client.post(
            f"/api/v1/orders/{order.pk}/cancel/",
            {},
            format="json",
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST
