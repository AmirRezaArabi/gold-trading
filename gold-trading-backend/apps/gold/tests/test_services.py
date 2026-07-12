import pytest
from decimal import Decimal

from apps.gold.services.gold_service import GoldService
from apps.gold.models import GoldPrice, GoldWallet, GoldInventory
from core.exceptions import InsufficientGoldError, NotFoundError, GoldPriceError


@pytest.mark.django_db
class TestGoldService:

    def test_get_current_price(self, gold_price):
        price = GoldService.get_current_price()
        assert price.price_per_gram == Decimal("60.00")
        assert price.is_active is True

    def test_get_current_price_none(self):
        GoldPrice.objects.filter(is_active=True).update(is_active=False)
        with pytest.raises(GoldPriceError):
            GoldService.get_current_price()

    def test_update_price(self, create_user):
        admin = create_user(email="goldadmin@example.com", role="admin")
        price = GoldService.update_price(
            price_per_gram=Decimal("75.00"),
            currency="USD",
            source="admin",
            user=admin,
        )
        assert price.price_per_gram == Decimal("75.00")
        assert price.is_active is True

    def test_update_price_negative(self, create_user):
        admin = create_user(email="goldadmin2@example.com", role="admin")
        from core.exceptions import ValidationError
        with pytest.raises(ValidationError):
            GoldService.update_price(
                price_per_gram=Decimal("-10.00"),
                currency="USD",
                source="admin",
                user=admin,
            )

    def test_buy_gold_grams(self, create_user, gold_price, create_store):
        seller = create_user(email="goldseller@example.com", role="seller")
        buyer = create_user(email="goldbuyer@example.com", role="customer")
        store = create_store(seller)

        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("100.000"),
            available_grams=Decimal("100.000"),
        )
        GoldWallet.objects.create(user=buyer, balance_grams=Decimal("0.000"))

        txn = GoldService.buy_gold_grams(
            buyer=buyer,
            seller=seller,
            quantity_grams=Decimal("10.000"),
        )
        assert txn is not None
        assert txn.transaction_type == "buy"

        buyer_wallet = GoldWallet.objects.get(user=buyer)
        assert buyer_wallet.balance_grams == Decimal("10.000")

        seller_inv = GoldInventory.objects.get(seller=seller)
        assert seller_inv.available_grams == Decimal("90.000")

    def test_buy_gold_insufficient_inventory(self, create_user, gold_price, create_store):
        seller = create_user(email="seller2@example.com", role="seller")
        buyer = create_user(email="buyer2@example.com", role="customer")
        create_store(seller)

        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("5.000"),
            available_grams=Decimal("5.000"),
        )
        GoldWallet.objects.create(user=buyer, balance_grams=Decimal("0.000"))

        with pytest.raises(InsufficientGoldError):
            GoldService.buy_gold_grams(
                buyer=buyer,
                seller=seller,
                quantity_grams=Decimal("10.000"),
            )

    def test_sell_gold_grams(self, create_user, gold_price, create_store):
        seller = create_user(email="sell seller@example.com", role="seller")
        buyer = create_user(email="sell buyer@example.com", role="customer")
        create_store(seller)

        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("50.000"),
            available_grams=Decimal("50.000"),
        )
        GoldWallet.objects.create(user=buyer, balance_grams=Decimal("20.000"))

        txn = GoldService.sell_gold_grams(
            buyer=buyer,
            seller=seller,
            quantity_grams=Decimal("5.000"),
        )
        assert txn is not None
        assert txn.transaction_type == "sell"

        buyer_wallet = GoldWallet.objects.get(user=buyer)
        assert buyer_wallet.balance_grams == Decimal("15.000")

    def test_sell_gold_insufficient_wallet(self, create_user, gold_price, create_store):
        seller = create_user(email="sseller3@example.com", role="seller")
        buyer = create_user(email="sbuyer3@example.com", role="customer")
        create_store(seller)

        GoldInventory.objects.create(
            seller=seller,
            total_grams=Decimal("50.000"),
            available_grams=Decimal("50.000"),
        )
        GoldWallet.objects.create(user=buyer, balance_grams=Decimal("2.000"))

        with pytest.raises(InsufficientGoldError):
            GoldService.sell_gold_grams(
                buyer=buyer,
                seller=seller,
                quantity_grams=Decimal("10.000"),
            )

    def test_get_wallet_balance(self, create_user):
        user = create_user(email="wbalance@example.com")
        wallet = GoldService.get_wallet_balance(user)
        assert wallet.balance_grams == Decimal("0.000")

    def test_get_wallet_balance_existing(self, create_user):
        user = create_user(email="wbalance2@example.com")
        GoldWallet.objects.create(user=user, balance_grams=Decimal("25.000"))
        wallet = GoldService.get_wallet_balance(user)
        assert wallet.balance_grams == Decimal("25.000")
