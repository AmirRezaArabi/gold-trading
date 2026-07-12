from decimal import Decimal
from typing import Optional
from uuid import UUID

from apps.products.domain.services import DynamicPricingService
from apps.products.models import Brand, Category, Product, ProductImage, ProductVariant, ProductVideo
from apps.products.repositories.product_repository import ProductRepository


class ProductService:
    def __init__(self):
        self.repository = ProductRepository()
        self.pricing_service = DynamicPricingService()

    def create_product(
        self,
        store,
        title: str,
        description: str,
        product_type: str,
        category: Optional[Category],
        brand: Optional[Brand],
        weight: Decimal,
        purity: str,
        gold_karat: int,
        making_fee: Decimal,
        profit_percentage: Decimal,
        vat_percentage: Decimal = Decimal("15"),
        is_active: bool = True,
        is_featured: bool = False,
        stock_quantity: int = 0,
        minimum_order_quantity: Decimal = Decimal("0.01"),
        meta_title: str = "",
        meta_description: str = "",
        meta_keywords: str = "",
        seller_notes: str = "",
        images: Optional[list] = None,
        variants: Optional[list] = None,
    ) -> Product:
        product = self.repository.create(
            store=store,
            title=title,
            description=description,
            product_type=product_type,
            category=category,
            brand=brand,
            weight=weight,
            purity=purity,
            gold_karat=gold_karat,
            making_fee=making_fee,
            profit_percentage=profit_percentage,
            vat_percentage=vat_percentage,
            is_active=is_active,
            is_featured=is_featured,
            stock_quantity=stock_quantity,
            minimum_order_quantity=minimum_order_quantity,
            meta_title=meta_title,
            meta_description=meta_description,
            meta_keywords=meta_keywords,
            seller_notes=seller_notes,
        )
        if images:
            for idx, img_data in enumerate(images):
                ProductImage.objects.create(
                    product=product,
                    image=img_data.get("image"),
                    alt_text=img_data.get("alt_text", ""),
                    sort_order=img_data.get("sort_order", idx),
                    is_primary=img_data.get("is_primary", idx == 0),
                )
        if variants:
            for idx, var_data in enumerate(variants):
                ProductVariant.objects.create(
                    product=product,
                    name=var_data["name"],
                    weight_grams=var_data["weight_grams"],
                    price_override=var_data.get("price_override"),
                    is_active=var_data.get("is_active", True),
                    sort_order=var_data.get("sort_order", idx),
                )
        return product

    def update_product(self, product: Product, **kwargs) -> Product:
        images = kwargs.pop("images", None)
        variants = kwargs.pop("variants", None)
        product = self.repository.update(product, **kwargs)
        if images is not None:
            ProductImage.objects.filter(product=product).delete()
            for idx, img_data in enumerate(images):
                ProductImage.objects.create(
                    product=product,
                    image=img_data["image"],
                    alt_text=img_data.get("alt_text", ""),
                    sort_order=img_data.get("sort_order", idx),
                    is_primary=img_data.get("is_primary", idx == 0),
                )
        if variants is not None:
            ProductVariant.objects.filter(product=product).delete()
            for idx, var_data in enumerate(variants):
                ProductVariant.objects.create(
                    product=product,
                    name=var_data["name"],
                    weight_grams=var_data["weight_grams"],
                    price_override=var_data.get("price_override"),
                    is_active=var_data.get("is_active", True),
                    sort_order=var_data.get("sort_order", idx),
                )
        return product

    def delete_product(self, product: Product) -> None:
        self.repository.delete(product)

    def get_product(self, product_id: UUID) -> Optional[Product]:
        return self.repository.get_by_id(product_id)

    def list_products(self, filters: Optional[dict] = None):
        qs = self.repository.get_active_queryset()
        if filters:
            if filters.get("category"):
                qs = qs.filter(category_id=filters["category"])
            if filters.get("brand"):
                qs = qs.filter(brand_id=filters["brand"])
            if filters.get("store"):
                qs = qs.filter(store_id=filters["store"])
            if filters.get("product_type"):
                qs = qs.filter(product_type=filters["product_type"])
            if filters.get("gold_karat"):
                qs = qs.filter(gold_karat=filters["gold_karat"])
            if filters.get("purity"):
                qs = qs.filter(purity=filters["purity"])
            if filters.get("seller"):
                qs = qs.filter(store__seller_id=filters["seller"])
            if filters.get("in_stock"):
                qs = qs.filter(stock_quantity__gt=0)
        return qs

    def calculate_price(
        self,
        product: Product,
        gold_price_per_gram: Decimal,
        weight_override: Optional[Decimal] = None,
    ) -> Decimal:
        weight = weight_override or product.weight
        return self.pricing_service.calculate_price(
            weight_grams=weight,
            gold_price_per_gram=gold_price_per_gram,
            making_fee=product.making_fee,
            profit_percentage=product.profit_percentage,
            vat_percentage=product.vat_percentage,
        )
