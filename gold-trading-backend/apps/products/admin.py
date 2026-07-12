from django.contrib import admin

from apps.products.models import Brand, Category, Product, ProductImage, ProductVariant, ProductVideo


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ["image", "alt_text", "sort_order", "is_primary"]


class ProductVideoInline(admin.TabularInline):
    model = ProductVideo
    extra = 1
    fields = ["video", "title", "sort_order"]


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    fields = ["name", "weight_grams", "price_override", "is_active", "sort_order"]


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "parent", "is_active", "sort_order", "level", "tree_id", "lft", "rght"]
    list_filter = ["is_active"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ["name"]}
    list_editable = ["is_active", "sort_order"]


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "is_active"]
    list_filter = ["is_active"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ["name"]}
    list_editable = ["is_active"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "store",
        "product_type",
        "weight",
        "gold_karat",
        "purity",
        "is_active",
        "is_featured",
        "stock_quantity",
        "views_count",
        "sales_count",
    ]
    list_filter = [
        "is_active",
        "is_featured",
        "product_type",
        "gold_karat",
        "purity",
        "category",
        "brand",
    ]
    search_fields = ["title", "slug", "meta_keywords"]
    prepopulated_fields = {"slug": ["title"]}
    list_editable = ["is_active", "is_featured"]
    readonly_fields = ["views_count", "sales_count", "average_rating", "review_count"]
    inlines = [ProductImageInline, ProductVideoInline, ProductVariantInline]
    fieldsets = [
        (
            "Basic Information",
            {
                "fields": [
                    "store",
                    "title",
                    "slug",
                    "description",
                    "product_type",
                    "category",
                    "brand",
                ]
            },
        ),
        (
            "Gold Details",
            {
                "fields": [
                    "weight",
                    "purity",
                    "gold_karat",
                ]
            },
        ),
        (
            "Pricing",
            {
                "fields": [
                    "making_fee",
                    "profit_percentage",
                    "vat_percentage",
                ]
            },
        ),
        (
            "Inventory & Status",
            {
                "fields": [
                    "is_active",
                    "is_featured",
                    "stock_quantity",
                    "minimum_order_quantity",
                ]
            },
        ),
        (
            "Statistics",
            {
                "classes": ["collapse"],
                "fields": [
                    "views_count",
                    "sales_count",
                    "average_rating",
                    "review_count",
                ],
            },
        ),
        (
            "SEO",
            {
                "classes": ["collapse"],
                "fields": [
                    "meta_title",
                    "meta_description",
                    "meta_keywords",
                ],
            },
        ),
        (
            "Seller Notes",
            {
                "classes": ["collapse"],
                "fields": ["seller_notes"],
            },
        ),
    ]
