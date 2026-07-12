from datetime import date, timedelta
from decimal import Decimal
from typing import Optional

from django.db.models import Avg, Count, Q, Sum
from django.db.models.functions import TruncDate

from apps.analytics.models import PlatformAnalytics, ProductAnalytics, SellerAnalytics
from apps.orders.models import Order, OrderItem
from apps.products.models import Product


class AnalyticsRepository:

    @staticmethod
    def get_or_create_seller_analytics(seller, target_date: date) -> SellerAnalytics:
        obj, _ = SellerAnalytics.objects.get_or_create(
            seller=seller,
            date=target_date,
            defaults={
                "total_orders": 0,
                "total_revenue": Decimal("0"),
                "total_products_sold": 0,
                "new_customers": 0,
                "returning_customers": 0,
                "average_order_value": Decimal("0"),
                "views_count": 0,
            },
        )
        return obj

    @staticmethod
    def update_seller_analytics(seller, target_date: date, **kwargs) -> SellerAnalytics:
        obj = AnalyticsRepository.get_or_create_seller_analytics(seller, target_date)
        for key, value in kwargs.items():
            setattr(obj, key, value)
        if obj.total_orders > 0:
            obj.average_order_value = obj.total_revenue / obj.total_orders
        obj.save()
        return obj

    @staticmethod
    def increment_seller_analytics(seller, target_date: date, **increments) -> SellerAnalytics:
        obj = AnalyticsRepository.get_or_create_seller_analytics(seller, target_date)
        for key, value in increments.items():
            current = getattr(obj, key)
            setattr(obj, key, current + value)
        if obj.total_orders > 0:
            obj.average_order_value = obj.total_revenue / obj.total_orders
        obj.save()
        return obj

    @staticmethod
    def get_or_create_product_analytics(product, target_date: date) -> ProductAnalytics:
        obj, _ = ProductAnalytics.objects.get_or_create(
            product=product,
            date=target_date,
            defaults={
                "views": 0,
                "unique_views": 0,
                "add_to_cart": 0,
                "purchases": 0,
                "revenue": Decimal("0"),
            },
        )
        return obj

    @staticmethod
    def update_product_analytics(product, target_date: date, **kwargs) -> ProductAnalytics:
        obj = AnalyticsRepository.get_or_create_product_analytics(product, target_date)
        for key, value in kwargs.items():
            setattr(obj, key, value)
        obj.save()
        return obj

    @staticmethod
    def increment_product_analytics(product, target_date: date, **increments) -> ProductAnalytics:
        obj = AnalyticsRepository.get_or_create_product_analytics(product, target_date)
        for key, value in increments.items():
            current = getattr(obj, key)
            setattr(obj, key, current + value)
        obj.save()
        return obj

    @staticmethod
    def get_or_create_platform_analytics(target_date: date) -> PlatformAnalytics:
        obj, _ = PlatformAnalytics.objects.get_or_create(
            date=target_date,
            defaults={
                "total_users": 0,
                "active_users": 0,
                "total_sellers": 0,
                "total_orders": 0,
                "total_revenue": Decimal("0"),
                "total_products": 0,
                "gold_price": None,
                "gold_volume_traded": Decimal("0"),
            },
        )
        return obj

    @staticmethod
    def update_platform_analytics(target_date: date, **kwargs) -> PlatformAnalytics:
        obj = AnalyticsRepository.get_or_create_platform_analytics(target_date)
        for key, value in kwargs.items():
            setattr(obj, key, value)
        obj.save()
        return obj

    @staticmethod
    def get_seller_analytics_range(
        seller, start_date: date, end_date: date
    ):
        return SellerAnalytics.objects.filter(
            seller=seller,
            date__gte=start_date,
            date__lte=end_date,
        ).order_by("date")

    @staticmethod
    def get_product_analytics_range(
        product, start_date: date, end_date: date
    ):
        return ProductAnalytics.objects.filter(
            product=product,
            date__gte=start_date,
            date__lte=end_date,
        ).order_by("date")

    @staticmethod
    def get_platform_analytics_range(start_date: date, end_date: date):
        return PlatformAnalytics.objects.filter(
            date__gte=start_date,
            date__lte=end_date,
        ).order_by("date")

    @staticmethod
    def get_seller_aggregate_stats(seller, start_date: date, end_date: date) -> dict:
        return SellerAnalytics.objects.filter(
            seller=seller,
            date__gte=start_date,
            date__lte=end_date,
        ).aggregate(
            total_revenue=Sum("total_revenue"),
            total_orders=Sum("total_orders"),
            total_products_sold=Sum("total_products_sold"),
            new_customers=Sum("new_customers"),
            returning_customers=Sum("returning_customers"),
            total_views=Sum("views_count"),
        )

    @staticmethod
    def get_seller_top_products(seller, start_date: date, end_date: date, limit: int = 10):
        return (
            OrderItem.objects.filter(
                seller=seller,
                order__created_at__date__gte=start_date,
                order__created_at__date__lte=end_date,
                order__status__in=["paid", "preparing", "shipped", "delivered"],
            )
            .values("product__id", "product_title")
            .annotate(
                total_sold=Count("id"),
                total_revenue=Sum("total_price"),
            )
            .order_by("-total_revenue")[:limit]
        )

    @staticmethod
    def get_total_orders_count() -> int:
        return Order.objects.count()

    @staticmethod
    def get_total_revenue() -> Decimal:
        result = Order.objects.filter(
            payment_status="completed",
        ).aggregate(total=Sum("total_amount"))
        return result["total"] or Decimal("0")

    @staticmethod
    def get_total_users_count() -> int:
        from apps.authentication.models import User
        return User.objects.count()

    @staticmethod
    def get_active_sellers_count() -> int:
        from apps.sellers.models import Store
        return Store.objects.filter(is_active=True).values("seller").distinct().count()

    @staticmethod
    def get_total_products_count() -> int:
        return Product.objects.filter(is_active=True).count()

    @staticmethod
    def get_top_categories(limit: int = 10):
        return (
            Product.objects.filter(is_active=True)
            .values("category__id", "category__name")
            .annotate(
                product_count=Count("id"),
                total_sales=Sum("sales_count"),
            )
            .order_by("-total_sales")[:limit]
        )

    @staticmethod
    def get_gold_price_history(start_date: date, end_date: date):
        return PlatformAnalytics.objects.filter(
            date__gte=start_date,
            date__lte=end_date,
            gold_price__isnull=False,
        ).values("date", "gold_price").order_by("date")
