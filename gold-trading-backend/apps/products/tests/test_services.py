import pytest
from decimal import Decimal

from apps.products.services.product_service import ProductService


@pytest.mark.django_db
class TestProductService:

    def setup_method(self):
        self.service = ProductService()

    def test_create_product(self, create_store, seller_user):
        store = create_store(seller_user)
        product = self.service.create_product(
            store=store,
            title="Service Created Product",
            description="Created via service",
            product_type="jewelry",
            category=None,
            brand=None,
            weight=Decimal("7.500"),
            purity="916",
            gold_karat=21,
            making_fee=Decimal("75.00"),
            profit_percentage=Decimal("8.00"),
            stock_quantity=3,
        )
        assert product.pk is not None
        assert product.title == "Service Created Product"
        assert product.slug is not None

    def test_list_products(self, create_store, seller_user):
        store = create_store(seller_user)
        for i in range(5):
            self.service.create_product(
                store=store,
                title=f"Product {i}",
                description="",
                product_type="jewelry",
                category=None,
                brand=None,
                weight=Decimal("1.000"),
                purity="750",
                gold_karat=18,
                making_fee=Decimal("0"),
                profit_percentage=Decimal("0"),
            )
        qs = self.service.list_products()
        assert qs.count() == 5

    def test_filter_by_category(self, create_store, create_category, seller_user):
        store = create_store(seller_user)
        cat = create_category(name="Rings")
        self.service.create_product(
            store=store,
            title="Ring 1",
            description="",
            product_type="jewelry",
            category=cat,
            brand=None,
            weight=Decimal("3.000"),
            purity="750",
            gold_karat=18,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        self.service.create_product(
            store=store,
            title="Bracelet",
            description="",
            product_type="jewelry",
            category=None,
            brand=None,
            weight=Decimal("5.000"),
            purity="750",
            gold_karat=18,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        qs = self.service.list_products(filters={"category": cat.id})
        assert qs.count() == 1
        assert qs.first().title == "Ring 1"

    def test_filter_by_karat(self, create_store, seller_user):
        store = create_store(seller_user)
        self.service.create_product(
            store=store,
            title="24K Bar",
            description="",
            product_type="gold_bar",
            category=None,
            brand=None,
            weight=Decimal("10.000"),
            purity="999",
            gold_karat=24,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        self.service.create_product(
            store=store,
            title="18K Ring",
            description="",
            product_type="jewelry",
            category=None,
            brand=None,
            weight=Decimal("5.000"),
            purity="750",
            gold_karat=18,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        qs = self.service.list_products(filters={"gold_karat": 24})
        assert qs.count() == 1
        assert qs.first().title == "24K Bar"

    def test_search_products(self, create_store, seller_user):
        store = create_store(seller_user)
        self.service.create_product(
            store=store,
            title="Diamond Gold Necklace",
            description="Luxury necklace",
            product_type="jewelry",
            category=None,
            brand=None,
            weight=Decimal("15.000"),
            purity="916",
            gold_karat=22,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        self.service.create_product(
            store=store,
            title="Simple Gold Bar",
            description="Investment gold",
            product_type="gold_bar",
            category=None,
            brand=None,
            weight=Decimal("50.000"),
            purity="999",
            gold_karat=24,
            making_fee=Decimal("0"),
            profit_percentage=Decimal("0"),
        )
        qs = self.service.list_products(filters={"product_type": "gold_bar"})
        assert qs.count() == 1
        assert qs.first().title == "Simple Gold Bar"
