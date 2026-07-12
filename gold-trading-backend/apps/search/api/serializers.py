from rest_framework import serializers


class SearchRequestSerializer(serializers.Serializer):
    query = serializers.CharField(required=False, allow_blank=True, default="")
    category = serializers.UUIDField(required=False, allow_null=True)
    brand = serializers.UUIDField(required=False, allow_null=True)
    min_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, required=False, allow_null=True
    )
    max_price = serializers.DecimalField(
        max_digits=12, decimal_places=2, required=False, allow_null=True
    )
    min_weight = serializers.DecimalField(
        max_digits=10, decimal_places=3, required=False, allow_null=True
    )
    max_weight = serializers.DecimalField(
        max_digits=10, decimal_places=3, required=False, allow_null=True
    )
    karat = serializers.IntegerField(required=False, allow_null=True)
    purity = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    seller = serializers.UUIDField(required=False, allow_null=True)
    city = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    product_type = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    sort_by = serializers.ChoiceField(
        choices=[
            ("newest", "Newest"),
            ("price_asc", "Price: Low to High"),
            ("price_desc", "Price: High to Low"),
            ("popularity", "Popularity"),
            ("best_seller", "Best Seller"),
            ("weight_asc", "Weight: Low to High"),
            ("weight_desc", "Weight: High to Low"),
        ],
        required=False,
        allow_blank=True,
        default="newest",
    )
    page = serializers.IntegerField(required=False, default=1, min_value=1)
    page_size = serializers.IntegerField(required=False, default=20, min_value=1, max_value=100)


class SearchResultItemSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    title = serializers.CharField()
    slug = serializers.CharField()
    description = serializers.CharField()
    product_type = serializers.CharField()
    weight = serializers.DecimalField(max_digits=10, decimal_places=3)
    purity = serializers.CharField()
    gold_karat = serializers.IntegerField()
    making_fee = serializers.DecimalField(max_digits=10, decimal_places=2)
    profit_percentage = serializers.DecimalField(max_digits=5, decimal_places=2)
    vat_percentage = serializers.DecimalField(max_digits=5, decimal_places=2)
    is_featured = serializers.BooleanField()
    stock_quantity = serializers.IntegerField()
    views_count = serializers.IntegerField()
    sales_count = serializers.IntegerField()
    average_rating = serializers.DecimalField(max_digits=3, decimal_places=2)
    review_count = serializers.IntegerField()
    store_name = serializers.CharField(source="store.name", read_only=True)
    store_city = serializers.CharField(source="store.city", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True, default=None)
    brand_name = serializers.CharField(source="brand.name", read_only=True, default=None)
    primary_image = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField()

    def get_primary_image(self, obj):
        images = obj.images.filter(is_primary=True).first()
        if images:
            return images.image.url
        first_image = obj.images.first()
        if first_image:
            return first_image.image.url
        return None


class FacetValueSerializer(serializers.Serializer):
    value = serializers.CharField()
    count = serializers.IntegerField()


class FacetsSerializer(serializers.Serializer):
    categories = FacetValueSerializer(many=True)
    brands = FacetValueSerializer(many=True)
    karats = FacetValueSerializer(many=True)
    purities = FacetValueSerializer(many=True)
    product_types = FacetValueSerializer(many=True)
    cities = FacetValueSerializer(many=True)


class SearchResultSerializer(serializers.Serializer):
    count = serializers.IntegerField()
    total_pages = serializers.IntegerField()
    current_page = serializers.IntegerField()
    page_size = serializers.IntegerField()
    results = SearchResultItemSerializer(many=True)
    facets = FacetsSerializer()
