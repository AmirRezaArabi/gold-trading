from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.analytics.api.views import (
    AdminAnalyticsViewSet,
    ProductAnalyticsViewSet,
    SellerAnalyticsViewSet,
)

router = DefaultRouter()
router.register(r"seller", SellerAnalyticsViewSet, basename="seller-analytics")
router.register(r"admin", AdminAnalyticsViewSet, basename="admin-analytics")
router.register(r"products", ProductAnalyticsViewSet, basename="product-analytics")

urlpatterns = [
    path("", include(router.urls)),
]
