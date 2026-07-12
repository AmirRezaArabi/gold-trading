from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.search.api.views import SearchViewSet

router = DefaultRouter()
router.register(r"", SearchViewSet, basename="search")

urlpatterns = [
    path("", include(router.urls)),
]
