from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.reviews.api.views import ReviewReplyViewSet, ReviewViewSet

app_name = "reviews"

router = DefaultRouter()
router.register(r"", ReviewViewSet, basename="review")
router.register(r"replies", ReviewReplyViewSet, basename="review-reply")

urlpatterns = [
    path("", include(router.urls)),
]
