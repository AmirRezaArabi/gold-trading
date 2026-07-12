from datetime import datetime

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin

from apps.analytics.api.serializers import (
    AdminDashboardSerializer,
    PlatformAnalyticsSerializer,
    ProductAnalyticsResponseSerializer,
    ProductAnalyticsSerializer,
    SellerAnalyticsSerializer,
    SellerDashboardSerializer,
)
from apps.analytics.models import PlatformAnalytics, ProductAnalytics, SellerAnalytics
from apps.analytics.services.analytics_service import AnalyticsService


class SellerAnalyticsViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SellerAnalyticsSerializer

    def get_service(self):
        return AnalyticsService()

    @action(detail=False, methods=["get"], url_path="my-dashboard")
    def my_dashboard(self, request):
        service = self.get_service()
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if start_date:
            start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        if end_date:
            end_date = datetime.strptime(end_date, "%Y-%m-%d").date()

        data = service.get_seller_dashboard(
            request.user,
            start_date=start_date,
            end_date=end_date,
        )
        serializer = SellerDashboardSerializer(data)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="my-analytics")
    def my_analytics(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        queryset = SellerAnalytics.objects.filter(seller=request.user)

        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        serializer = SellerAnalyticsSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="product/(?P<product_id>[^/.]+)")
    def product_analytics(self, request, product_id=None):
        service = self.get_service()
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if start_date:
            start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        if end_date:
            end_date = datetime.strptime(end_date, "%Y-%m-%d").date()

        from apps.products.models import Product
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Product not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        data = service.get_product_analytics(
            product,
            start_date=start_date,
            end_date=end_date,
        )
        serializer = ProductAnalyticsResponseSerializer(data)
        return Response({"success": True, "data": serializer.data})


class AdminAnalyticsViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_service(self):
        return AnalyticsService()

    @action(detail=False, methods=["get"], url_path="dashboard")
    def dashboard(self, request):
        service = self.get_service()
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if start_date:
            start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        if end_date:
            end_date = datetime.strptime(end_date, "%Y-%m-%d").date()

        data = service.get_admin_dashboard(
            start_date=start_date,
            end_date=end_date,
        )
        serializer = AdminDashboardSerializer(data)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="platform")
    def platform_analytics(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        queryset = PlatformAnalytics.objects.all()

        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        serializer = PlatformAnalyticsSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="sellers")
    def seller_analytics(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        seller_id = request.query_params.get("seller_id")

        queryset = SellerAnalytics.objects.all()

        if seller_id:
            queryset = queryset.filter(seller_id=seller_id)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        serializer = SellerAnalyticsSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="products")
    def product_analytics(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        product_id = request.query_params.get("product_id")

        queryset = ProductAnalytics.objects.select_related("product")

        if product_id:
            queryset = queryset.filter(product_id=product_id)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        serializer = ProductAnalyticsSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["post"], url_path="update-daily")
    def update_daily(self, request):
        service = self.get_service()
        service.update_daily_platform_analytics()
        return Response(
            {"success": True, "data": {"message": "Daily platform analytics updated successfully."}}
        )


class ProductAnalyticsViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    @action(detail=False, methods=["get"], url_path="summary")
    def summary(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        queryset = ProductAnalytics.objects.select_related("product")

        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = ProductAnalyticsSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = ProductAnalyticsSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="detail/(?P<product_id>[^/.]+)")
    def detail(self, request, product_id=None):
        service = AnalyticsService()
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if start_date:
            start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        if end_date:
            end_date = datetime.strptime(end_date, "%Y-%m-%d").date()

        from apps.products.models import Product
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Product not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )

        data = service.get_product_analytics(
            product,
            start_date=start_date,
            end_date=end_date,
        )
        serializer = ProductAnalyticsResponseSerializer(data)
        return Response({"success": True, "data": serializer.data})
