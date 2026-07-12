from rest_framework.routers import DefaultRouter

from apps.shipping.api.views import (
    ShippingMethodViewSet,
    ShippingRateViewSet,
    ShippingZoneViewSet,
)

app_name = "shipping"

router = DefaultRouter()
router.register(r"zones", ShippingZoneViewSet, basename="shipping-zone")
router.register(r"methods", ShippingMethodViewSet, basename="shipping-method")
router.register(r"rates", ShippingRateViewSet, basename="shipping-rate")

urlpatterns = router.urls
