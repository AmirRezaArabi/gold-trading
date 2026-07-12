from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from core.exceptions import ApplicationError
from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsSellerOrAdmin

from apps.coupons.api.serializers import (
    CouponCreateSerializer,
    CouponSerializer,
    CouponUsageSerializer,
    CouponValidateSerializer,
)
from apps.coupons.models import Coupon
from apps.coupons.services.coupon_service import CouponService


class CouponViewSet(viewsets.ModelViewSet):
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return CouponCreateSerializer
        if self.action == "validate_coupon":
            return CouponValidateSerializer
        if self.action == "usages":
            return CouponUsageSerializer
        return CouponSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        if self.action == "validate_coupon":
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsSellerOrAdmin()]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.role in ("admin", "super_admin"):
            return Coupon.objects.select_related("seller").all()
        if user.is_authenticated and user.role == "seller":
            return Coupon.objects.select_related("seller").filter(seller=user)
        return Coupon.objects.select_related("seller").filter(is_active=True)

    def perform_create(self, serializer):
        service = CouponService()
        seller = None
        user = self.request.user
        if user.role == "seller":
            seller = user
        elif "seller" in serializer.validated_data:
            seller = serializer.validated_data.pop("seller")
        else:
            serializer.validated_data.pop("seller", None)
        service.create_coupon(seller=seller, **serializer.validated_data)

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
        self.perform_create(serializer)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = CouponService()
        coupon = service.update_coupon(
            coupon_id=str(instance.id),
            user=request.user,
            **serializer.validated_data,
        )
        output = CouponSerializer(coupon)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = CouponService()
        service.delete_coupon(coupon_id=str(instance.id), user=request.user)
        return Response(
            {"success": True, "data": "Coupon deleted."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="validate")
    def validate_coupon(self, request):
        serializer = CouponValidateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = CouponService()
        coupon = service.validate_coupon(
            code=serializer.validated_data["code"],
            user=request.user,
            subtotal=serializer.validated_data["subtotal"],
        )

        discount = service.calculate_discount(
            coupon=coupon,
            subtotal=serializer.validated_data["subtotal"],
        )

        return Response(
            {
                "success": True,
                "data": {
                    "coupon_code": coupon.code,
                    "description": coupon.description,
                    "discount_type": coupon.discount_type,
                    "discount_value": str(coupon.discount_value),
                    "discount_amount": str(discount),
                    "subtotal": str(serializer.validated_data["subtotal"]),
                    "total_after_discount": str(
                        serializer.validated_data["subtotal"] - discount
                    ),
                },
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["get"], url_path="usages")
    def usages(self, request, pk=None):
        instance = self.get_object()
        service = CouponService()
        usages = service.get_coupon_usages(str(instance.id))
        page = self.paginate_queryset(usages)
        if page is not None:
            serializer = CouponUsageSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = CouponUsageSerializer(usages, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )
