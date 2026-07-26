from decimal import Decimal, ROUND_HALF_UP
from typing import Optional
from uuid import UUID

from django.db import transaction as db_transaction

from core.exceptions import (
    ApplicationError,
    InsufficientFundsError,
    NotFoundError,
    ValidationError,
)

from apps.wallets.domain.entities import (
    CartItemSummary,
    CartSummary,
    WalletEntity,
)
from apps.wallets.models import Wallet
from apps.wallets.repositories.wallet_repository import (
    CartItemRepository,
    CartRepository,
    WalletRepository,
)


class WalletService:
    def __init__(self):
        self.wallet_repo = WalletRepository()

    def get_or_create_wallet(self, user) -> Wallet:
        return self.wallet_repo.get_or_create(user)

    def get_balance(self, user) -> dict:
        wallet = self.wallet_repo.get_by_user(user)
        if not wallet:
            wallet = self.get_or_create_wallet(user)
        return {
            "balance": str(wallet.balance),
            "currency": wallet.currency,
            "is_active": wallet.is_active,
        }

    @db_transaction.atomic
    def deposit(
        self,
        user,
        amount: Decimal,
        description: str = "Deposit",
        reference_id: Optional[UUID] = None,
    ) -> Wallet:
        if amount <= 0:
            raise ValidationError("Deposit amount must be positive.")

        wallet = self.wallet_repo.get_or_create(user)
        entity = WalletEntity(
            user_id=str(user.id),
            balance=wallet.balance,
            currency=wallet.currency,
            is_active=wallet.is_active,
            id=str(wallet.id),
        )

        if not entity.is_active:
            raise ApplicationError(
                "Wallet is inactive.",
                code="wallet_inactive",
            )

        new_balance = entity.credit(amount)

        wallet.balance = new_balance
        wallet.save(update_fields=["balance", "updated_at"])

        self.wallet_repo.create_transaction(
            wallet=wallet,
            amount=amount,
            transaction_type="deposit",
            balance_after=new_balance,
            reference_id=reference_id,
            description=description,
            status="completed",
        )

        return wallet

    @db_transaction.atomic
    def withdraw(
        self,
        user,
        amount: Decimal,
        description: str = "Withdrawal",
        reference_id: Optional[UUID] = None,
    ) -> Wallet:
        if amount <= 0:
            raise ValidationError("Withdrawal amount must be positive.")

        wallet = self.wallet_repo.get_or_create(user)
        entity = WalletEntity(
            user_id=str(user.id),
            balance=wallet.balance,
            currency=wallet.currency,
            is_active=wallet.is_active,
            id=str(wallet.id),
        )

        if not entity.is_active:
            raise ApplicationError(
                "Wallet is inactive.",
                code="wallet_inactive",
            )

        if not entity.can_debit(amount):
            raise InsufficientFundsError(
                f"Insufficient funds. Available: {wallet.balance} {wallet.currency}"
            )

        new_balance = entity.debit(amount)

        wallet.balance = new_balance
        wallet.save(update_fields=["balance", "updated_at"])

        self.wallet_repo.create_transaction(
            wallet=wallet,
            amount=amount,
            transaction_type="withdrawal",
            balance_after=new_balance,
            reference_id=reference_id,
            description=description,
            status="completed",
        )

        return wallet

    @db_transaction.atomic
    def transfer(
        self,
        sender_user,
        receiver_user,
        amount: Decimal,
        description: str = "Transfer",
    ) -> dict:
        if amount <= 0:
            raise ValidationError("Transfer amount must be positive.")
        if sender_user.id == receiver_user.id:
            raise ValidationError("Cannot transfer to yourself.")

        sender_wallet = self.wallet_repo.get_or_create(sender_user)
        receiver_wallet = self.wallet_repo.get_or_create(receiver_user)

        sender_entity = WalletEntity(
            user_id=str(sender_user.id),
            balance=sender_wallet.balance,
            currency=sender_wallet.currency,
            is_active=sender_wallet.is_active,
            id=str(sender_wallet.id),
        )

        if not sender_entity.is_active:
            raise ApplicationError(
                "Sender wallet is inactive.",
                code="wallet_inactive",
            )

        if not receiver_wallet.is_active:
            raise ApplicationError(
                "Receiver wallet is inactive.",
                code="wallet_inactive",
            )

        if not sender_entity.can_debit(amount):
            raise InsufficientFundsError(
                f"Insufficient funds. Available: {sender_wallet.balance} {sender_wallet.currency}"
            )

        sender_new_balance = sender_entity.debit(amount)
        receiver_new_balance = receiver_wallet.balance + amount

        sender_wallet.balance = sender_new_balance
        sender_wallet.save(update_fields=["balance", "updated_at"])

        receiver_wallet.balance = receiver_new_balance
        receiver_wallet.save(update_fields=["balance", "updated_at"])

        self.wallet_repo.create_transaction(
            wallet=sender_wallet,
            amount=amount,
            transaction_type="transfer",
            balance_after=sender_new_balance,
            description=f"{description} - Sent to {receiver_user.email}",
            status="completed",
        )

        self.wallet_repo.create_transaction(
            wallet=receiver_wallet,
            amount=amount,
            transaction_type="transfer",
            balance_after=receiver_new_balance,
            description=f"{description} - Received from {sender_user.email}",
            status="completed",
        )

        return {
            "sender_balance": str(sender_new_balance),
            "receiver_balance": str(receiver_new_balance),
            "currency": sender_wallet.currency,
        }

    def get_transactions(self, user, transaction_type=None):
        wallet = self.wallet_repo.get_by_user_no_lock(user)
        if not wallet:
            return []
        if transaction_type:
            return self.wallet_repo.get_transactions_by_type(wallet, transaction_type)
        return self.wallet_repo.get_transactions(wallet)

    @db_transaction.atomic
    def create_withdrawal_request(
        self,
        user,
        amount: Decimal,
        bank_account_id: str,
        description: str = "",
    ):
        if amount <= 0:
            raise ValidationError("Withdrawal amount must be positive.")

        wallet = self.wallet_repo.get_or_create(user)
        entity = WalletEntity(
            user_id=str(user.id),
            balance=wallet.balance,
            currency=wallet.currency,
            is_active=wallet.is_active,
            id=str(wallet.id),
        )

        if not entity.is_active:
            raise ApplicationError("Wallet is inactive.", code="wallet_inactive")

        if not entity.can_debit(amount):
            raise InsufficientFundsError(
                f"Insufficient funds. Available: {wallet.balance} {wallet.currency}"
            )

        # Hold the amount by debiting immediately; refund if cancelled/rejected
        new_balance = entity.debit(amount)

        wallet.balance = new_balance
        wallet.save(update_fields=["balance", "updated_at"])

        self.wallet_repo.create_transaction(
            wallet=wallet,
            amount=amount,
            transaction_type="withdrawal",
            balance_after=new_balance,
            description=f"Withdrawal request - {description}",
            status="pending",
        )

        from apps.wallets.models import WithdrawalRequest
        withdrawal = WithdrawalRequest.objects.create(
            user=user,
            amount=amount,
            bank_account_id=bank_account_id,
            description=description,
            status="pending",
        )

        return withdrawal

    def refund_withdrawal_hold(self, withdrawal):
        user = withdrawal.user
        amount = withdrawal.amount

        wallet = self.wallet_repo.get_or_create(user)
        new_balance = wallet.balance + amount
        wallet.balance = new_balance
        wallet.save(update_fields=["balance", "updated_at"])

        self.wallet_repo.create_transaction(
            wallet=wallet,
            amount=amount,
            transaction_type="refund",
            balance_after=new_balance,
            description=f"Refund for cancelled withdrawal #{withdrawal.id}",
            status="completed",
        )


