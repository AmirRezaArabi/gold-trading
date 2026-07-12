from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.users.api.views import AddressViewSet, UserProfileViewSet

router = DefaultRouter()
router.register("profile", UserProfileViewSet, basename="user-profile")
router.register("addresses", AddressViewSet, basename="user-addresses")

urlpatterns = [
    path("", include(router.urls)),
]
