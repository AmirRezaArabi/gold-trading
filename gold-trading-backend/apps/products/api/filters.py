import django_filters
from django.db.models import Q

from apps.products.models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.UUIDFilter(field_name="category_id")
    category_slug = django_filters.CharFilter(field_name="category__slug")
    brand = django_filters.UUIDFilter(field_name="brand_id")
    brand_slug = django_filters.CharFilter(field_name="brand__slug")
    seller = django_filters.UUIDFilter(field_name="store__seller_id")
    store = django_filters.UUIDFilter(field_name="store_id")
    city = django_filters.CharFilter(field_name="store__city", lookup_expr="icontains")
    product_type = django_filters.ChoiceFilter(choices=Product.PRODUCT_TYPE_CHOICES if hasattr(Product, "PRODUCT_TYPE_CHOICES") else [])
    gold_karat = django_filters.NumberFilter()
    purity = django_filters.ChoiceFilter()
    min_price = django_filters.NumberFilter(method="filter_min_price")
    max_price = django_filters.NumberFilter(method="filter_max_price")
    min_weight = django_filters.NumberFilter(field_name="weight", lookup_expr="gte")
    max_weight = django_filters.NumberFilter(field_name="weight", lookup_expr="lte")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")
    is_featured = django_filters.BooleanFilter()
    search = django_filters.CharFilter(method="filter_search")
    ordering = django_filters.OrderingFilter(
        fields=(
            ("created_at", "created_at"),
            ("-created_at", "-created_at"),
            ("weight", "weight"),
            ("-weight", "-weight"),
            ("sales_count", "sales_count"),
            ("-sales_count", "-sales_count"),
            ("views_count", "views_count"),
            ("-views_count", "-views_count"),
            ("average_rating", "average_rating"),
            ("-average_rating", "-average_rating"),
            ("title", "title"),
            ("-title", "-title"),
        ),
    )

    class Meta:
        model = Product
        fields = [
            "category",
            "category_slug",
            "brand",
            "brand_slug",
            "seller",
            "store",
            "city",
            "product_type",
            "gold_karat",
            "purity",
            "min_weight",
            "max_weight",
            "in_stock",
            "is_featured",
            "search",
        ]

    def filter_min_price(self, queryset, name, value):
        return queryset

    def filter_max_price(self, queryset, name, value):
        return queryset

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock_quantity__gt=0)
        return queryset

    def filter_search(self, queryset, name, value):
        return queryset.filter(
            Q(title__icontains=value)
            | Q(description__icontains=value)
            | Q(meta_keywords__icontains=value)
            | Q(store__name__icontains=value)
        )
