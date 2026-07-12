import pytest
from decimal import Decimal
from rest_framework import status

from apps.wallets.models import Wallet, Cart, CartItem


@pytest.mark.django_db
class TestWalletEndpoint:

    def test_wallet_balance(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/wallets/wallet/balance/")
        assert response.status_code == status.HTTP_200_OK

    def test_wallet_deposit(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        data = {"amount": "500.00", "description": "Test deposit"}
        response = authenticated_client.post(
            "/api/v1/wallets/wallet/deposit/", data, format="json"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_wallet_withdraw(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        Wallet.objects.create(user=user, balance=Decimal("1000.00"))
        data = {"amount": "200.00", "description": "Test withdrawal"}
        response = authenticated_client.post(
            "/api/v1/wallets/wallet/withdraw/", data, format="json"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_wallet_insufficient_funds(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        Wallet.objects.create(user=user, balance=Decimal("50.00"))
        data = {"amount": "100.00"}
        response = authenticated_client.post(
            "/api/v1/wallets/wallet/withdraw/", data, format="json"
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_wallet_transfer(self, authenticated_client, create_user, api_client):
        sender = create_user(email="customer@example.com", role="customer")
        receiver = create_user(email="receiver@example.com", role="customer")
        Wallet.objects.create(user=sender, balance=Decimal("1000.00"))

        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(sender)
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

        data = {
            "receiver_id": str(receiver.pk),
            "amount": "100.00",
        }
        response = api_client.post(
            "/api/v1/wallets/wallet/transfer/", data, format="json"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_wallet_transactions(self, authenticated_client, create_user):
        user = create_user(email="customer@example.com", role="customer")
        Wallet.objects.create(user=user, balance=Decimal("100.00"))
        response = authenticated_client.get("/api/v1/wallets/wallet/transactions/")
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestCartEndpoint:

    def test_get_cart(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.get("/api/v1/wallets/cart/get-cart/")
        assert response.status_code == status.HTTP_200_OK

    def test_clear_cart(self, authenticated_client, create_user):
        create_user(email="customer@example.com", role="customer")
        response = authenticated_client.delete("/api/v1/wallets/cart/clear-cart/")
        assert response.status_code == status.HTTP_200_OK

    def test_add_item_to_cart(self, authenticated_client, create_user, create_store, seller_user, create_product, gold_price):
        create_user(email="customer@example.com", role="customer")
        store = create_store(seller_user)
        product = create_product(store=store)

        data = {
            "product_id": str(product.pk),
            "quantity": "1",
        }
        response = authenticated_client.post(
            "/api/v1/wallets/cart/add-item/", data, format="json"
        )
        assert response.status_code == status.HTTP_201_CREATED
