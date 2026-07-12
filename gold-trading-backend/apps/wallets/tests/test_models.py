import pytest
from decimal import Decimal

from apps.wallets.models import Wallet, WalletTransaction, Cart, CartItem


@pytest.mark.django_db
class TestWalletModel:

    def test_wallet_create(self, create_user):
        user = create_user(email="wallet@example.com")
        wallet = Wallet.objects.create(
            user=user,
            balance=Decimal("500.00"),
            currency="USD",
        )
        assert wallet.pk is not None
        assert wallet.balance == Decimal("500.00")
        assert wallet.currency == "USD"

    def test_wallet_str(self, create_user):
        user = create_user(email="walletstr@example.com")
        wallet = Wallet.objects.create(user=user, balance=Decimal("250.50"))
        result = str(wallet)
        assert "250.50" in result
        assert "walletstr@example.com" in result

    def test_wallet_default_balance(self, create_user):
        user = create_user(email="walletdef@example.com")
        wallet = Wallet.objects.create(user=user)
        assert wallet.balance == Decimal("0")
        assert wallet.is_active is True


@pytest.mark.django_db
class TestWalletTransactionModel:

    def test_wallet_transaction(self, create_user):
        user = create_user(email="wtxn@example.com")
        wallet = Wallet.objects.create(user=user, balance=Decimal("100.00"))
        txn = WalletTransaction.objects.create(
            wallet=wallet,
            amount=Decimal("100.00"),
            transaction_type="deposit",
            balance_after=Decimal("100.00"),
            status="completed",
        )
        assert txn.pk is not None
        assert txn.transaction_type == "deposit"

    def test_wallet_transaction_str(self, create_user):
        user = create_user(email="wtxnstr@example.com")
        wallet = Wallet.objects.create(user=user, balance=Decimal("50.00"))
        txn = WalletTransaction.objects.create(
            wallet=wallet,
            amount=Decimal("50.00"),
            transaction_type="withdrawal",
            balance_after=Decimal("0.00"),
            status="completed",
        )
        result = str(txn)
        assert "50.00" in result
        assert "withdrawal" in result


@pytest.mark.django_db
class TestCartModel:

    def test_cart_create(self, create_user):
        user = create_user(email="cart@example.com")
        cart = Cart.objects.create(user=user)
        assert cart.pk is not None

    def test_cart_str(self, create_user):
        user = create_user(email="cartstr@example.com")
        cart = Cart.objects.create(user=user)
        assert "cartstr@example.com" in str(cart)


@pytest.mark.django_db
class TestCartItemModel:

    def test_cart_item_add(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="cartitem@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)
        cart = Cart.objects.create(user=user)

        item = CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=Decimal("2.00"),
        )
        assert item.pk is not None
        assert item.quantity == Decimal("2.00")
        assert cart.items.count() == 1

    def test_cart_item_str(self, create_user, create_store, seller_user, create_product):
        user = create_user(email="cartitemstr@example.com")
        store = create_store(seller_user)
        product = create_product(store=store)
        cart = Cart.objects.create(user=user)

        item = CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=Decimal("3.00"),
        )
        result = str(item)
        assert "3.00" in result
