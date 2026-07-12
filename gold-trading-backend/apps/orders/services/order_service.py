from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from core.exceptions import ApplicationError, NotFoundError, ValidationError

from apps.orders.domain.services import OrderDomainService
from apps.orders.models import Order, OrderItem, Payment
from apps.orders.repositories.order_repository import (
    OrderItemRepository,
    OrderRepository,
    OrderStatusHistoryRepository,
    PaymentRepository,
)


class OrderService:
    def __init__(self):
        self.order_repo = OrderRepository()
        self.item_repo = OrderItemRepository()
        self.history_repo = OrderStatusHistoryRepository()
        self.payment_repo = PaymentRepository()
        self.domain_service = OrderDomainService()

    @transaction.atomic
    def create_order(self, user, data: dict) -> Order:
        items_data = data.get("items", [])
        if not items_data:
            raise ValidationError("Order must contain at least one item.")

        if not data.get("shipping_address"):
            raise ValidationError("Shipping address is required.")
        if not data.get("payment_method"):
            raise ValidationError("Payment method is required.")

        order_items = []
        for item_data in items_data:
            quantity = Decimal(str(item_data["quantity"]))
            price_per_unit = Decimal(str(item_data["price_per_unit"]))
            is_gold_by_gram = item_data.get("is_gold_by_gram", False)
            weight_grams = (
                Decimal(str(item_data["weight_grams"]))
                if item_data.get("weight_grams")
                else None
            )

            if is_gold_by_gram and weight_grams:
                total_price = weight_grams * price_per_unit
            else:
                total_price = quantity * price_per_unit

            order_items.append(
                {
                    "product_id": item_data["product_id"],
                    "seller_id": item_data["seller_id"],
                    "store_name": item_data["store_name"],
                    "product_title": item_data["product_title"],
                    "product_image": item_data.get("product_image"),
                    "quantity": quantity,
                    "weight_grams": weight_grams,
                    "price_per_unit": price_per_unit,
                    "total_price": total_price,
                    "is_gold_by_gram": is_gold_by_gram,
                }
            )

        subtotal = sum(item["total_price"] for item in order_items)
        shipping_cost = Decimal(str(data.get("shipping_cost", 0)))
        discount_amount = Decimal(str(data.get("discount_amount", 0)))
        total_amount = subtotal + shipping_cost - discount_amount
        if total_amount < 0:
            total_amount = Decimal("0")

        order = self.order_repo.create(
            user=user,
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            discount_amount=discount_amount,
            total_amount=total_amount,
            currency=data.get("currency", "USD"),
            payment_method=data["payment_method"],
            shipping_address=data["shipping_address"],
            billing_address=data.get("billing_address", {}),
            notes=data.get("notes"),
            coupon_code=data.get("coupon_code"),
        )

        for item in order_items:
            item["order"] = order
        self.item_repo.bulk_create(order_items)

        self.history_repo.create(
            order=order,
            status="pending",
            note="Order created",
            changed_by=user,
        )

        return self.order_repo.get_by_id(order.id)

    @transaction.atomic
    def cancel_order(self, user, order_id: str, reason: str = None) -> Order:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise NotFoundError("Order not found.")

        if order.user != user and user.role not in ("admin", "super_admin"):
            raise ApplicationError(
                "You do not have permission to cancel this order.",
                code="permission_denied",
                status_code=403,
            )

        if not self.domain_service.can_cancel(order.status):
            raise ValidationError(
                f"Cannot cancel order in '{order.status}' status."
            )

        order = self.order_repo.update(
            order,
            status="cancelled",
            cancelled_at=timezone.now(),
            cancel_reason=reason,
            payment_status="failed" if order.payment_status == "pending" else order.payment_status,
        )

        self.history_repo.create(
            order=order,
            status="cancelled",
            note=reason or "Order cancelled by user",
            changed_by=user,
        )

        return order

    @transaction.atomic
    def update_status(
        self, order_id: str, new_status: str, note: str = None, changed_by=None
    ) -> Order:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise NotFoundError("Order not found.")

        if not self.domain_service.validate_status_transition(
            order.status, new_status
        ):
            valid = self.domain_service.get_valid_next_statuses(order.status)
            raise ValidationError(
                f"Cannot transition from '{order.status}' to '{new_status}'. "
                f"Valid transitions: {', '.join(valid) if valid else 'none'}."
            )

        update_fields = {"status": new_status}

        if new_status == "cancelled":
            update_fields["cancelled_at"] = timezone.now()
        elif new_status == "delivered":
            update_fields["delivered_at"] = timezone.now()

        order = self.order_repo.update(order, **update_fields)

        self.history_repo.create(
            order=order,
            status=new_status,
            note=note,
            changed_by=changed_by,
        )

        return order

    @transaction.atomic
    def process_payment(
        self,
        order_id: str,
        amount: Decimal,
        method: str,
        transaction_id: str = None,
        gateway_response: dict = None,
    ) -> Payment:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise NotFoundError("Order not found.")

        if order.payment_status == "completed":
            raise ValidationError("Payment already completed for this order.")

        payment = self.payment_repo.create(
            order=order,
            amount=amount,
            method=method,
            status="completed",
            transaction_id=transaction_id,
            gateway_response=gateway_response,
        )

        total_paid = sum(
            p.amount for p in self.payment_repo.get_by_order(order) if p.status == "completed"
        )

        if total_paid >= order.total_amount:
            order = self.order_repo.update(order, payment_status="completed")
            if order.status == "pending":
                order = self.order_repo.update(order, status="paid")
                self.history_repo.create(
                    order=order,
                    status="paid",
                    note="Payment completed",
                    changed_by=None,
                )
        else:
            order = self.order_repo.update(order, payment_status="pending")

        return payment

    def get_customer_orders(self, user, **filters) -> dict:
        queryset = self.order_repo.get_customer_orders(user)
        status = filters.get("status")
        if status:
            queryset = queryset.filter(status=status)
        search = filters.get("search")
        if search:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(order_number__icontains=search)
            )
        return queryset

    def get_seller_orders(self, seller, **filters) -> dict:
        queryset = self.order_repo.get_seller_orders(seller)
        status = filters.get("status")
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    def get_order_details(self, order_id: str, user=None) -> Order:
        order = self.order_repo.get_by_id(order_id)
        if not order:
            raise NotFoundError("Order not found.")
        if user and order.user != user and user.role not in ("admin", "super_admin"):
            is_seller = OrderItem.objects.filter(
                order=order, seller=user
            ).exists()
            if not is_seller:
                raise NotFoundError("Order not found.")
        return order

    def get_all_orders(self, **filters) -> dict:
        return self.order_repo.filter_orders(**filters)
