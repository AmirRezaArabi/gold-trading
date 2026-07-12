import pytest
from decimal import Decimal
from rest_framework import status

from apps.gold.models import GoldPrice, GoldWallet, GoldInventory


@pytest.mark.django_db
class TestGoldPriceEndpoint:

    def test_get_current_price(self, api_client, gold_price):
        response = api_client.get("/api/v1/gold/prices/current/")
        assert response.status_code == status.HTTP_200_OK
        assert response.data["success"] is True

    def test_create_price_as_admin(self, admin_client):
        data = {
            "price_per_gram": "70.00",
            "currency": "USD",
            "source": "admin",
        }
        response = admin_client.post("/api/v1/gold/prices/", data, format="json")
        assert response.status_code == status.HTTP_201_CREATED

    def test_create_price_unauthenticated(self, api_client):
        data = {"price_per_gram": "70.00"}
        response = api_client.post("/api/v1/gold/prices/", data, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestGoldWalletEndpoint:

    def test_wallet_balance(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        GoldWallet.objects.create(user=user, balance_grams=Decimal("15.000"))
        response = authenticated_client.get("/api/v1/gold/wallet/balance/")
        assert response.status_code == status.HTTP_200_OK

    def test_wallet_balance_default(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/gold/wallet/balance/")
        assert response.status_code == status.HTTP_200_OK

    def test_buy_gold_grams(self, authenticated_client, create_user, gold_price, create_store):
        user = create_user(email="customer@example.com", role="customer")
        seller = create_user(email="seller@example.com", role="seller")
        store = create_store(seller)
        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("100.000"),
            available_grams=Decimal("100.000"),
        )
        GoldWallet.objects.create(user=user, balance_grams=Decimal("0.000"))

        data = {
            "seller_id": str(seller.pk),
            "quantity_grams": "5.000",
        }
        response = authenticated_client.post(
            "/api/v1/gold/wallet/buy-grams/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_sell_gold_grams(self, authenticated_client, create_user, gold_price, create_store):
        user = create_user(email="customer@example.com", role="customer")
        seller = create_user(email="seller@example.com", role="seller")
        create_store(seller)
        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("100.000"),
            available_grams=Decimal("100.000"),
        )
        GoldWallet.objects.create(user=user, balance_grams=Decimal("10.000"))

        data = {
            "seller_id": str(seller.pk),
            "quantity_grams": "3.000",
        }
        response = authenticated_client.post(
            "/api/v1/gold/wallet/sell-grams/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED

    def test_wallet_history(self, authenticated_client, create_user, gold_price, create_store):
        user = create_user(email="customer@example.com", role="customer")
        seller = create_user(email="seller@example.com", role="seller")
        create_store(seller)
        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("100.000"),
            available_grams=Decimal("100.000"),
        )
        GoldWallet.objects.create(user=user, balance_grams=Decimal("5.000"))

        response = authenticated_client.get("/api/v1/gold/wallet/history/")
        assert response.status_code == status.HTTP_200_OK
