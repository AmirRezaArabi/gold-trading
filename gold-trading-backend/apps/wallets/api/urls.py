from rest_framework.routers import DefaultRouter

from apps.wallets.api.views import (
    AdminWalletViewSet,
    CartViewSet,
    DepositRequestViewSet,
    WalletViewSet,
    WithdrawalRequestViewSet,
)

app_name = "wallets"

router = DefaultRouter()
router.register(r"wallet", WalletViewSet, basename="wallet")
router.register(r"cart", CartViewSet, basename="cart")
router.register(r"deposits", DepositRequestViewSet, basename="deposit")
router.register(r"withdrawals", WithdrawalRequestViewSet, basename="withdrawal")
router.register(r"admin-wallet", AdminWalletViewSet, basename="admin-wallet")

urlpatterns = router.urls
