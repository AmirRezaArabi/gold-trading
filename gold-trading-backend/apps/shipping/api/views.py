from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsSellerOrAdmin

from apps.shipping.api.serializers import (
    CalculateShippingSerializer,
    ShippingMethodCreateSerializer,
    ShippingMethodSerializer,
    ShippingQuoteSerializer,
    ShippingRateCreateSerializer,
    ShippingRateSerializer,
    ShippingZoneCreateSerializer,
    ShippingZoneSerializer,
)
from apps.shipping.services.shipping_service import (
    ShippingMethodService,
    ShippingRateService,
    ShippingZoneService,
)


class ShippingZoneViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingZoneSerializer
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ShippingZoneCreateSerializer
        return ShippingZoneSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "calculate"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return ShippingZone.objects.all()
        return ShippingZone.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = ShippingZoneService()
        zone = service.create_zone(**serializer.validated_data)
        output = ShippingZoneSerializer(zone)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = ShippingZoneService()
        zone = service.update_zone(zone_id=str(instance.id), **serializer.validated_data)
        output = ShippingZoneSerializer(zone)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = ShippingZoneService()
        service.delete_zone(zone_id=str(instance.id))
        return Response(
            {"success": True, "data": "Shipping zone deleted."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="calculate")
    def calculate(self, request):
        serializer = CalculateShippingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = ShippingRateService()
        quotes = service.get_shipping_quotes(
            country_code=serializer.validated_data["country_code"],
            weight_kg=serializer.validated_data.get("weight_kg"),
        )
        output = ShippingQuoteSerializer(quotes, many=True)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )


class ShippingMethodViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingMethodSerializer
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ShippingMethodCreateSerializer
        return ShippingMethodSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return ShippingMethod.objects.all()
        return ShippingMethod.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = ShippingMethodService()
        method = service.create_method(**serializer.validated_data)
        output = ShippingMethodSerializer(method)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = ShippingMethodService()
        method = service.update_method(
            method_id=str(instance.id), **serializer.validated_data
        )
        output = ShippingMethodSerializer(method)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = ShippingMethodService()
        service.delete_method(method_id=str(instance.id))
        return Response(
            {"success": True, "data": "Shipping method deleted."},
            status=status.HTTP_200_OK,
        )


class ShippingRateViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingRateSerializer
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ShippingRateCreateSerializer
        return ShippingRateSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        from apps.shipping.models import ShippingRate
        return ShippingRate.objects.select_related("zone", "method").all()

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        zone_id = request.query_params.get("zone_id")
        if zone_id:
            queryset = queryset.filter(zone_id=zone_id)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = ShippingRateService()
        rate = service.create_rate(**serializer.validated_data)
        output = ShippingRateSerializer(rate)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = ShippingRateService()
        rate = service.update_rate(
            rate_id=str(instance.id), **serializer.validated_data
        )
        output = ShippingRateSerializer(rate)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = ShippingRateService()
        service.delete_rate(rate_id=str(instance.id))
        return Response(
            {"success": True, "data": "Shipping rate deleted."},
            status=status.HTTP_200_OK,
        )
