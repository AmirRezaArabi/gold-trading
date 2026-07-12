import pytest
from decimal import Decimal

from apps.gold.models import GoldPrice, GoldWallet, GoldWalletTransaction, GoldInventory


@pytest.mark.django_db
class TestGoldPriceModel:

    def test_gold_price_create(self):
        price = GoldPrice.objects.create(
            price_per_gram=Decimal("65.50"),
            currency="USD",
            source="admin",
            is_active=True,
        )
        assert price.pk is not None
        assert price.price_per_gram == Decimal("65.50")
        assert price.is_active is True

    def test_gold_price_get_current(self):
        GoldPrice.objects.create(
            price_per_gram=Decimal("60.00"),
            currency="USD",
            is_active=False,
        )
        active = GoldPrice.objects.create(
            price_per_gram=Decimal("70.00"),
            currency="USD",
            is_active=True,
        )
        current = GoldPrice.get_current_price()
        assert current is not None
        assert current.pk == active.pk

    def test_gold_price_deactivate_previous(self):
        old = GoldPrice.objects.create(
            price_per_gram=Decimal("60.00"),
            is_active=True,
        )
        new = GoldPrice.objects.create(
            price_per_gram=Decimal("70.00"),
            is_active=True,
        )
        old.refresh_from_db()
        assert old.is_active is False
        assert new.is_active is True

    def test_gold_price_str(self):
        price = GoldPrice.objects.create(
            price_per_gram=Decimal("60.00"),
            is_active=True,
        )
        result = str(price)
        assert "60.00" in result
        assert "active" in result

    def test_gold_price_no_current(self):
        GoldPrice.objects.create(
            price_per_gram=Decimal("60.00"),
            is_active=False,
        )
        current = GoldPrice.get_current_price()
        assert current is None


@pytest.mark.django_db
class TestGoldWalletModel:

    def test_gold_wallet_create(self, create_user):
        user = create_user(email="goldwallet@example.com")
        wallet = GoldWallet.objects.create(
            user=user,
            balance_grams=Decimal("10.000"),
        )
        assert wallet.pk is not None
        assert wallet.balance_grams == Decimal("10.000")

    def test_gold_wallet_str(self, create_user):
        user = create_user(email="gwstr@example.com")
        wallet = GoldWallet.objects.create(
            user=user,
            balance_grams=Decimal("5.500"),
        )
        result = str(wallet)
        assert "5.500" in result

    def test_gold_wallet_default_balance(self, create_user):
        user = create_user(email="gwdefault@example.com")
        wallet = GoldWallet.objects.create(user=user)
        assert wallet.balance_grams == Decimal("0.000")


@pytest.mark.django_db
class TestGoldInventoryModel:

    def test_gold_inventory(self, create_user):
        seller = create_user(email="inventory@example.com", role="seller")
        inventory = GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("100.000"),
            available_grams=Decimal("80.000"),
            reserved_grams=Decimal("20.000"),
        )
        assert inventory.pk is not None
        assert inventory.available_grams == Decimal("80.000")

    def test_gold_inventory_str(self, create_user):
        seller = create_user(email="invstr@example.com", role="seller")
        inventory = GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("50.000"),
            available_grams=Decimal("30.000"),
        )
        result = str(inventory)
        assert "30.000" in result
