from rest_framework import serializers

from apps.products.domain.services import DynamicPricingService
from apps.products.models import Brand, Category, Product, ProductImage, ProductVariant, ProductVideo


class CategoryRecursiveSerializer(serializers.Serializer):
    def to_representation(self, value):
        serializer = CategoryChildrenSerializer(value, context=self.context)
        return serializer.to_representation(value)


class CategoryChildrenSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "image",
            "is_active",
            "sort_order",
            "level",
            "parent_id",
            "children",
        ]

    def get_children(self, obj):
        children = obj.children.filter(is_active=True).order_by("sort_order")
        if children:
            return CategoryChildrenSerializer(children, many=True, context=self.context).data
        return []


class CategorySerializer(serializers.ModelSerializer):
    children_count = serializers.SerializerMethodField()
    products_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "image",
            "parent_id",
            "is_active",
            "sort_order",
            "level",
            "children_count",
            "products_count",
        ]

    def get_children_count(self, obj):
        return obj.children.count()

    def get_products_count(self, obj):
        return obj.products.filter(is_active=True).count()


class CategoryTreeSerializer(serializers.ModelSerializer):
    children = serializers.ListField(child=serializers.DictField(), read_only=True)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "image",
            "is_active",
            "sort_order",
            "level",
            "parent_id",
            "children",
        ]


class BrandSerializer(serializers.ModelSerializer):
    products_count = serializers.SerializerMethodField()

    class Meta:
        model = Brand
        fields = [
            "id",
            "name",
            "slug",
            "logo",
            "description",
            "is_active",
            "products_count",
        ]

    def get_products_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = [
            "id",
            "image",
            "alt_text",
            "sort_order",
            "is_primary",
        ]


class ProductVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVideo
        fields = [
            "id",
            "video",
            "title",
            "sort_order",
        ]


class ProductVariantSerializer(serializers.ModelSerializer):
    computed_price = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "name",
            "weight_grams",
            "price_override",
            "is_active",
            "sort_order",
            "computed_price",
        ]

    def get_computed_price(self, obj):
        request = self.context.get("request")
        gold_price = None
        if request:
            gold_price = request.query_params.get("gold_price")
        if gold_price:
            try:
                gold_price_dec = Decimal(str(gold_price))
                if obj.price_override:
                    return str(obj.price_override)
                return self._compute_price(obj.product, gold_price_dec, obj.weight_grams)
            except Exception:
                pass
        if obj.price_override:
            return str(obj.price_override)
        return None


from decimal import Decimal  # noqa: E402


class ProductListSerializer(serializers.ModelSerializer):
    computed_price = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()
    store_name = serializers.CharField(source="store.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    variants_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "slug",
            "product_type",
            "category_name",
            "category_id",
            "brand_name",
            "brand_id",
            "store_name",
            "store_id",
            "weight",
            "purity",
            "gold_karat",
            "making_fee",
            "profit_percentage",
            "vat_percentage",
            "is_active",
            "is_featured",
            "stock_quantity",
            "minimum_order_quantity",
            "views_count",
            "sales_count",
            "average_rating",
            "review_count",
            "primary_image",
            "computed_price",
            "variants_count",
        ]

    def get_computed_price(self, obj):
        request = self.context.get("request")
        gold_price = None
        if request:
            gold_price = request.query_params.get("gold_price")
        if gold_price:
            try:
                gold_price_dec = Decimal(gold_price)
                service = self._get_pricing_service()
                return service.calculate_price(
                    weight_grams=obj.weight,
                    gold_price_per_gram=gold_price_dec,
                    making_fee=obj.making_fee,
                    profit_percentage=obj.profit_percentage,
                    vat_percentage=obj.vat_percentage,
                )
            except Exception:
                pass
        return None

    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first()
        if not primary:
            primary = obj.images.first()
        if primary:
            return ProductImageSerializer(primary).data
        return None

    def get_variants_count(self, obj):
        return obj.variants.filter(is_active=True).count()

    def _get_pricing_service(self):
        from apps.products.domain.services import DynamicPricingService
        return DynamicPricingService()


