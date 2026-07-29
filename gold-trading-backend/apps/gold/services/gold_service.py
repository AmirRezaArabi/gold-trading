import uuid
from decimal import Decimal, ROUND_HALF_DOWN, ROUND_HALF_UP

from django.db import models, transaction
from django.utils import timezone

from core.exceptions import (
    ApplicationError,
    InsufficientGoldError,
    NotFoundError,
    ValidationError,
)

from apps.gold.domain.services import GoldCalculationService
from apps.gold.models import (
    AdjustmentLog,
    GoldExchange,
    GoldGramOrder,
    GoldInventory,
    GoldPrice,
    GoldTrade,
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
        if price:
            return price
        price = GoldPriceRepository.create(
            price_per_gram=Decimal("6000000.00"),
            currency="IRR",
            source="system_default",
            is_active=True,
        )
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
            buyer_wallet = GoldWalletRepository.create(user=buyer, balance_grams=Decimal("0.000000"))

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
                total_grams=Decimal("0.000000"),
                available_grams=Decimal("0.000000"),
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
            wallet = GoldWalletRepository.create(user=user, balance_grams=Decimal("0.000000"))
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

        # Check if wallet is frozen
        gold_wallet = GoldWalletRepository.get_by_user_for_update(user)
        if gold_wallet and gold_wallet.is_frozen:
            raise ValidationError("Your gold wallet is frozen. Cannot make purchases.")

        preview = GoldCalculationService.calculate_buy_preview(
            amount_irr=amount_irr,
            grams=grams,
            price_per_gram=price.price_per_gram,
        )

        if preview["method"] == "money":
            total_cost = preview["net_amount"]
            final_grams = preview["net_grams"]
            platform_fee = preview["platform_fee"]
        else:
            total_cost = preview["net_amount"]
            final_grams = Decimal(str(grams))
            platform_fee = preview["platform_fee"]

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

        cash_before = cash_wallet.balance
        cash_wallet.balance -= total_cost
        cash_wallet.save(update_fields=["balance", "updated_at"])

        wallet_repo.create_transaction(
            wallet=cash_wallet,
            amount=total_cost,
            transaction_type="gold_buy",
            balance_after=cash_wallet.balance,
            description=f"Buy {final_grams}g gold at {price.price_per_gram}/{price.currency}",
            status="completed",
        )

        # Credit gold wallet
        if not gold_wallet:
            gold_wallet = GoldWalletRepository.create(user=user, balance_grams=Decimal("0.000000"))

        gold_before = gold_wallet.balance_grams
        new_balance = gold_wallet.balance_grams + final_grams
        gold_wallet.balance_grams = new_balance
        gold_wallet.save(update_fields=["balance_grams", "updated_at"])

        ref_id = uuid.uuid4()
        GoldWalletTransactionRepository.create(
            wallet=gold_wallet,
            amount_grams=final_grams,
            transaction_type="buy",
            balance_after=new_balance,
            reference_id=ref_id,
            description=f"Bought {final_grams}g using cash wallet - {total_cost} IRR at {price.price_per_gram}/g",
        )

        # Decrease seller/platform inventory
        inventory = GoldInventoryRepository.get_sellers_with_available_gold().filter(available_grams__gte=final_grams).first()
        if not inventory:
            platform_inv = GoldInventory.objects.filter(is_platform=True, available_grams__gte=final_grams).first()
            if platform_inv:
                GoldInventoryRepository.decrement_available_grams(platform_inv, final_grams)
        else:
            GoldInventoryRepository.decrement_available_grams(inventory, final_grams)

        # Create GoldTrade record
        GoldTrade.objects.create(
            user=user,
            trade_type="buy",
            grams=final_grams,
            price_per_gram=price.price_per_gram,
            total_amount=total_cost,
            platform_fee=platform_fee,
            platform_spread=Decimal("0"),
            tax=Decimal("0"),
            net_amount=total_cost,
            cash_wallet_before=cash_before,
            cash_wallet_after=cash_wallet.balance,
            gold_wallet_before=gold_before,
            gold_wallet_after=new_balance,
            reference_id=ref_id,
            description=f"Bought {final_grams}g gold at {price.price_per_gram}/g",
        )

        return {
            "grams": str(final_grams),
            "total_cost": str(total_cost),
            "price_per_gram": str(price.price_per_gram),
            "platform_fee": str(platform_fee),
            "cash_balance": str(cash_wallet.balance),
            "gold_balance": str(new_balance),
            "reference_id": str(ref_id),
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

        if gold_wallet.is_frozen:
            raise ValidationError("Your gold wallet is frozen. Cannot sell gold.")

        minimum_balance = Decimal("0.000001") if keep_minimum_balance else Decimal("0")
        available_for_sale = gold_wallet.balance_grams - minimum_balance

        if available_for_sale < grams:
            from core.exceptions import InsufficientGoldError
            raise InsufficientGoldError(
                f"Gold wallet has {gold_wallet.balance_grams}g available for sale, "
                f"but {grams}g requested."
            )

        preview = GoldCalculationService.calculate_sell_preview(grams, price.price_per_gram)

        gold_before = gold_wallet.balance_grams
        new_gold_balance = gold_wallet.balance_grams - grams
        gold_wallet.balance_grams = new_gold_balance
        gold_wallet.save(update_fields=["balance_grams", "updated_at"])

        cash_amount = preview["net_amount"]
        platform_fee = preview["platform_fee"]
        platform_spread = preview["platform_spread"]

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

        cash_before = cash_wallet.balance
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

        # Increase seller/platform inventory
        inventory = GoldInventoryRepository.get_sellers_with_available_gold().first()
        if inventory:
            GoldInventoryRepository.increment_available_grams(inventory, grams)
        else:
            platform_inv = GoldInventory.objects.filter(is_platform=True).first()
            if platform_inv:
                GoldInventoryRepository.increment_available_grams(platform_inv, grams)

        # Create GoldTrade record
        GoldTrade.objects.create(
            user=user,
            trade_type="sell",
            grams=grams,
            price_per_gram=price.price_per_gram,
            total_amount=preview["gross_amount"],
            platform_fee=platform_fee,
            platform_spread=platform_spread,
            tax=Decimal("0"),
            net_amount=cash_amount,
            cash_wallet_before=cash_before,
            cash_wallet_after=new_cash_balance,
            gold_wallet_before=gold_before,
            gold_wallet_after=new_gold_balance,
            reference_id=ref_id,
            description=f"Sold {grams}g gold at {price.price_per_gram}/g",
        )

        return {
            "grams": str(grams),
            "cash_amount": str(cash_amount),
            "platform_fee": str(platform_fee),
            "platform_spread": str(platform_spread),
            "fee_percentage": str(preview["fee_percentage"]),
            "price_per_gram": str(price.price_per_gram),
            "cash_balance": str(new_cash_balance),
            "gold_balance": str(new_gold_balance),
            "reference_id": str(ref_id),
        }

    @staticmethod
    @transaction.atomic
    def calculate_buy_preview(user, amount_irr: Decimal = None, grams: Decimal = None):
        price = GoldService.get_current_price()
        return GoldCalculationService.calculate_buy_preview(
            amount_irr=amount_irr,
            grams=grams,
            price_per_gram=price.price_per_gram,
        )

    @staticmethod
    @transaction.atomic
    def calculate_sell_preview(user, grams: Decimal):
        price = GoldService.get_current_price()
        return GoldCalculationService.calculate_sell_preview(
            grams=grams,
            price_per_gram=price.price_per_gram,
        )

    @staticmethod
    def get_exchange_rate():
        price = GoldService.get_current_price()
        spread = Decimal("0")
        spread_percent = Decimal("0")
        return {
            "buy_price": price.price_per_gram,
            "sell_price": price.price_per_gram,
            "currency": price.currency,
            "spread": spread,
            "spread_percent": spread_percent,
            "platform_fee_percent": GoldCalculationService.PLATFORM_FEE_PERCENT,
            "updated_at": price.updated_at,
        }

    @staticmethod
    @transaction.atomic
    def freeze_wallet(user_id, admin_user, reason=""):
        from apps.authentication.models import User
        user = User.objects.get(pk=user_id)
        wallet = GoldWalletRepository.get_by_user_for_update(user)
        if not wallet:
            raise NotFoundError("Gold wallet not found.")
        if wallet.is_frozen:
            raise ValidationError("Wallet is already frozen.")
        wallet.is_frozen = True
        wallet.frozen_at = timezone.now()
        wallet.frozen_by = admin_user
        wallet.save(update_fields=["is_frozen", "frozen_at", "frozen_by"])
        AdjustmentLog.objects.create(
            user=user,
            adjustment_type="freeze_wallet",
            amount=wallet.balance_grams,
            balance_before=wallet.balance_grams,
            balance_after=wallet.balance_grams,
            reason=reason or "Frozen by admin",
            approved_by=admin_user,
            status="completed",
        )
        return wallet

    @staticmethod
    @transaction.atomic
    def unfreeze_wallet(user_id, admin_user, reason=""):
        from apps.authentication.models import User
        user = User.objects.get(pk=user_id)
        wallet = GoldWalletRepository.get_by_user_for_update(user)
        if not wallet:
            raise NotFoundError("Gold wallet not found.")
        if not wallet.is_frozen:
            raise ValidationError("Wallet is not frozen.")
        wallet.is_frozen = False
        wallet.frozen_at = None
        wallet.frozen_by = None
        wallet.save(update_fields=["is_frozen", "frozen_at", "frozen_by"])
        AdjustmentLog.objects.create(
            user=user,
            adjustment_type="unfreeze_wallet",
            amount=wallet.balance_grams,
            balance_before=wallet.balance_grams,
            balance_after=wallet.balance_grams,
            reason=reason or "Unfrozen by admin",
            approved_by=admin_user,
            status="completed",
        )
        return wallet

    @staticmethod
    @transaction.atomic
    def adjust_balance(user_id, amount: Decimal, adjustment_type: str, reason: str, admin_user):
        from apps.authentication.models import User
        user = User.objects.get(pk=user_id)
        amount = Decimal(str(amount))

        if adjustment_type in ("wallet_credit", "wallet_debit"):
            wallet = GoldWalletRepository.get_by_user_for_update(user)
            if not wallet:
                wallet = GoldWalletRepository.create(user=user, balance_grams=Decimal("0.000000"))

            balance_before = wallet.balance_grams

            if adjustment_type == "wallet_credit":
                GoldWalletRepository.update_balance(wallet, amount)
            else:
                if wallet.balance_grams < amount:
                    raise ValidationError("Insufficient gold balance.")
                GoldWalletRepository.update_balance(wallet, -amount)

            wallet.refresh_from_db()

            AdjustmentLog.objects.create(
                user=user,
                adjustment_type=adjustment_type,
                amount=amount,
                balance_before=balance_before,
                balance_after=wallet.balance_grams,
                reason=reason,
                approved_by=admin_user,
                status="completed",
            )

            GoldWalletTransactionRepository.create(
                wallet=wallet,
                amount_grams=amount if adjustment_type == "wallet_credit" else -amount,
                transaction_type="deposit" if adjustment_type == "wallet_credit" else "withdraw",
                balance_after=wallet.balance_grams,
                description=f"Admin adjustment: {reason}",
            )

            return wallet

        elif adjustment_type == "inventory_adjust":
            inventory = GoldInventoryRepository.get_by_seller_for_update(user)
            if not inventory:
                raise NotFoundError("Gold inventory not found for this seller.")

            balance_before = inventory.available_grams
            GoldInventoryRepository.update_available_grams(inventory, amount)
            inventory.refresh_from_db()

            AdjustmentLog.objects.create(
                user=user,
                adjustment_type="inventory_adjust",
                amount=amount,
                balance_before=balance_before,
                balance_after=inventory.available_grams,
                reason=reason,
                approved_by=admin_user,
                status="completed",
            )

            return inventory

        raise ValidationError(f"Unknown adjustment type: {adjustment_type}")

    @staticmethod
    def get_admin_dashboard():
        total_inventory = GoldInventory.objects.aggregate(total=models.Sum("available_grams"))["total"] or Decimal("0")
        total_customers = GoldWallet.objects.count()
        total_gold_held = GoldWallet.objects.aggregate(total=models.Sum("balance_grams"))["total"] or Decimal("0")
        total_sellers = GoldInventory.objects.count()
        frozen_wallets = GoldWallet.objects.filter(is_frozen=True).count()

        return {
            "total_inventory": total_inventory,
            "total_customers": total_customers,
            "total_gold_held": total_gold_held,
            "total_sellers": total_sellers,
            "frozen_wallets": frozen_wallets,
        }

    @staticmethod
    def get_adjustment_logs():
        return AdjustmentLog.objects.select_related("user", "approved_by").all()

    @staticmethod
    def get_all_customer_wallets():
        return GoldWallet.objects.select_related("user").all()

    @staticmethod
    @transaction.atomic
    def get_platform_inventory():
        inventory = GoldInventory.objects.filter(is_platform=True).first()
        if not inventory:
            from apps.authentication.models import User
            admin_user = User.objects.filter(role__in=["admin", "super_admin"]).first()
            if admin_user:
                inventory = GoldInventoryRepository.create(
                    seller=admin_user,
                    total_grams=Decimal("0.000000"),
                    available_grams=Decimal("0.000000"),
                    is_platform=True,
                )
        return inventory
