from decimal import Decimal
from django.utils.timezone import now

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from core.exceptions import ApplicationError
from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsCustomer

from apps.wallets.api.serializers import (
    CartItemAddSerializer,
    CartItemSerializer,
    CartItemUpdateSerializer,
    CartSerializer,
    DepositRequestCreateSerializer,
    DepositRequestSerializer,
    WalletDepositSerializer,
    WalletSerializer,
    WalletTransactionSerializer,
    WalletTransferSerializer,
    WalletWithdrawSerializer,
    WithdrawalRequestAdminSerializer,
    WithdrawalRequestCreateSerializer,
    WithdrawalRequestSerializer,
)
from apps.wallets.models import DepositRequest, Wallet, WithdrawalRequest
from apps.wallets.services.wallet_service import CartService, WalletService


class AdminWalletViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsPagination

    @action(detail=False, methods=["get"], url_path="deposits")
    def list_deposits(self, request):
        queryset = DepositRequest.objects.select_related("user").all()
        status_filter = request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        queryset = queryset.order_by("-created_at")
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = DepositRequestSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = DepositRequestSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="confirm-deposit")
    def confirm_deposit(self, request, pk=None):
        deposit = DepositRequest.objects.filter(id=pk).first()
        if not deposit:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Deposit request not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        if deposit.status != "pending":
            return Response(
                {"success": False, "error": {"code": "invalid_status", "message": "Only pending deposits can be confirmed."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        service = WalletService()
        service.deposit(
            user=deposit.user,
            amount=deposit.amount,
            description=f"Deposit request #{deposit.id} confirmed",
        )
        deposit.status = "paid"
        deposit.save(update_fields=["status"])
        serializer = DepositRequestSerializer(deposit)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="cancel-deposit")
    def cancel_deposit(self, request, pk=None):
        deposit = DepositRequest.objects.filter(id=pk).first()
        if not deposit:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Deposit request not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        if deposit.status != "pending":
            return Response(
                {"success": False, "error": {"code": "invalid_status", "message": "Only pending deposits can be cancelled."}},
                status=status.HTTP_400_BAD_REQUEST,
            )
        deposit.status = "cancelled"
        deposit.save(update_fields=["status"])
        serializer = DepositRequestSerializer(deposit)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["get"], url_path="withdrawals")
    def list_withdrawals(self, request):
        queryset = WithdrawalRequest.objects.select_related("user", "processed_by").all()
        status_filter = request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        queryset = queryset.order_by("-created_at")
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = WithdrawalRequestSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = WithdrawalRequestSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="process-withdrawal")
    def process_withdrawal(self, request, pk=None):
        withdrawal = WithdrawalRequest.objects.filter(id=pk).first()
        if not withdrawal:
            return Response(
                {"success": False, "error": {"code": "not_found", "message": "Withdrawal request not found."}},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = WithdrawalRequestAdminSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        action_value = serializer.validated_data["action"]
        service = WalletService()

        if action_value == "approve":
            if withdrawal.status != "pending":
                return Response(
                    {"success": False, "error": {"code": "invalid_status", "message": "Only pending withdrawals can be approved."}},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            withdrawal.status = "approved"
            withdrawal.processed_by = request.user
            withdrawal.processed_at = now()
            withdrawal.save(update_fields=["status", "processed_by", "processed_at"])
        elif action_value == "reject":
            if withdrawal.status not in ("pending", "approved"):
                return Response(
                    {"success": False, "error": {"code": "invalid_status", "message": "This withdrawal cannot be rejected."}},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            rejection_reason = serializer.validated_data.get("rejection_reason", "")
            withdrawal.status = "rejected"
            withdrawal.rejection_reason = rejection_reason
            withdrawal.processed_by = request.user
            withdrawal.processed_at = now()
            withdrawal.save(update_fields=["status", "rejection_reason", "processed_by", "processed_at"])
            service.refund_withdrawal_hold(withdrawal)

        out_serializer = WithdrawalRequestSerializer(withdrawal)
        return Response({"success": True, "data": out_serializer.data})


class WalletViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_wallet_service(self):
        return WalletService()

    @action(detail=False, methods=["get"])
    def balance(self, request):
        service = self.get_wallet_service()
        data = service.get_balance(request.user)
        return Response({"success": True, "data": data})

    @action(detail=False, methods=["post"])
    def deposit(self, request):
        serializer = WalletDepositSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_wallet_service()
        wallet = service.deposit(
            user=request.user,
            amount=serializer.validated_data["amount"],
            description=serializer.validated_data.get("description", "Deposit"),
            reference_id=serializer.validated_data.get("reference_id"),
        )

        return Response(
            {
                "success": True,
                "data": {
                    "balance": str(wallet.balance),
                    "currency": wallet.currency,
                },
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"])
    def withdraw(self, request):
        serializer = WalletWithdrawSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_wallet_service()
        wallet = service.withdraw(
            user=request.user,
            amount=serializer.validated_data["amount"],
            description=serializer.validated_data.get("description", "Withdrawal"),
            reference_id=serializer.validated_data.get("reference_id"),
        )

        return Response(
            {
                "success": True,
                "data": {
                    "balance": str(wallet.balance),
                    "currency": wallet.currency,
                },
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"])
    def transfer(self, request):
        serializer = WalletTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        from django.contrib.auth import get_user_model

        User = get_user_model()
        try:
            receiver = User.objects.get(id=serializer.validated_data["receiver_id"])
        except User.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "not_found",
                        "message": "Receiver not found.",
                    },
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        service = self.get_wallet_service()
        result = service.transfer(
            sender_user=request.user,
            receiver_user=receiver,
            amount=serializer.validated_data["amount"],
            description=serializer.validated_data.get("description", "Transfer"),
        )

        return Response(
            {"success": True, "data": result},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"])
    def transactions(self, request):
        transaction_type = request.query_params.get("transaction_type")
        service = self.get_wallet_service()
        transactions = service.get_transactions(
            request.user, transaction_type=transaction_type
        )

        page = self.paginate_queryset(transactions)
        if page is not None:
            serializer = WalletTransactionSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = WalletTransactionSerializer(transactions, many=True)
        return Response({"success": True, "data": serializer.data})


class CartViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_cart_service(self):
        return CartService()

    @action(detail=False, methods=["get"], url_path="get-cart")
    def get_cart(self, request):
        service = self.get_cart_service()
        data = service.get_cart(request.user)
        return Response({"success": True, "data": data})

    @action(detail=False, methods=["post"], url_path="add-item")
    def add_item(self, request):
        serializer = CartItemAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        from apps.products.models import Product

        product = Product.objects.get(
            id=serializer.validated_data["product_id"], is_active=True
        )

        service = self.get_cart_service()
        data = service.add_item(
            user=request.user,
            product=product,
            quantity=serializer.validated_data["quantity"],
            weight_grams=serializer.validated_data.get("weight_grams"),
            custom_price=serializer.validated_data.get("custom_price"),
        )

        return Response(
            {"success": True, "data": data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["put", "patch"], url_path="update-item")
    def update_item(self, request, pk=None):
        serializer = CartItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_cart_service()
        data = service.update_item(
            user=request.user,
            item_id=str(pk),
            quantity=serializer.validated_data.get("quantity"),
            weight_grams=serializer.validated_data.get("weight_grams"),
            custom_price=serializer.validated_data.get("custom_price"),
        )

        return Response({"success": True, "data": data})

    @action(detail=True, methods=["delete"], url_path="remove-item")
    def remove_item(self, request, pk=None):
        service = self.get_cart_service()
        service.remove_item(request.user, str(pk))
        return Response(
            {"success": True, "message": "Item removed from cart."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["delete"], url_path="clear-cart")
    def clear_cart(self, request):
        service = self.get_cart_service()
        service.clear_cart(request.user)
        return Response(
            {"success": True, "message": "Cart cleared."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], url_path="checkout-summary")
    def checkout_summary(self, request):
        service = self.get_cart_service()
        summary = service.get_cart_summary(request.user)

        return Response(
            {
                "success": True,
                "data": {
                    "item_count": summary.item_count,
                    "subtotal": str(summary.subtotal),
                    "total": str(summary.total),
                    "currency": "USD",
                    "items": [
                        {
                            "cart_item_id": item.cart_item_id,
                            "product_id": item.product_id,
                            "product_title": item.product_title,
                            "quantity": str(item.quantity),
                            "weight_grams": (
                                str(item.weight_grams) if item.weight_grams else None
                            ),
                            "unit_price": str(item.unit_price),
                            "line_total": str(item.line_total),
                            "is_gold_by_gram": item.is_gold_by_gram,
                        }
                        for item in summary.items
                    ],
                },
            }
        )


class DepositRequestViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_queryset(self):
        return DepositRequest.objects.filter(user=self.request.user)

    @action(detail=False, methods=["get"], url_path="list")
    def list_deposits(self, request):
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = DepositRequestSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = DepositRequestSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["post"], url_path="create")
    def create_deposit(self, request):
        serializer = DepositRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        deposit = DepositRequest.objects.create(
            user=request.user,
            amount=serializer.validated_data["amount"],
            payment_method=serializer.validated_data["payment_method"],
            description=serializer.validated_data.get("description", ""),
        )

        out_serializer = DepositRequestSerializer(deposit)
        return Response(
            {"success": True, "data": out_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get"], url_path="detail")
    def detail_deposit(self, request, pk=None):
        deposit = self.get_object()
        serializer = DepositRequestSerializer(deposit)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel_deposit(self, request, pk=None):
        deposit = self.get_object()
        if deposit.status != "pending":
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "invalid_status",
                        "message": "Only pending deposits can be cancelled.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        deposit.status = "cancelled"
        deposit.save(update_fields=["status"])
        serializer = DepositRequestSerializer(deposit)
        return Response({"success": True, "data": serializer.data})


class WithdrawalRequestViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_queryset(self):
        return WithdrawalRequest.objects.filter(user=self.request.user)

    @action(detail=False, methods=["get"], url_path="list")
    def list_withdrawals(self, request):
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = WithdrawalRequestSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = WithdrawalRequestSerializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data})

    @action(detail=False, methods=["post"], url_path="create")
    def create_withdrawal(self, request):
        serializer = WithdrawalRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = WalletService()
        try:
            withdrawal = service.create_withdrawal_request(
                user=request.user,
                amount=serializer.validated_data["amount"],
                bank_account_id=serializer.validated_data["bank_account_id"],
                description=serializer.validated_data.get("description", ""),
            )
        except ApplicationError as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": e.code, "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        out_serializer = WithdrawalRequestSerializer(withdrawal)
        return Response(
            {"success": True, "data": out_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get"], url_path="detail")
    def detail_withdrawal(self, request, pk=None):
        withdrawal = self.get_object()
        serializer = WithdrawalRequestSerializer(withdrawal)
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="cancel")
    def cancel_withdrawal(self, request, pk=None):
        withdrawal = self.get_object()
        if withdrawal.status not in ("pending", "approved"):
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "invalid_status",
                        "message": "This withdrawal cannot be cancelled.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        withdrawal.status = "cancelled"
        # If previously approved, refund the hold
        if withdrawal.status == "approved":
            service = WalletService()
            service.refund_withdrawal_hold(withdrawal)
        withdrawal.save(update_fields=["status"])
        serializer = WithdrawalRequestSerializer(withdrawal)
        return Response({"success": True, "data": serializer.data})