class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    videos = ProductVideoSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    computed_price = serializers.SerializerMethodField()
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    store_name = serializers.CharField(source="store.name", read_only=True)
    store_city = serializers.CharField(source="store.city", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "product_type",
            "category_id",
            "category_name",
            "brand_id",
            "brand_name",
            "store_id",
            "store_name",
            "store_city",
            "weight",
            "purity",
            "gold_karat",
            "making_fee",
            "profit_percentage",
            "vat_percentage",
            "is_active",
            "is_featured",
            "stock_quantity",
            "minimum_order_quantity",
            "views_count",
            "sales_count",
            "average_rating",
            "review_count",
            "meta_title",
            "meta_description",
            "meta_keywords",
            "seller_notes",
            "computed_price",
            "images",
            "videos",
            "variants",
            "created_at",
            "updated_at",
        ]

    def get_computed_price(self, obj):
        request = self.context.get("request")
        if request is None:
            return None
        gold_price = request.query_params.get("gold_price") or request.data.get("gold_price")
        if gold_price:
            try:
                gpg = Decimal(gold_price)
                svc = DynamicPricingService()
                return svc.calculate_price(
                    weight_grams=obj.weight,
                    gold_price_per_gram=gpg,
                    making_fee=obj.making_fee,
                    profit_percentage=obj.profit_percentage,
                    vat_percentage=obj.vat_percentage,
                )
            except Exception:
                pass
        return None


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, required=False)
    videos = ProductVideoSerializer(many=True, required=False)
    variants = ProductVariantSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = [
            "store",
            "title",
            "slug",
            "description",
            "product_type",
            "category",
            "brand",
            "weight",
            "purity",
            "gold_karat",
            "making_fee",
            "profit_percentage",
            "vat_percentage",
            "is_active",
            "is_featured",
            "stock_quantity",
            "minimum_order_quantity",
            "meta_title",
            "meta_description",
            "meta_keywords",
            "seller_notes",
            "images",
            "videos",
            "variants",
        ]
        read_only_fields = ["slug"]

    def validate_store(self, value):
        request = self.context.get("request")
        if request and hasattr(request, "user"):
            user = request.user
            if user.role == "seller" and value.seller != user:
                raise serializers.ValidationError("You can only add products to your own stores.")
        return value

    def validate_variants(self, value):
        if not value:
            return value
        names = [v.get("name") for v in value]
        if len(names) != len(set(names)):
            raise serializers.ValidationError("Variant names must be unique.")
        return value

    def create(self, validated_data):
        images_data = validated_data.pop("images", [])
        videos_data = validated_data.pop("videos", [])
        variants_data = validated_data.pop("variants", [])
        product = Product.objects.create(**validated_data)
        self._create_images(product, images_data)
        self._create_videos(product, videos_data)
        self._create_variants(product, variants_data)
        return product

    def update(self, instance, validated_data):
        images_data = validated_data.pop("images", None)
        videos_data = validated_data.pop("videos", None)
        variants_data = validated_data.pop("variants", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if images_data is not None:
            instance.images.all().delete()
            self._create_images(instance, images_data)
        if videos_data is not None:
            instance.videos.all().delete()
            self._create_videos(instance, videos_data)
        if variants_data is not None:
            instance.variants.all().delete()
            self._create_variants(instance, variants_data)
        return instance

    def _create_images(self, product, images_data):
        for idx, image_data in enumerate(images_data):
            image_data.pop("product", None)
            image_data.setdefault("sort_order", idx)
            image_data.setdefault("is_primary", idx == 0)
            ProductImage.objects.create(product=product, **image_data)

    def _create_videos(self, product, videos_data):
        for idx, video_data in enumerate(videos_data):
            video_data.pop("product", None)
            video_data.setdefault("sort_order", idx)
            ProductVideo.objects.create(product=product, **video_data)

    def _create_variants(self, product, variants_data):
        for idx, variant_data in enumerate(variants_data):
            variant_data.pop("product", None)
            variant_data.pop("id", None)
            variant_data["sort_order"] = variant_data.get("sort_order", idx)
            if "is_active" not in variant_data:
                variant_data["is_active"] = True
            ProductVariant.objects.create(product=product, **variant_data)
