from rest_framework.routers import DefaultRouter

from apps.cms.api.views import BannerViewSet, FAQViewSet, PageViewSet

app_name = "cms"

router = DefaultRouter()
router.register(r"pages", PageViewSet, basename="page")
router.register(r"banners", BannerViewSet, basename="banner")
router.register(r"faqs", FAQViewSet, basename="faq")

urlpatterns = router.urls
