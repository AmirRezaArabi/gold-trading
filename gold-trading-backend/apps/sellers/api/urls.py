from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.sellers.api.views import (
    SellerProfileViewSet,
    StoreViewSet,
    StoreRatingViewSet,
)

router = DefaultRouter()
router.register(r"profiles", SellerProfileViewSet, basename="seller-profile")
router.register(r"stores", StoreViewSet, basename="store")
router.register(r"ratings", StoreRatingViewSet, basename="store-rating")

urlpatterns = [
    path("", include(router.urls)),
]
