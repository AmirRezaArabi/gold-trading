from typing import List, Optional

from django.db.models import Prefetch, Q, QuerySet

from apps.orders.models import Order, OrderItem, OrderStatusHistory, Payment


class OrderRepository:

    @staticmethod
    def get_by_id(order_id: str) -> Optional[Order]:
        try:
            return Order.objects.select_related("user").prefetch_related(
                "items",
                "status_history",
                "payments",
            ).get(id=order_id)
        except Order.DoesNotExist:
            return None

    @staticmethod
    def get_by_order_number(order_number: str) -> Optional[Order]:
        try:
            return Order.objects.select_related("user").prefetch_related(
                "items",
                "status_history",
                "payments",
            ).get(order_number=order_number)
        except Order.DoesNotExist:
            return None

    @staticmethod
    def get_customer_orders(user) -> QuerySet:
        return Order.objects.filter(user=user).select_related("user").prefetch_related(
            Prefetch(
                "items",
                queryset=OrderItem.objects.select_related("seller", "product"),
            ),
        )

    @staticmethod
    def get_seller_orders(seller) -> QuerySet:
        return Order.objects.filter(
            items__seller=seller
        ).distinct().select_related("user").prefetch_related(
            Prefetch(
                "items",
                queryset=OrderItem.objects.filter(seller=seller).select_related("seller"),
            ),
        )

    @staticmethod
    def get_all_orders() -> QuerySet:
        return Order.objects.select_related("user").prefetch_related(
            "items",
            "payments",
        )

    @staticmethod
    def filter_orders(**kwargs) -> QuerySet:
        queryset = Order.objects.select_related("user").prefetch_related("items")
        if kwargs.get("status"):
            queryset = queryset.filter(status=kwargs["status"])
        if kwargs.get("payment_status"):
            queryset = queryset.filter(payment_status=kwargs["payment_status"])
        if kwargs.get("user"):
            queryset = queryset.filter(user=kwargs["user"])
        if kwargs.get("search"):
            query = kwargs["search"]
            queryset = queryset.filter(
                Q(order_number__icontains=query)
                | Q(user__email__icontains=query)
                | Q(user__first_name__icontains=query)
                | Q(user__last_name__icontains=query)
            )
        return queryset

    @staticmethod
    def create(**kwargs) -> Order:
        return Order.objects.create(**kwargs)

    @staticmethod
    def update(order: Order, **kwargs) -> Order:
        for key, value in kwargs.items():
            setattr(order, key, value)
        order.save()
        return order

    @staticmethod
    def exists_by_user_and_status(user, status: str) -> bool:
        return Order.objects.filter(user=user, status=status).exists()


class OrderItemRepository:

    @staticmethod
    def get_by_order(order) -> QuerySet:
        return OrderItem.objects.filter(order=order).select_related("seller", "product")

    @staticmethod
    def get_seller_items_in_order(order, seller) -> QuerySet:
        return OrderItem.objects.filter(order=order, seller=seller)

    @staticmethod
    def bulk_create(items: List[dict]) -> List[OrderItem]:
        return OrderItem.objects.bulk_create(
            [OrderItem(**item) for item in items]
        )

    @staticmethod
    def create(**kwargs) -> OrderItem:
        return OrderItem.objects.create(**kwargs)

    @staticmethod
    def count() -> int:
        return OrderItem.objects.count()


class OrderStatusHistoryRepository:

    @staticmethod
    def get_by_order(order) -> QuerySet:
        return OrderStatusHistory.objects.filter(order=order).select_related("changed_by")

    @staticmethod
    def create(**kwargs) -> OrderStatusHistory:
        return OrderStatusHistory.objects.create(**kwargs)


class PaymentRepository:

    @staticmethod
    def get_by_order(order) -> QuerySet:
        return Payment.objects.filter(order=order)

    @staticmethod
    def get_by_id(payment_id: str) -> Optional[Payment]:
        try:
            return Payment.objects.select_related("order").get(id=payment_id)
        except Payment.DoesNotExist:
            return None

    @staticmethod
    def create(**kwargs) -> Payment:
        return Payment.objects.create(**kwargs)

    @staticmethod
    def update(payment: Payment, **kwargs) -> Payment:
        for key, value in kwargs.items():
            setattr(payment, key, value)
        payment.save()
        return payment
