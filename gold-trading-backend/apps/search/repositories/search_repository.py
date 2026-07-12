from decimal import Decimal
from typing import Optional

from django.db.models import Count, Q, QuerySet

from apps.products.models import Product


class SearchRepository:

    @staticmethod
    def build_query(
        query: str = "",
        category: Optional[str] = None,
        brand: Optional[str] = None,
        min_price: Optional[Decimal] = None,
        max_price: Optional[Decimal] = None,
        min_weight: Optional[Decimal] = None,
        max_weight: Optional[Decimal] = None,
        karat: Optional[int] = None,
        purity: Optional[str] = None,
        seller: Optional[str] = None,
        city: Optional[str] = None,
        product_type: Optional[str] = None,
    ) -> Q:
        q_objects = Q(is_active=True)

        if query:
            text_query = Q()
            for term in query.split():
                term_q = (
                    Q(title__icontains=term)
                    | Q(description__icontains=term)
                    | Q(meta_keywords__icontains=term)
                    | Q(meta_title__icontains=term)
                    | Q(brand__name__icontains=term)
                    | Q(category__name__icontains=term)
                )
                text_query &= term_q
            q_objects &= text_query

        if category:
            q_objects &= Q(category_id=category)

        if brand:
            q_objects &= Q(brand_id=brand)

        if min_price is not None:
            q_objects &= Q(making_fee__gte=min_price) | Q(
                making_fee=0, profit_percentage__gte=0
            )

        if max_price is not None:
            q_objects &= Q(making_fee__lte=max_price)

        if min_weight is not None:
            q_objects &= Q(weight__gte=min_weight)

        if max_weight is not None:
            q_objects &= Q(weight__lte=max_weight)

        if karat is not None:
            q_objects &= Q(gold_karat=karat)

        if purity:
            q_objects &= Q(purity=purity)

        if seller:
            q_objects &= Q(store__seller_id=seller)

        if city:
            q_objects &= Q(store__city__icontains=city)

        if product_type:
            q_objects &= Q(product_type=product_type)

        return q_objects

    @staticmethod
    def execute_search(q_objects: Q, sort_by: str = "newest", page: int = 1, page_size: int = 20):
        from math import ceil

        queryset = Product.objects.filter(q_objects).select_related(
            "store", "category", "brand"
        ).prefetch_related("images")

        sort_mapping = {
            "newest": "-created_at",
            "price_asc": "making_fee",
            "price_desc": "-making_fee",
            "popularity": "-views_count",
            "best_seller": "-sales_count",
            "weight_asc": "weight",
            "weight_desc": "-weight",
        }
        order = sort_mapping.get(sort_by, "-created_at")
        queryset = queryset.order_by(order)

        total_count = queryset.count()
        total_pages = ceil(total_count / page_size) if total_count > 0 else 1
        start = (page - 1) * page_size
        end = start + page_size

        results = queryset[start:end]

        return {
            "count": total_count,
            "total_pages": total_pages,
            "current_page": page,
            "page_size": page_size,
            "results": results,
        }

    @staticmethod
    def get_facets(q_objects: Q) -> dict:
        base_queryset = Product.objects.filter(q_objects)

        categories = (
            base_queryset
            .filter(category__isnull=False)
            .values("category__id", "category__name")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        brands = (
            base_queryset
            .filter(brand__isnull=False)
            .values("brand__id", "brand__name")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        karats = (
            base_queryset
            .values("gold_karat")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        purities = (
            base_queryset
            .values("purity")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        product_types = (
            base_queryset
            .values("product_type")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        cities = (
            base_queryset
            .filter(store__city__isnull=False)
            .exclude(store__city="")
            .values("store__city")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        return {
            "categories": [
                {"value": c["category__name"], "count": c["count"]}
                for c in categories
            ],
            "brands": [
                {"value": b["brand__name"], "count": b["count"]}
                for b in brands
            ],
            "karats": [
                {"value": str(k["gold_karat"]), "count": k["count"]}
                for k in karats
            ],
            "purities": [
                {"value": p["purity"], "count": p["count"]}
                for p in purities
            ],
            "product_types": [
                {"value": pt["product_type"], "count": pt["count"]}
                for pt in product_types
            ],
            "cities": [
                {"value": c["store__city"], "count": c["count"]}
                for c in cities
            ],
        }
