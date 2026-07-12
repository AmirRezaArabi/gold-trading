import pytest
from decimal import Decimal

from apps.wallets.services.wallet_service import WalletService
from apps.wallets.models import Wallet, WalletTransaction
from core.exceptions import InsufficientFundsError, ValidationError


@pytest.mark.django_db
class TestWalletService:

    def setup_method(self):
        self.service = WalletService()

    def test_deposit(self, create_user):
        user = create_user(email="deposit@example.com")
        wallet = self.service.deposit(user, Decimal("500.00"))
        assert wallet.balance == Decimal("500.00")

        txns = WalletTransaction.objects.filter(wallet=wallet)
        assert txns.count() == 1
        assert txns.first().transaction_type == "deposit"

    def test_withdraw(self, create_user):
        user = create_user(email="withdraw@example.com")
        self.service.deposit(user, Decimal("500.00"))
        wallet = self.service.withdraw(user, Decimal("200.00"))
        assert wallet.balance == Decimal("300.00")

        txns = WalletTransaction.objects.filter(wallet=wallet).order_by("-created_at")
        assert txns.first().transaction_type == "withdrawal"

    def test_insufficient_funds(self, create_user):
        user = create_user(email="insufficient@example.com")
        self.service.deposit(user, Decimal("100.00"))
        with pytest.raises(InsufficientFundsError):
            self.service.withdraw(user, Decimal("200.00"))

    def test_deposit_negative(self, create_user):
        user = create_user(email="negdeposit@example.com")
        with pytest.raises(ValidationError):
            self.service.deposit(user, Decimal("-50.00"))

    def test_withdraw_negative(self, create_user):
        user = create_user(email="negwithdraw@example.com")
        self.service.deposit(user, Decimal("100.00"))
        with pytest.raises(ValidationError):
            self.service.withdraw(user, Decimal("-50.00"))

    def test_transfer(self, create_user):
        sender = create_user(email="sender@example.com")
        receiver = create_user(email="receiver@example.com")
        self.service.deposit(sender, Decimal("1000.00"))
        self.service.deposit(receiver, Decimal("100.00"))

        result = self.service.transfer(sender, receiver, Decimal("300.00"))
        assert result["sender_balance"] == "700.00"
        assert result["receiver_balance"] == "400.00"

    def test_transfer_to_self(self, create_user):
        user = create_user(email="selftransfer@example.com")
        self.service.deposit(user, Decimal("100.00"))
        with pytest.raises(ValidationError, match="yourself"):
            self.service.transfer(user, user, Decimal("50.00"))

    def test_get_balance(self, create_user):
        user = create_user(email="balance@example.com")
        self.service.deposit(user, Decimal("250.00"))
        result = self.service.get_balance(user)
        assert result["balance"] == "250.00"
        assert result["currency"] == "USD"


@pytest.mark.django_db
class TestCartService:

    def setup_method(self):
        from apps.wallets.services.wallet_service import CartService
        self.service = CartService()

    def test_cart_add_item(self, create_user, create_store, seller_user, create_product, gold_price):
        user = create_user(email="cartadd@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        result = self.service.add_item(user, product, Decimal("1"))
        assert "id" in result
        assert result["product_title"] == product.title

    def test_cart_remove_item(self, create_user, create_store, seller_user, create_product, gold_price):
        user = create_user(email="cartremove@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        item = self.service.add_item(user, product, Decimal("1"))
        self.service.remove_item(user, item["id"])

        cart_data = self.service.get_cart(user)
        assert cart_data["item_count"] == 0

    def test_cart_add_multiple_items(self, create_user, create_store, seller_user, create_product, gold_price):
        user = create_user(email="cartmulti@example.com")
        store = create_store(seller_user)
        p1 = create_product(store=store, title="Product A")
        p2 = create_product(store=store, title="Product B")

        self.service.add_item(user, p1, Decimal("1"))
        self.service.add_item(user, p2, Decimal("2"))

        cart_data = self.service.get_cart(user)
        assert cart_data["item_count"] == 2

    def test_cart_add_existing_item_increments(self, create_user, create_store, seller_user, create_product, gold_price):
        user = create_user(email="cartincr@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)

        self.service.add_item(user, product, Decimal("1"))
        self.service.add_item(user, product, Decimal("3"))

        cart_data = self.service.get_cart(user)
        assert cart_data["item_count"] == 1
        item = cart_data["items"][0]
        assert item["quantity"] == "4.00"
