from rest_framework.routers import DefaultRouter

from apps.wallets.api.views import CartViewSet, WalletViewSet

app_name = "wallets"

router = DefaultRouter()
router.register(r"wallet", WalletViewSet, basename="wallet")
router.register(r"cart", CartViewSet, basename="cart")

urlpatterns = router.urls
