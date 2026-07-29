from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("apps.authentication.api.urls")),
    path("api/v1/users/", include("apps.users.api.urls")),
    path("api/v1/sellers/", include("apps.sellers.api.urls")),
    path("api/v1/products/", include("apps.products.api.urls")),
    path("api/v1/gold/", include("apps.gold.api.urls")),
    path("api/v1/orders/", include("apps.orders.api.urls")),
    path("api/v1/wallets/", include("apps.wallets.api.urls")),
    path("api/v1/reviews/", include("apps.reviews.api.urls")),
    path("api/v1/notifications/", include("apps.notifications.api.urls")),
    path("api/v1/coupons/", include("apps.coupons.api.urls")),
    path("api/v1/shipping/", include("apps.shipping.api.urls")),
    path("api/v1/cms/", include("apps.cms.api.urls")),
    path("api/v1/analytics/", include("apps.analytics.api.urls")),
    path("api/v1/search/", include("apps.search.api.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
