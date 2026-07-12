from rest_framework.routers import DefaultRouter

from apps.coupons.api.views import CouponViewSet

app_name = "coupons"

router = DefaultRouter()
router.register(r"coupons", CouponViewSet, basename="coupon")

urlpatterns = router.urls
