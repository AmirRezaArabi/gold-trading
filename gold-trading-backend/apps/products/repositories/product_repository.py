from typing import Optional
from uuid import UUID

from django.db.models import QuerySet

from apps.products.models import Brand, Category, Product


class ProductRepository:
    def get_queryset(self) -> QuerySet:
        return Product.objects.select_related(
            "store", "category", "brand"
        ).prefetch_related("images", "videos", "variants")

    def get_active_queryset(self) -> QuerySet:
        return self.get_queryset().filter(is_active=True)

    def get_by_id(self, product_id: UUID) -> Optional[Product]:
        return self.get_queryset().filter(pk=product_id).first()

    def get_by_slug(self, slug: str) -> Optional[Product]:
        return self.get_queryset().filter(slug=slug).first()

    def get_featured(self) -> QuerySet:
        return self.get_active_queryset().filter(is_featured=True)

    def get_by_category(self, category_id: UUID) -> QuerySet:
        return self.get_active_queryset().filter(category_id=category_id)

    def get_by_store(self, store_id: UUID) -> QuerySet:
        return self.get_queryset().filter(store_id=store_id)

    def get_by_seller(self, user_id: UUID) -> QuerySet:
        return self.get_queryset().filter(store__seller_id=user_id)

    def create(self, **kwargs) -> Product:
        return Product.objects.create(**kwargs)

    def update(self, product: Product, **kwargs) -> Product:
        for field, value in kwargs.items():
            setattr(product, field, value)
        product.save()
        return product

    def delete(self, product: Product) -> None:
        product.delete()

    def count_active(self) -> int:
        return Product.objects.filter(is_active=True).count()


class CategoryRepository:
    def get_active_roots(self) -> QuerySet:
        return Category.objects.filter(is_active=True, parent__isnull=True)

    def get_all_active(self) -> QuerySet:
        return Category.objects.filter(is_active=True)

    def get_by_id(self, category_id: UUID) -> Optional[Category]:
        return Category.objects.filter(pk=category_id).first()

    def get_by_slug(self, slug: str) -> Optional[Category]:
        return Category.objects.filter(slug=slug).first()

    def get_children(self, category_id: UUID) -> QuerySet:
        return Category.objects.filter(parent_id=category_id, is_active=True)

    def get_tree(self) -> QuerySet:
        return Category.objects.filter(is_active=True).order_by("tree_id", "lft")


class BrandRepository:
    def get_active(self) -> QuerySet:
        return Brand.objects.filter(is_active=True)

    def get_by_id(self, brand_id: UUID) -> Optional[Brand]:
        return Brand.objects.filter(pk=brand_id).first()

    def get_by_slug(self, slug: str) -> Optional[Brand]:
        return Brand.objects.filter(slug=slug).first()
