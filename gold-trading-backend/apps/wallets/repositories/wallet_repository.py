from typing import List, Optional

from django.db.models import QuerySet

from apps.wallets.models import Cart, CartItem, Wallet, WalletTransaction


class WalletRepository:

    @staticmethod
    def get_by_user(user) -> Optional[Wallet]:
        try:
            return Wallet.objects.select_for_update().get(user=user)
        except Wallet.DoesNotExist:
            return None

    @staticmethod
    def get_by_user_no_lock(user) -> Optional[Wallet]:
        try:
            return Wallet.objects.get(user=user)
        except Wallet.DoesNotExist:
            return None

    @staticmethod
    def get_or_create(user) -> Wallet:
        wallet, _ = Wallet.objects.select_for_update().get_or_create(user=user)
        return wallet

    @staticmethod
    def create(user, currency: str = "USD") -> Wallet:
        return Wallet.objects.create(user=user, currency=currency)

    @staticmethod
    def update(wallet: Wallet, **kwargs) -> Wallet:
        for key, value in kwargs.items():
            setattr(wallet, key, value)
        wallet.save()
        return wallet

    @staticmethod
    def get_transactions(wallet) -> QuerySet:
        return WalletTransaction.objects.filter(wallet=wallet).order_by("-created_at")

    @staticmethod
    def get_transactions_by_type(wallet, transaction_type: str) -> QuerySet:
        return WalletTransaction.objects.filter(
            wallet=wallet,
            transaction_type=transaction_type,
        ).order_by("-created_at")

    @staticmethod
    def get_transaction_by_id(transaction_id: str) -> Optional[WalletTransaction]:
        try:
            return WalletTransaction.objects.select_related("wallet").get(id=transaction_id)
        except WalletTransaction.DoesNotExist:
            return None

    @staticmethod
    def create_transaction(**kwargs) -> WalletTransaction:
        return WalletTransaction.objects.create(**kwargs)

    @staticmethod
    def update_transaction(transaction: WalletTransaction, **kwargs) -> WalletTransaction:
        for key, value in kwargs.items():
            setattr(transaction, key, value)
        transaction.save()
        return transaction

    @staticmethod
    def get_last_transaction(wallet) -> Optional[WalletTransaction]:
        return WalletTransaction.objects.filter(wallet=wallet).order_by("-created_at").first()


class CartRepository:

    @staticmethod
    def get_or_create(user) -> Cart:
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    @staticmethod
    def get_by_user(user) -> Optional[Cart]:
        try:
            return Cart.objects.get(user=user)
        except Cart.DoesNotExist:
            return None

    @staticmethod
    def get_by_user_with_items(user) -> Optional[Cart]:
        try:
            return Cart.objects.prefetch_related(
                "items",
                "items__product",
                "items__product__store",
                "items__product__images",
            ).get(user=user)
        except Cart.DoesNotExist:
            return None

    @staticmethod
    def delete(cart: Cart) -> None:
        cart.delete()


class CartItemRepository:

    @staticmethod
    def get_by_cart(cart) -> QuerySet:
        return CartItem.objects.filter(cart=cart).select_related(
            "product",
            "product__store",
        ).prefetch_related("product__images")

    @staticmethod
    def get_by_cart_and_product(cart, product) -> Optional[CartItem]:
        try:
            return CartItem.objects.get(cart=cart, product=product)
        except CartItem.DoesNotExist:
            return None

    @staticmethod
    def get_by_id(item_id: str) -> Optional[CartItem]:
        try:
            return CartItem.objects.select_related(
                "cart",
                "cart__user",
                "product",
                "product__store",
            ).get(id=item_id)
        except CartItem.DoesNotExist:
            return None

    @staticmethod
    def create(cart, product, quantity, weight_grams=None, custom_price=None) -> CartItem:
        return CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=quantity,
            weight_grams=weight_grams,
            custom_price=custom_price,
        )

    @staticmethod
    def update(item: CartItem, **kwargs) -> CartItem:
        for key, value in kwargs.items():
            setattr(item, key, value)
        item.save()
        return item

    @staticmethod
    def delete(item: CartItem) -> None:
        item.delete()

    @staticmethod
    def clear_cart(cart) -> None:
        CartItem.objects.filter(cart=cart).delete()

    @staticmethod
    def count_items(cart) -> int:
        return CartItem.objects.filter(cart=cart).count()
