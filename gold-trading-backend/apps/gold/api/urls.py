from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.gold.api.views import (
    AdminGoldViewSet,
    GoldExchangeViewSet,
    GoldGramOrderViewSet,
    GoldInventoryViewSet,
    GoldPriceViewSet,
    GoldWalletViewSet,
)

router = DefaultRouter()
router.register(r"prices", GoldPriceViewSet, basename="gold-price")
router.register(r"inventory", GoldInventoryViewSet, basename="gold-inventory")
router.register(r"wallet", GoldWalletViewSet, basename="gold-wallet")
router.register(r"orders", GoldGramOrderViewSet, basename="gold-gram-order")
router.register(r"exchange", GoldExchangeViewSet, basename="gold-exchange")
router.register(r"admin", AdminGoldViewSet, basename="gold-admin")

urlpatterns = [
    path("", include(router.urls)),
]
