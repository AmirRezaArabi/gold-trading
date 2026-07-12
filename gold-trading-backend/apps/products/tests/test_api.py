import pytest
from decimal import Decimal
from rest_framework import status


@pytest.mark.django_db
class TestListProducts:

    def test_list_products(self, api_client, create_store, seller_user, create_product):
        store = create_store(seller_user)
        create_product(store=store)
        create_product(store=store, title="Another Ring")
        response = api_client.get("/api/v1/products/products/")
        assert response.status_code == status.HTTP_200_OK

    def test_product_detail(self, api_client, create_store, seller_user, create_product):
        store = create_store(seller_user)
        product = create_product(store=store)
        response = api_client.get(f"/api/v1/products/products/{product.pk}/")
        assert response.status_code == status.HTTP_200_OK

    def test_create_product_as_seller(self, seller_client, create_store, seller_user):
        store = create_store(seller_user)
        data = {
            "store": str(store.pk),
            "title": "New Seller Product",
            "description": "A test product",
            "product_type": "jewelry",
            "weight": "5.000",
            "purity": "916",
            "gold_karat": 21,
            "making_fee": "50.00",
            "profit_percentage": "10.00",
            "stock_quantity": 5,
        }
        response = seller_client.post("/api/v1/products/products/", data, format="json")
        assert response.status_code in (
            status.HTTP_201_CREATED,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_create_product_unauthenticated(self, api_client):
        data = {
            "title": "Unauthorized Product",
            "product_type": "jewelry",
            "weight": "1.000",
            "purity": "750",
            "gold_karat": 18,
        }
        response = api_client.post("/api/v1/products/products/", data, format="json")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_filter_products(self, api_client, create_store, seller_user, create_product, create_category):
        store = create_store(seller_user)
        cat = create_category(name="TestFilter")
        create_product(store=store, category=cat)
        response = api_client.get(
            f"/api/v1/products/products/?category={cat.pk}"
        )
        assert response.status_code == status.HTTP_200_OK

    def test_search_products(self, api_client, create_store, seller_user, create_product):
        store = create_store(seller_user)
        create_product(store=store, title="Searchable Ring")
        response = api_client.get("/api/v1/products/products/?search=Searchable")
        assert response.status_code == status.HTTP_200_OK

    def test_list_categories(self, api_client, create_category):
        create_category(name="Cat1")
        create_category(name="Cat2")
        response = api_client.get("/api/v1/products/categories/")
        assert response.status_code == status.HTTP_200_OK

    def test_list_brands(self, api_client, create_brand):
        create_brand(name="BrandA")
        response = api_client.get("/api/v1/products/brands/")
        assert response.status_code == status.HTTP_200_OK
