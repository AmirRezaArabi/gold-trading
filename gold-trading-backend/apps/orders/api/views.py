from decimal import Decimal

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.exceptions import ApplicationError
from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsSellerOrAdmin

from apps.orders.api.serializers import (
    OrderCreateSerializer,
    OrderDetailSerializer,
    OrderListSerializer,
    OrderStatusUpdateSerializer,
    PaymentSerializer,
)
from apps.orders.models import Order, Payment
from apps.orders.services.order_service import OrderService


class OrderViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_service(self):
        return OrderService()

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        if self.action in ("list",):
            return OrderListSerializer
        return OrderDetailSerializer

    def list(self, request):
        service = self.get_service()
        if request.user.role in ("admin", "super_admin"):
            queryset = service.get_all_orders()
        else:
            queryset = service.get_customer_orders(
                request.user,
                status=request.query_params.get("status"),
                search=request.query_params.get("search"),
            )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = OrderListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = OrderListSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    def retrieve(self, request, pk=None):
        service = self.get_service()
        try:
            order = service.get_order_details(pk, request.user)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": serializer.data})

    def create(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = self.get_service()
        try:
            order = service.create_order(request.user, serializer.validated_data)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        response_serializer = OrderDetailSerializer(order)
        return Response(
            {"success": True, "data": response_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel(self, request, pk=None):
        service = self.get_service()
        reason = request.data.get("reason", "")
        try:
            order = service.cancel_order(request.user, pk, reason)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": serializer.data})


class CustomerOrderViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_service(self):
        return OrderService()

    @action(detail=False, methods=["get"], url_path="my-orders")
    def my_orders(self, request):
        service = self.get_service()
        queryset = service.get_customer_orders(
            request.user,
            status=request.query_params.get("status"),
            search=request.query_params.get("search"),
        )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = OrderListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = OrderListSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["get"], url_path="my-orders-detail")
    def my_order_detail(self, request, pk=None):
        service = self.get_service()
        try:
            order = service.get_order_details(pk, request.user)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        if order.user != request.user:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "not_found",
                        "message": "Order not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="my-orders-cancel")
    def my_order_cancel(self, request, pk=None):
        service = self.get_service()
        reason = request.data.get("reason", "")
        try:
            order = service.cancel_order(request.user, pk, reason)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": serializer.data})


class SellerOrderViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsSellerOrAdmin]
    pagination_class = StandardResultsPagination

    def get_service(self):
        return OrderService()

    @action(detail=False, methods=["get"], url_path="seller-orders")
    def seller_orders(self, request):
        service = self.get_service()
        queryset = service.get_seller_orders(
            request.user,
            status=request.query_params.get("status"),
        )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = OrderListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = OrderListSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["get"], url_path="seller-order-detail")
    def seller_order_detail(self, request, pk=None):
        service = self.get_service()
        try:
            order = service.get_order_details(pk, request.user)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": serializer.data})


class OrderStatusUpdateView(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsSellerOrAdmin]
    serializer_class = OrderStatusUpdateSerializer

    def get_service(self):
        return OrderService()

    @action(detail=True, methods=["post"], url_path="update-status")
    def update_status(self, request, pk=None):
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service = self.get_service()
        try:
            order = service.update_status(
                order_id=pk,
                new_status=serializer.validated_data["status"],
                note=serializer.validated_data.get("note", ""),
                changed_by=request.user,
            )
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        from apps.orders.api.serializers import OrderDetailSerializer
        response_serializer = OrderDetailSerializer(order)
        return Response({"success": True, "data": response_serializer.data})


class PaymentViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_service(self):
        return OrderService()

    @action(detail=True, methods=["post"], url_path="process-payment")
    def process_payment(self, request, pk=None):
        amount = request.data.get("amount")
        method = request.data.get("method")
        transaction_id = request.data.get("transaction_id")
        gateway_response = request.data.get("gateway_response")

        if not amount or not method:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "validation_error",
                        "message": "Amount and method are required.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = self.get_service()
        try:
            payment = service.process_payment(
                order_id=pk,
                amount=Decimal(str(amount)),
                method=method,
                transaction_id=transaction_id,
                gateway_response=gateway_response,
            )
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        response_serializer = PaymentSerializer(payment)
        return Response(
            {"success": True, "data": response_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["get"], url_path="order-payments")
    def order_payments(self, request):
        order_id = request.query_params.get("order_id")
        if not order_id:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "validation_error",
                        "message": "order_id query parameter is required.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        payments = Payment.objects.filter(order_id=order_id)
        serializer = PaymentSerializer(payments, many=True)
        return Response({"success": True, "data": serializer.data})
