from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.orders.api.views import (
    CustomerOrderViewSet,
    OrderStatusUpdateView,
    OrderViewSet,
    PaymentViewSet,
    SellerOrderViewSet,
)

router = DefaultRouter()
router.register(r"", OrderViewSet, basename="order")
router.register(r"customer", CustomerOrderViewSet, basename="customer-order")
router.register(r"seller", SellerOrderViewSet, basename="seller-order")
router.register(r"status", OrderStatusUpdateView, basename="order-status")
router.register(r"payments", PaymentViewSet, basename="payment")

urlpatterns = [
    path("", include(router.urls)),
]
