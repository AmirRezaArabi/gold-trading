import pytest
from decimal import Decimal

from apps.products.models import Brand, Category, Product, ProductImage, ProductVariant


@pytest.mark.django_db
class TestProductModel:

    def test_create_product(self, create_store, seller_user):
        store = create_store(seller_user)
        product = Product.objects.create(
            store=store,
            title="Gold Bracelet 22K",
            description="Elegant gold bracelet",
            product_type="jewelry",
            weight=Decimal("10.000"),
            purity="916",
            gold_karat=22,
            making_fee=Decimal("100.00"),
            profit_percentage=Decimal("5.00"),
            stock_quantity=5,
        )
        assert product.pk is not None
        assert product.title == "Gold Bracelet 22K"
        assert product.weight == Decimal("10.000")
        assert product.is_active is True

    def test_product_str(self, create_store, seller_user):
        store = create_store(seller_user)
        product = Product.objects.create(
            store=store,
            title="Test Ring",
            product_type="jewelry",
            weight=Decimal("3.000"),
            purity="750",
            gold_karat=18,
        )
        assert str(product) == "Test Ring"

    def test_category_tree(self, create_category):
        parent = create_category(name="Gold")
        child = create_category(name="Gold Rings", parent=parent)
        grandchild = create_category(name="Gold Wedding Rings", parent=child)

        assert child in parent.get_children()
        assert grandchild in parent.get_descendants()
        assert parent in grandchild.get_parents()

    def test_product_slug_auto(self, create_store, seller_user):
        store = create_store(seller_user)
        product = Product.objects.create(
            store=store,
            title="Auto Slug Product",
            product_type="jewelry",
            weight=Decimal("5.000"),
            purity="999",
            gold_karat=24,
        )
        assert product.slug == "auto-slug-product"

    def test_product_image_primary(self, create_store, seller_user, db):
        store = create_store(seller_user)
        product = Product.objects.create(
            store=store,
            title="Image Test",
            product_type="jewelry",
            weight=Decimal("2.000"),
            purity="750",
            gold_karat=18,
        )
        img1 = ProductImage.objects.create(
            product=product,
            image="test1.jpg",
            is_primary=True,
            sort_order=0,
        )
        img2 = ProductImage.objects.create(
            product=product,
            image="test2.jpg",
            is_primary=True,
            sort_order=1,
        )
        img1.refresh_from_db()
        assert img1.is_primary is False
        assert img2.is_primary is True

    def test_brand_str(self):
        brand = Brand(name="LuxGold")
        assert str(brand) == "LuxGold"

    def test_category_str(self):
        cat = Category(name="Gold Bars")
        assert str(cat) == "Gold Bars"

    def test_product_variant_str(self, create_store, seller_user):
        store = create_store(seller_user)
        product = Product.objects.create(
            store=store,
            title="Gold Coin",
            product_type="gold_coin",
            weight=Decimal("10.000"),
            purity="999",
            gold_karat=24,
        )
        variant = ProductVariant.objects.create(
            product=product,
            name="10g",
            weight_grams=Decimal("10.000"),
        )
        assert "10g" in str(variant)
        assert "Gold Coin" in str(variant)
