from datetime import date, timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Count, Sum
from django.utils import timezone

from apps.analytics.repositories.analytics_repository import AnalyticsRepository
from apps.orders.models import Order, OrderItem


class AnalyticsService:
    def __init__(self):
        self.repo = AnalyticsRepository()

    def record_order(self, order) -> None:
        order_date = order.created_at.date()
        seller_items = OrderItem.objects.filter(order=order).select_related("seller")

        sellers_data = {}
        for item in seller_items:
            if item.seller_id is None:
                continue
            seller_id = item.seller_id
            if seller_id not in sellers_data:
                sellers_data[seller_id] = {
                    "revenue": Decimal("0"),
                    "products_sold": 0,
                    "orders": set(),
                }
            sellers_data[seller_id]["revenue"] += item.total_price
            sellers_data[seller_id]["products_sold"] += 1
            sellers_data[seller_id]["orders"].add(order.id)

        for seller_id, data in sellers_data.items():
            self.repo.increment_seller_analytics(
                seller_id,
                order_date,
                total_orders=len(data["orders"]),
                total_revenue=data["revenue"],
                total_products_sold=data["products_sold"],
            )

        for item in seller_items:
            if item.product_id:
                self.repo.increment_product_analytics(
                    item.product_id,
                    order_date,
                    purchases=1,
                    revenue=item.total_price,
                )

    def record_product_view(self, product) -> None:
        today = timezone.now().date()
        self.repo.increment_product_analytics(
            product,
            today,
            views=1,
        )
        ProductAnalytics = self.repo.get_or_create_product_analytics(product, today)

    def record_product_add_to_cart(self, product) -> None:
        today = timezone.now().date()
        self.repo.increment_product_analytics(
            product,
            today,
            add_to_cart=1,
        )

    def get_seller_dashboard(
        self, seller, start_date: date = None, end_date: date = None
    ) -> dict:
        if end_date is None:
            end_date = timezone.now().date()
        if start_date is None:
            start_date = end_date - timedelta(days=30)

        aggregate = self.repo.get_seller_aggregate_stats(seller, start_date, end_date)
        top_products = self.repo.get_seller_top_products(seller, start_date, end_date, limit=10)
        daily_analytics = self.repo.get_seller_analytics_range(seller, start_date, end_date)

        total_orders = aggregate.get("total_orders") or 0
        total_revenue = aggregate.get("total_revenue") or Decimal("0")
        avg_order_value = (
            total_revenue / total_orders if total_orders > 0 else Decimal("0")
        )

        return {
            "total_revenue": total_revenue,
            "total_orders": total_orders,
            "average_order_value": avg_order_value,
            "total_products_sold": aggregate.get("total_products_sold") or 0,
            "new_customers": aggregate.get("new_customers") or 0,
            "returning_customers": aggregate.get("returning_customers") or 0,
            "views_count": aggregate.get("total_views") or 0,
            "top_products": [
                {
                    "product_id": p["product__id"],
                    "product_title": p["product_title"],
                    "total_sold": p["total_sold"],
                    "total_revenue": p["total_revenue"] or Decimal("0"),
                }
                for p in top_products
            ],
            "daily_analytics": [
                {
                    "date": a.date,
                    "total_orders": a.total_orders,
                    "total_revenue": a.total_revenue,
                    "total_products_sold": a.total_products_sold,
                    "views_count": a.views_count,
                }
                for a in daily_analytics
            ],
            "start_date": start_date,
            "end_date": end_date,
        }

    def get_admin_dashboard(
        self, start_date: date = None, end_date: date = None
    ) -> dict:
        if end_date is None:
            end_date = timezone.now().date()
        if start_date is None:
            start_date = end_date - timedelta(days=30)

        total_revenue = self.repo.get_total_revenue()
        total_orders = self.repo.get_total_orders_count()
        total_users = self.repo.get_total_users_count()
        active_sellers = self.repo.get_active_sellers_count()
        total_products = self.repo.get_total_products_count()
        top_categories = self.repo.get_top_categories(limit=10)
        gold_price_history = self.repo.get_gold_price_history(start_date, end_date)

        platform_analytics = self.repo.get_platform_analytics_range(start_date, end_date)

        from apps.authentication.models import User
        active_users = User.objects.filter(
            last_login__date__gte=start_date,
            last_login__date__lte=end_date,
        ).count()

        return {
            "total_revenue": total_revenue,
            "total_orders": total_orders,
            "total_users": total_users,
            "active_users": active_users,
            "active_sellers": active_sellers,
            "total_products": total_products,
            "gold_price_history": [
                {
                    "date": h["date"],
                    "gold_price": h["gold_price"],
                }
                for h in gold_price_history
            ],
            "top_categories": [
                {
                    "category_id": c["category__id"],
                    "category_name": c["category__name"],
                    "product_count": c["product_count"],
                    "total_sales": c["total_sales"] or 0,
                }
                for c in top_categories
            ],
            "daily_analytics": [
                {
                    "date": a.date,
                    "total_users": a.total_users,
                    "active_users": a.active_users,
                    "total_orders": a.total_orders,
                    "total_revenue": a.total_revenue,
                    "total_products": a.total_products,
                }
                for a in platform_analytics
            ],
            "start_date": start_date,
            "end_date": end_date,
        }

    def get_product_analytics(
        self, product, start_date: date = None, end_date: date = None
    ) -> dict:
        if end_date is None:
            end_date = timezone.now().date()
        if start_date is None:
            start_date = end_date - timedelta(days=30)

        daily = self.repo.get_product_analytics_range(product, start_date, end_date)

        totals = daily.aggregate(
            total_views=Sum("views"),
            total_unique_views=Sum("unique_views"),
            total_add_to_cart=Sum("add_to_cart"),
            total_purchases=Sum("purchases"),
            total_revenue=Sum("revenue"),
        )

        return {
            "product_id": str(product.id) if hasattr(product, "id") else str(product),
            "totals": {
                "views": totals.get("total_views") or 0,
                "unique_views": totals.get("total_unique_views") or 0,
                "add_to_cart": totals.get("total_add_to_cart") or 0,
                "purchases": totals.get("total_purchases") or 0,
                "revenue": totals.get("total_revenue") or Decimal("0"),
            },
            "daily_analytics": [
                {
                    "date": a.date,
                    "views": a.views,
                    "unique_views": a.unique_views,
                    "add_to_cart": a.add_to_cart,
                    "purchases": a.purchases,
                    "revenue": a.revenue,
                }
                for a in daily
            ],
            "start_date": start_date,
            "end_date": end_date,
        }

    def update_daily_platform_analytics(self, target_date: date = None) -> None:
        if target_date is None:
            target_date = timezone.now().date()

        from apps.authentication.models import User
        from apps.products.models import Product
        from apps.sellers.models import Store

        total_users = User.objects.count()
        active_users = User.objects.filter(
            last_login__date=target_date,
        ).count()
        total_sellers = Store.objects.filter(is_active=True).values("seller").distinct().count()
        total_orders = Order.objects.filter(created_at__date=target_date).count()
        total_revenue = Order.objects.filter(
            created_at__date=target_date,
            payment_status="completed",
        ).aggregate(total=Sum("total_amount"))["total"] or Decimal("0")
        total_products = Product.objects.filter(is_active=True).count()

        self.repo.update_platform_analytics(
            target_date,
            total_users=total_users,
            active_users=active_users,
            total_sellers=total_sellers,
            total_orders=total_orders,
            total_revenue=total_revenue,
            total_products=total_products,
        )
