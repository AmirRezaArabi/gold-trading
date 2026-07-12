from django.urls import path
from rest_framework.routers import DefaultRouter

from apps.products.api.views import BrandViewSet, CategoryViewSet, ProductViewSet

app_name = "products"

router = DefaultRouter()
router.register(r"categories", CategoryViewSet, basename="category")
router.register(r"brands", BrandViewSet, basename="brand")
router.register(r"products", ProductViewSet, basename="product")

urlpatterns = router.urls

urlpatterns += [
    path(
        "products/by-category/<slug:category_slug>/",
        ProductViewSet.as_view({"get": "by_category"}),
        name="product-by-category",
    ),
    path(
        "products/by-store/<slug:store_slug>/",
        ProductViewSet.as_view({"get": "by_store"}),
        name="product-by-store",
    ),
]
