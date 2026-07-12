import uuid
from decimal import Decimal

from django.db import transaction
from django.db.models import F

from core.exceptions import (
    ApplicationError,
    GoldPriceError,
    InsufficientGoldError,
    NotFoundError,
    ValidationError,
)

from apps.gold.domain.services import GoldCalculationService
from apps.gold.models import (
    GoldGramOrder,
    GoldInventory,
    GoldPrice,
    GoldWallet,
    GoldWalletTransaction,
)
from apps.gold.repositories.gold_repository import (
    GoldGramOrderRepository,
    GoldInventoryRepository,
    GoldPriceRepository,
    GoldWalletRepository,
    GoldWalletTransactionRepository,
)


class GoldService:

    @staticmethod
    def get_current_price() -> GoldPrice:
        price = GoldPriceRepository.get_active()
        if not price:
            raise GoldPriceError("No active gold price available.")
        return price

    @staticmethod
    @transaction.atomic
    def update_price(price_per_gram: Decimal, currency: str, source: str, user) -> GoldPrice:
        if price_per_gram <= 0:
            raise ValidationError("Price per gram must be greater than zero.")
        price = GoldPriceRepository.create(
            price_per_gram=price_per_gram,
            currency=currency,
            source=source,
            is_active=True,
            updated_by=user,
        )
        return price

    @staticmethod
    def get_inventory(seller) -> GoldInventory:
        inventory = GoldInventoryRepository.get_by_seller(seller)
        if not inventory:
            raise NotFoundError("Gold inventory not found for this seller.")
        return inventory

    @staticmethod
    @transaction.atomic
    def update_inventory(seller, total_grams: Decimal) -> GoldInventory:
        if total_grams < 0:
            raise ValidationError("Total grams cannot be negative.")
        inventory = GoldInventoryRepository.get_by_seller_for_update(seller)
        if not inventory:
            inventory = GoldInventoryRepository.create(
                seller=seller,
                total_grams=total_grams,
                available_grams=total_grams,
            )
            return inventory
        difference = total_grams - inventory.available_grams
        GoldInventoryRepository.update_available_grams(inventory, difference)
        inventory.refresh_from_db()
        return inventory

    @staticmethod
    @transaction.atomic
    def buy_gold_grams(
        buyer, seller, quantity_grams: Decimal
    ) -> GoldWalletTransaction:
        quantity_grams = Decimal(str(quantity_grams))
        GoldCalculationService.validate_quantity(quantity_grams)

        price = GoldService.get_current_price()
        seller_inventory = GoldInventoryRepository.get_by_seller_for_update(seller)
        if not seller_inventory:
            raise NotFoundError("Seller gold inventory not found.")
        if seller_inventory.available_grams < quantity_grams:
            raise InsufficientGoldError(
                f"Seller has {seller_inventory.available_grams}g available, "
                f"but {quantity_grams}g requested."
            )

        buyer_wallet = GoldWalletRepository.get_by_user_for_update(buyer)
        if not buyer_wallet:
            buyer_wallet = GoldWalletRepository.create(user=buyer, balance_grams=Decimal("0.000"))

        GoldInventoryRepository.decrement_available_grams(seller_inventory, quantity_grams)
        GoldWalletRepository.update_balance(buyer_wallet, quantity_grams)

        buyer_wallet.refresh_from_db()

        reference_id = uuid.uuid4()
        transaction = GoldWalletTransactionRepository.create(
            wallet=buyer_wallet,
            amount_grams=quantity_grams,
            transaction_type="buy",
            balance_after=buyer_wallet.balance_grams,
            reference_id=reference_id,
            description=(
                f"Purchased {quantity_grams}g gold from seller "
                f"{seller.email} at {price.price_per_gram}/{price.currency}"
            ),
        )

        GoldGramOrderRepository.create(
            user=buyer,
            store=seller.stores.first(),
            product=None,
            quantity_grams=quantity_grams,
            price_per_gram=price.price_per_gram,
            total_price=GoldCalculationService.calculate_purchase_price(
                quantity_grams, price.price_per_gram
            ),
            status="completed",
        )

        return transaction

    @staticmethod
    @transaction.atomic
    def sell_gold_grams(
        buyer, seller, quantity_grams: Decimal
    ) -> GoldWalletTransaction:
        quantity_grams = Decimal(str(quantity_grams))
        GoldCalculationService.validate_quantity(quantity_grams)

        price = GoldService.get_current_price()

        buyer_wallet = GoldWalletRepository.get_by_user_for_update(buyer)
        if not buyer_wallet:
            raise NotFoundError("Buyer gold wallet not found.")
        if buyer_wallet.balance_grams < quantity_grams:
            raise InsufficientGoldError(
                f"Buyer wallet has {buyer_wallet.balance_grams}g, "
                f"but {quantity_grams}g requested."
            )

        seller_inventory = GoldInventoryRepository.get_by_seller_for_update(seller)
        if not seller_inventory:
            seller_inventory = GoldInventoryRepository.create(
                seller=seller,
                total_grams=Decimal("0.000"),
                available_grams=Decimal("0.000"),
            )

        GoldWalletRepository.update_balance(buyer_wallet, -quantity_grams)
        GoldInventoryRepository.increment_available_grams(seller_inventory, quantity_grams)

        buyer_wallet.refresh_from_db()

        reference_id = uuid.uuid4()
        transaction = GoldWalletTransactionRepository.create(
            wallet=buyer_wallet,
            amount_grams=-quantity_grams,
            transaction_type="sell",
            balance_after=buyer_wallet.balance_grams,
            reference_id=reference_id,
            description=(
                f"Sold {quantity_grams}g gold to seller "
                f"{seller.email} at {price.price_per_gram}/{price.currency}"
            ),
        )

        return transaction

    @staticmethod
    def get_wallet_balance(user) -> GoldWallet:
        wallet = GoldWalletRepository.get_by_user(user)
        if not wallet:
            wallet = GoldWalletRepository.create(user=user, balance_grams=Decimal("0.000"))
        return wallet

    @staticmethod
    def get_transaction_history(user):
        wallet = GoldWalletRepository.get_by_user(user)
        if not wallet:
            raise NotFoundError("Gold wallet not found.")
        return GoldWalletTransactionRepository.get_by_wallet(wallet)
