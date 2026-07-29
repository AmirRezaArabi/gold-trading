from decimal import Decimal

from django.db.models import F, QuerySet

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


class GoldPriceRepository:

    @staticmethod
    def get_active() -> GoldPrice | None:
        return GoldPrice.objects.filter(is_active=True).first()

    @staticmethod
    def get_active_for_update() -> GoldPrice | None:
        return GoldPrice.objects.select_for_update().filter(is_active=True).first()

    @staticmethod
    def get_by_id(price_id) -> GoldPrice:
        return GoldPrice.objects.get(pk=price_id)

    @staticmethod
    def get_all() -> QuerySet:
        return GoldPrice.objects.all()

    @staticmethod
    def filter_by_source(source: str) -> QuerySet:
        return GoldPrice.objects.filter(source=source)

    @staticmethod
    def create(**data) -> GoldPrice:
        return GoldPrice.objects.create(**data)

    @staticmethod
    def deactivate_all():
        GoldPrice.objects.filter(is_active=True).update(is_active=False)

    @staticmethod
    def count() -> int:
        return GoldPrice.objects.count()


class GoldInventoryRepository:

    @staticmethod
    def get_by_seller(seller) -> GoldInventory | None:
        return GoldInventory.objects.filter(seller=seller).first()

    @staticmethod
    def get_by_seller_for_update(seller) -> GoldInventory | None:
        return GoldInventory.objects.select_for_update().filter(seller=seller).first()

    @staticmethod
    def get_by_id(inventory_id) -> GoldInventory:
        return GoldInventory.objects.get(pk=inventory_id)

    @staticmethod
    def get_all() -> QuerySet:
        return GoldInventory.objects.select_related("seller").all()

    @staticmethod
    def get_sellers_with_available_gold() -> QuerySet:
        return GoldInventory.objects.filter(
            available_grams__gt=Decimal("0.000000")
        ).select_related("seller")

    @staticmethod
    def create(**data) -> GoldInventory:
        return GoldInventory.objects.create(**data)

    @staticmethod
    def update_available_grams(inventory, amount: Decimal):
        GoldInventory.objects.filter(pk=inventory.pk).update(
            available_grams=F("available_grams") + amount,
            total_grams=F("total_grams") + amount,
        )

    @staticmethod
    def decrement_available_grams(inventory, amount: Decimal):
        GoldInventory.objects.filter(
            pk=inventory.pk, available_grams__gte=amount
        ).update(
            available_grams=F("available_grams") - amount,
        )

    @staticmethod
    def increment_available_grams(inventory, amount: Decimal):
        GoldInventory.objects.filter(pk=inventory.pk).update(
            available_grams=F("available_grams") + amount,
            total_grams=F("total_grams") + amount,
        )

    @staticmethod
    def count() -> int:
        return GoldInventory.objects.count()


class GoldWalletRepository:

    @staticmethod
    def get_by_user(user) -> GoldWallet | None:
        return GoldWallet.objects.filter(user=user).first()

    @staticmethod
    def get_by_user_for_update(user) -> GoldWallet | None:
        return GoldWallet.objects.select_for_update().filter(user=user).first()

    @staticmethod
    def get_by_id(wallet_id) -> GoldWallet:
        return GoldWallet.objects.get(pk=wallet_id)

    @staticmethod
    def get_all() -> QuerySet:
        return GoldWallet.objects.select_related("user").all()

    @staticmethod
    def create(**data) -> GoldWallet:
        return GoldWallet.objects.create(**data)

    @staticmethod
    def update_balance(wallet, amount: Decimal):
        GoldWallet.objects.filter(pk=wallet.pk).update(
            balance_grams=F("balance_grams") + amount
        )

    @staticmethod
    def count() -> int:
        return GoldWallet.objects.count()


class GoldWalletTransactionRepository:

    @staticmethod
    def get_by_wallet(wallet) -> QuerySet:
        return GoldWalletTransaction.objects.filter(wallet=wallet)

    @staticmethod
    def get_by_id(transaction_id) -> GoldWalletTransaction:
        return GoldWalletTransaction.objects.get(pk=transaction_id)

    @staticmethod
    def get_all() -> QuerySet:
        return GoldWalletTransaction.objects.select_related("wallet__user").all()

    @staticmethod
    def filter_by_type(wallet, transaction_type: str) -> QuerySet:
        return GoldWalletTransaction.objects.filter(
            wallet=wallet, transaction_type=transaction_type
        )

    @staticmethod
    def create(**data) -> GoldWalletTransaction:
        return GoldWalletTransaction.objects.create(**data)

    @staticmethod
    def count() -> int:
        return GoldWalletTransaction.objects.count()


class GoldGramOrderRepository:

    @staticmethod
    def get_by_user(user) -> QuerySet:
        return GoldGramOrder.objects.filter(user=user)

    @staticmethod
    def get_by_id(order_id) -> GoldGramOrder:
        return GoldGramOrder.objects.get(pk=order_id)

    @staticmethod
    def get_by_store(store) -> QuerySet:
        return GoldGramOrder.objects.filter(store=store)

    @staticmethod
    def get_all() -> QuerySet:
        return GoldGramOrder.objects.select_related(
            "user", "store", "product"
        ).all()

    @staticmethod
    def create(**data) -> GoldGramOrder:
        return GoldGramOrder.objects.create(**data)

    @staticmethod
    def update_status(order, status: str):
        GoldGramOrder.objects.filter(pk=order.pk).update(status=status)

    @staticmethod
    def count() -> int:
        return GoldGramOrder.objects.count()
