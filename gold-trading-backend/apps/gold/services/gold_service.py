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

    @staticmethod
    @transaction.atomic
    def buy_with_cash(user, amount_irr: Decimal = None, grams: Decimal = None):
        price = GoldService.get_current_price()

        if grams is not None:
            grams = Decimal(str(grams))
            GoldCalculationService.validate_quantity(grams)
            total_cost = grams * price.price_per_gram
        elif amount_irr is not None:
            amount_irr = Decimal(str(amount_irr))
            if amount_irr <= 0:
                raise ValidationError("Amount must be positive.")
            grams = (amount_irr / price.price_per_gram).quantize(Decimal("0.001"))
            if grams <= 0:
                raise ValidationError("Amount too small to buy any gold.")
            total_cost = amount_irr

        # Debit cash wallet
        from apps.wallets.models import Wallet
        from apps.wallets.repositories.wallet_repository import WalletRepository
        wallet_repo = WalletRepository()
        cash_wallet = wallet_repo.get_by_user_for_update(user)
        if not cash_wallet:
            raise NotFoundError("Cash wallet not found.")

        if cash_wallet.balance < total_cost:
            from core.exceptions import InsufficientFundsError
            raise InsufficientFundsError(
                f"Insufficient cash balance. Need {total_cost}, have {cash_wallet.balance}"
            )

        cash_wallet.balance -= total_cost
        cash_wallet.save(update_fields=["balance", "updated_at"])

        wallet_repo.create_transaction(
            wallet=cash_wallet,
            amount=total_cost,
            transaction_type="gold_buy",
            balance_after=cash_wallet.balance,
            description=f"Buy {grams}g gold at {price.price_per_gram}/{price.currency}",
            status="completed",
        )

        # Credit gold wallet
        gold_wallet = GoldWalletRepository.get_by_user_for_update(user)
        if not gold_wallet:
            gold_wallet = GoldWalletRepository.create(user=user, balance_grams=Decimal("0.000"))

        new_balance = gold_wallet.balance_grams + grams
        gold_wallet.balance_grams = new_balance
        gold_wallet.save(update_fields=["balance_grams", "updated_at"])

        ref_id = uuid.uuid4()
        GoldWalletTransactionRepository.create(
            wallet=gold_wallet,
            amount_grams=grams,
            transaction_type="buy",
            balance_after=new_balance,
            reference_id=ref_id,
            description=f"Bought {grams}g using cash wallet - {total_cost} IRR at {price.price_per_gram}/g",
        )

        return {
            "grams": str(grams),
            "total_cost": str(total_cost),
            "price_per_gram": str(price.price_per_gram),
            "cash_balance": str(cash_wallet.balance),
            "gold_balance": str(new_balance),
        }

    @staticmethod
    @transaction.atomic
    def sell_for_cash(user, grams: Decimal, keep_minimum_balance: bool = False):
        grams = Decimal(str(grams))
        GoldCalculationService.validate_quantity(grams)

        price = GoldService.get_current_price()

        # Check gold wallet balance
        gold_wallet = GoldWalletRepository.get_by_user_for_update(user)
        if not gold_wallet:
            raise NotFoundError("Gold wallet not found.")

        minimum_balance = Decimal("0.001") if keep_minimum_balance else Decimal("0")
        available_for_sale = gold_wallet.balance_grams - minimum_balance

        if available_for_sale < grams:
            from core.exceptions import InsufficientGoldError
            raise InsufficientGoldError(
                f"Gold wallet has {gold_wallet.balance_grams}g available for sale, "
                f"but {grams}g requested."
            )

        # Debit gold wallet
        new_gold_balance = gold_wallet.balance_grams - grams
        gold_wallet.balance_grams = new_gold_balance
        gold_wallet.save(update_fields=["balance_grams", "updated_at"])

        cash_amount = grams * price.price_per_gram * Decimal("0.97")  # 3% platform fee
        cash_amount = cash_amount.quantize(Decimal("0.01"))

        ref_id = uuid.uuid4()
        GoldWalletTransactionRepository.create(
            wallet=gold_wallet,
            amount_grams=-grams,
            transaction_type="sell",
            balance_after=new_gold_balance,
            reference_id=ref_id,
            description=f"Sold {grams}g for {cash_amount} IRR at {price.price_per_gram}/g (3% fee deducted)",
        )

        # Credit cash wallet
        from apps.wallets.repositories.wallet_repository import WalletRepository
        wallet_repo = WalletRepository()
        cash_wallet = wallet_repo.get_by_user_for_update(user)
        if not cash_wallet:
            raise NotFoundError("Cash wallet not found.")

        new_cash_balance = cash_wallet.balance + cash_amount
        cash_wallet.balance = new_cash_balance
        cash_wallet.save(update_fields=["balance", "updated_at"])

        wallet_repo.create_transaction(
            wallet=cash_wallet,
            amount=cash_amount,
            transaction_type="gold_sell",
            balance_after=new_cash_balance,
            description=f"Sold {grams}g gold - {cash_amount} IRR credited",
            status="completed",
        )

        return {
            "grams": str(grams),
            "cash_amount": str(cash_amount),
            "platform_fee": str(grams * price.price_per_gram * Decimal("0.03")),
            "fee_percentage": "3",
            "price_per_gram": str(price.price_per_gram),
            "cash_balance": str(new_cash_balance),
            "gold_balance": str(new_gold_balance),
        }