class CartService:
    def __init__(self):
        self.cart_repo = CartRepository()
        self.cart_item_repo = CartItemRepository()
        self._gold_price_cache = None

    def _get_current_gold_price(self) -> Decimal:
        if self._gold_price_cache is not None:
            return self._gold_price_cache
        from apps.gold.models import GoldPrice
        gold_price = GoldPrice.get_current_price()
        if not gold_price:
            raise ApplicationError(
                "Gold price is currently unavailable.",
                code="gold_price_unavailable",
                status_code=503,
            )
        self._gold_price_cache = gold_price.price_per_gram
        return self._gold_price_cache

    def _calculate_item_price(self, product, weight_grams=None, custom_price=None) -> Decimal:
        if custom_price is not None:
            return custom_price

        from apps.products.domain.services import DynamicPricingService
        pricing_service = DynamicPricingService()

        if product.product_type == "gold_by_gram":
            if weight_grams is None or weight_grams <= 0:
                raise ValidationError(
                    "Weight in grams is required for gold_by_gram products."
                )
            gold_price_per_gram = self._get_current_gold_price()
            return pricing_service.calculate_price(
                weight_grams=weight_grams,
                gold_price_per_gram=gold_price_per_gram,
                making_fee=product.making_fee,
                profit_percentage=product.profit_percentage,
                vat_percentage=product.vat_percentage,
            )

        gold_price_per_gram = self._get_current_gold_price()
        return pricing_service.calculate_price(
            weight_grams=product.weight,
            gold_price_per_gram=gold_price_per_gram,
            making_fee=product.making_fee,
            profit_percentage=product.profit_percentage,
            vat_percentage=product.vat_percentage,
        )

    def get_cart(self, user) -> dict:
        cart = self.cart_repo.get_or_create(user)
        items = self.cart_item_repo.get_by_cart(cart)
        item_summaries = []
        for item in items:
            unit_price = self._calculate_item_price(
                item.product, item.weight_grams, item.custom_price
            )
            is_gold_by_gram = item.product.product_type == "gold_by_gram"
            if is_gold_by_gram and item.weight_grams:
                line_total = (item.weight_grams * unit_price).quantize(
                    Decimal("0.01"), rounding=ROUND_HALF_UP
                )
            else:
                line_total = (item.quantity * unit_price).quantize(
                    Decimal("0.01"), rounding=ROUND_HALF_UP
                )
            item_summaries.append(
                CartItemSummary(
                    cart_item_id=str(item.id),
                    product_id=str(item.product.id),
                    product_title=item.product.title,
                    quantity=item.quantity,
                    weight_grams=item.weight_grams,
                    unit_price=unit_price,
                    line_total=line_total,
                    is_gold_by_gram=is_gold_by_gram,
                )
            )

        subtotal = sum(s.line_total for s in item_summaries)
        return {
            "cart_id": str(cart.id),
            "items": [
                {
                    "id": s.cart_item_id,
                    "product_id": s.product_id,
                    "product_title": s.product_title,
                    "quantity": str(s.quantity),
                    "weight_grams": str(s.weight_grams) if s.weight_grams else None,
                    "unit_price": str(s.unit_price),
                    "line_total": str(s.line_total),
                    "is_gold_by_gram": s.is_gold_by_gram,
                }
                for s in item_summaries
            ],
            "item_count": len(item_summaries),
            "subtotal": str(subtotal),
            "currency": "USD",
        }

    def add_item(self, user, product, quantity: Decimal, weight_grams=None, custom_price=None) -> dict:
        if quantity <= 0:
            raise ValidationError("Quantity must be positive.")

        if product.product_type == "gold_by_gram":
            if weight_grams is None or weight_grams <= 0:
                raise ValidationError(
                    "Weight in grams is required for gold_by_gram products."
                )

        cart = self.cart_repo.get_or_create(user)
        existing_item = self.cart_item_repo.get_by_cart_and_product(cart, product)

        if existing_item:
            new_quantity = existing_item.quantity + quantity
            update_kwargs = {"quantity": new_quantity}
            if weight_grams is not None:
                existing_total_weight = existing_item.weight_grams or Decimal("0")
                update_kwargs["weight_grams"] = existing_total_weight + weight_grams
            if custom_price is not None:
                update_kwargs["custom_price"] = custom_price
            existing_item = self.cart_item_repo.update(existing_item, **update_kwargs)
            cart_item = existing_item
        else:
            cart_item = self.cart_item_repo.create(
                cart=cart,
                product=product,
                quantity=quantity,
                weight_grams=weight_grams,
                custom_price=custom_price,
            )

        unit_price = self._calculate_item_price(product, weight_grams, custom_price)
        is_gold_by_gram = product.product_type == "gold_by_gram"
        if is_gold_by_gram and weight_grams:
            line_total = (weight_grams * unit_price).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
        else:
            line_total = (quantity * unit_price).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )

        return {
            "id": str(cart_item.id),
            "product_id": str(product.id),
            "product_title": product.title,
            "quantity": str(cart_item.quantity),
            "weight_grams": str(cart_item.weight_grams) if cart_item.weight_grams else None,
            "unit_price": str(unit_price),
            "line_total": str(line_total),
            "is_gold_by_gram": is_gold_by_gram,
        }

    def update_item(self, user, item_id: str, quantity=None, weight_grams=None, custom_price=None) -> dict:
        cart = self.cart_repo.get_or_create(user)
        cart_item = self.cart_item_repo.get_by_id(item_id)

        if not cart_item or str(cart_item.cart_id) != str(cart.id):
            raise NotFoundError("Cart item not found.")

        update_kwargs = {}
        if quantity is not None:
            if quantity <= 0:
                raise ValidationError("Quantity must be positive.")
            update_kwargs["quantity"] = quantity

        if weight_grams is not None:
            if cart_item.product.product_type == "gold_by_gram" and weight_grams <= 0:
                raise ValidationError("Weight must be positive for gold_by_gram products.")
            update_kwargs["weight_grams"] = weight_grams

        if custom_price is not None:
            update_kwargs["custom_price"] = custom_price

        if not update_kwargs:
            raise ValidationError("No fields to update.")

        cart_item = self.cart_item_repo.update(cart_item, **update_kwargs)

        effective_weight = cart_item.weight_grams
        effective_custom = cart_item.custom_price
        unit_price = self._calculate_item_price(
            cart_item.product, effective_weight, effective_custom
        )
        is_gold_by_gram = cart_item.product.product_type == "gold_by_gram"
        if is_gold_by_gram and cart_item.weight_grams:
            line_total = (cart_item.weight_grams * unit_price).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
        else:
            line_total = (cart_item.quantity * unit_price).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )

        return {
            "id": str(cart_item.id),
            "product_id": str(cart_item.product.id),
            "product_title": cart_item.product.title,
            "quantity": str(cart_item.quantity),
            "weight_grams": str(cart_item.weight_grams) if cart_item.weight_grams else None,
            "unit_price": str(unit_price),
            "line_total": str(line_total),
            "is_gold_by_gram": is_gold_by_gram,
        }

    def remove_item(self, user, item_id: str) -> None:
        cart = self.cart_repo.get_or_create(user)
        cart_item = self.cart_item_repo.get_by_id(item_id)

        if not cart_item or str(cart_item.cart_id) != str(cart.id):
            raise NotFoundError("Cart item not found.")

        self.cart_item_repo.delete(cart_item)

    def clear_cart(self, user) -> None:
        cart = self.cart_repo.get_or_create(user)
        self.cart_item_repo.clear_cart(cart)

    def get_cart_summary(self, user) -> CartSummary:
        cart = self.cart_repo.get_or_create(user)
        items = self.cart_item_repo.get_by_cart(cart)

        summaries = []
        for item in items:
            unit_price = self._calculate_item_price(
                item.product, item.weight_grams, item.custom_price
            )
            is_gold_by_gram = item.product.product_type == "gold_by_gram"
            if is_gold_by_gram and item.weight_grams:
                line_total = (item.weight_grams * unit_price).quantize(
                    Decimal("0.01"), rounding=ROUND_HALF_UP
                )
            else:
                line_total = (item.quantity * unit_price).quantize(
                    Decimal("0.01"), rounding=ROUND_HALF_UP
                )
            summaries.append(
                CartItemSummary(
                    cart_item_id=str(item.id),
                    product_id=str(item.product.id),
                    product_title=item.product.title,
                    quantity=item.quantity,
                    weight_grams=item.weight_grams,
                    unit_price=unit_price,
                    line_total=line_total,
                    is_gold_by_gram=is_gold_by_gram,
                )
            )

        subtotal = sum(s.line_total for s in summaries)
        return CartSummary(
            items=summaries,
            subtotal=subtotal,
            total=subtotal,
            item_count=len(summaries),
        )
