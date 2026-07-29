from decimal import Decimal

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from core.exceptions import ApplicationError, NotFoundError, ValidationError as AppValidationError
from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsSeller, IsSellerOrAdmin

from apps.gold.api.serializers import (
    AdjustBalanceSerializer,
    AdjustmentLogSerializer,
    BuyGoldCalculateSerializer,
    BuyGoldGramSerializer,
    BuyGoldWithCashSerializer,
    ExchangeRateSerializer,
    FreezeWalletSerializer,
    GoldExchangeSerializer,
    GoldGramOrderSerializer,
    GoldInventorySerializer,
    GoldPriceCreateSerializer,
    GoldPriceSerializer,
    GoldTradeSerializer,
    GoldWalletSerializer,
    GoldWalletTransactionSerializer,
    SellGoldCalculateSerializer,
    SellGoldForCashSerializer,
    SellGoldGramSerializer,
)
from apps.gold.models import (
    AdjustmentLog,
    GoldExchange,
    GoldGramOrder,
    GoldInventory,
    GoldPrice,
    GoldTrade,
    GoldWallet,
    GoldWalletTransaction,
)
from apps.gold.services.gold_service import GoldService


class GoldPriceViewSet(viewsets.ModelViewSet):
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return GoldPriceCreateSerializer
        return GoldPriceSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "current_price"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return GoldPrice.objects.all()
        return GoldPrice.objects.filter(is_active=True)

    @action(detail=False, methods=["get"], url_path="current", permission_classes=[AllowAny])
    def current_price(self, request):
        price = GoldService.get_current_price()
        serializer = GoldPriceSerializer(price)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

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
        price = GoldService.update_price(
            price_per_gram=serializer.validated_data["price_per_gram"],
            currency=serializer.validated_data.get("currency", "USD"),
            source=serializer.validated_data.get("source", "admin"),
            user=request.user,
        )
        output = GoldPriceSerializer(price)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        price = GoldService.update_price(
            price_per_gram=serializer.validated_data.get(
                "price_per_gram", instance.price_per_gram
            ),
            currency=serializer.validated_data.get("currency", instance.currency),
            source=serializer.validated_data.get("source", instance.source),
            user=request.user,
        )
        output = GoldPriceSerializer(price)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )


class GoldInventoryViewSet(viewsets.ModelViewSet):
    serializer_class = GoldInventorySerializer
    permission_classes = [IsAuthenticated, IsSellerOrAdmin]
    pagination_class = StandardResultsPagination

    def get_queryset(self):
        if self.request.user.role in ("admin", "super_admin"):
            return GoldInventory.objects.select_related("seller").all()
        return GoldInventory.objects.filter(seller=self.request.user)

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
        seller = request.user
        if request.user.role in ("admin", "super_admin"):
            seller_id = serializer.validated_data.get("seller")
            if seller_id:
                from apps.authentication.models import User
                seller = User.objects.get(pk=seller_id)
        inventory = GoldService.update_inventory(
            seller=seller,
            total_grams=serializer.validated_data["total_grams"],
        )
        output = GoldInventorySerializer(inventory)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        total_grams = serializer.validated_data.get(
            "total_grams", instance.total_grams
        )
        inventory = GoldService.update_inventory(
            seller=instance.seller,
            total_grams=total_grams,
        )
        output = GoldInventorySerializer(inventory)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )


class GoldWalletViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action == "buy_grams":
            return BuyGoldGramSerializer
        if self.action == "sell_grams":
            return SellGoldGramSerializer
        if self.action == "history":
            return GoldWalletTransactionSerializer
        if self.action == "buy_with_cash":
            return BuyGoldWithCashSerializer
        if self.action == "sell_for_cash":
            return SellGoldForCashSerializer
        return GoldWalletSerializer

    @action(detail=False, methods=["get"], url_path="balance")
    def balance(self, request):
        wallet = GoldService.get_wallet_balance(request.user)
        serializer = GoldWalletSerializer(wallet)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="buy-grams")
    def buy_grams(self, request):
        serializer = BuyGoldGramSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        from apps.authentication.models import User
        seller = User.objects.get(pk=serializer.validated_data["seller_id"])
        transaction = GoldService.buy_gold_grams(
            buyer=request.user,
            seller=seller,
            quantity_grams=serializer.validated_data["quantity_grams"],
        )
        output = GoldWalletTransactionSerializer(transaction)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["post"], url_path="sell-grams")
    def sell_grams(self, request):
        serializer = SellGoldGramSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        from apps.authentication.models import User
        seller = User.objects.get(pk=serializer.validated_data["seller_id"])
        transaction = GoldService.sell_gold_grams(
            buyer=request.user,
            seller=seller,
            quantity_grams=serializer.validated_data["quantity_grams"],
        )
        output = GoldWalletTransactionSerializer(transaction)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["get"], url_path="history")
    def history(self, request):
        transactions = GoldService.get_transaction_history(request.user)
        page = self.paginate_queryset(transactions)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(transactions, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="buy-with-cash")
    def buy_with_cash(self, request):
        serializer = BuyGoldWithCashSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = GoldService.buy_with_cash(
                user=request.user,
                amount_irr=serializer.validated_data.get("amount_irr"),
                grams=serializer.validated_data.get("grams"),
            )
        except ApplicationError as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": e.code, "message": str(e)},
                },
                status=getattr(e, "status_code", status.HTTP_400_BAD_REQUEST),
            )
        return Response(
            {"success": True, "data": result},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="sell-for-cash")
    def sell_for_cash(self, request):
        serializer = SellGoldForCashSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = GoldService.sell_for_cash(
                user=request.user,
                grams=serializer.validated_data["grams"],
                keep_minimum_balance=serializer.validated_data.get("keep_minimum_balance", False),
            )
        except ApplicationError as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": e.code, "message": str(e)},
                },
                status=getattr(e, "status_code", status.HTTP_400_BAD_REQUEST),
            )
        return Response(
            {"success": True, "data": result},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="buy-preview")
    def buy_preview(self, request):
        serializer = BuyGoldCalculateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = GoldService.calculate_buy_preview(
                user=request.user,
                amount_irr=serializer.validated_data.get("amount_irr"),
                grams=serializer.validated_data.get("grams"),
            )
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 400),
            )
        return Response({"success": True, "data": result}, status=200)

    @action(detail=False, methods=["post"], url_path="sell-preview")
    def sell_preview(self, request):
        serializer = SellGoldCalculateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = GoldService.calculate_sell_preview(
                user=request.user,
                grams=serializer.validated_data["grams"],
            )
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 400),
            )
        return Response({"success": True, "data": result}, status=200)


class GoldExchangeViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = GoldExchangeSerializer

    @action(detail=False, methods=["get"], url_path="rate")
    def rate(self, request):
        try:
            rate = GoldService.get_exchange_rate()
            serializer = ExchangeRateSerializer(rate)
            return Response({"success": True, "data": serializer.data}, status=200)
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 503),
            )


class AdminGoldViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsAdmin]
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action == "adjust_balance":
            return AdjustBalanceSerializer
        if self.action == "freeze_wallet":
            return FreezeWalletSerializer
        if self.action == "unfreeze_wallet":
            return FreezeWalletSerializer
        return None

    @action(detail=False, methods=["get"], url_path="dashboard")
    def dashboard(self, request):
        data = GoldService.get_admin_dashboard()
        return Response({"success": True, "data": data}, status=200)

    @action(detail=False, methods=["get"], url_path="wallets")
    def wallets(self, request):
        wallets = GoldService.get_all_customer_wallets()
        page = self.paginate_queryset(wallets)
        if page is not None:
            serializer = GoldWalletSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = GoldWalletSerializer(wallets, many=True)
        return Response({"success": True, "data": serializer.data}, status=200)

    @action(detail=False, methods=["get"], url_path="trades")
    def trades(self, request):
        trades = GoldTrade.objects.select_related("user").all()
        page = self.paginate_queryset(trades)
        if page is not None:
            serializer = GoldTradeSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = GoldTradeSerializer(trades, many=True)
        return Response({"success": True, "data": serializer.data}, status=200)

    @action(detail=False, methods=["get"], url_path="adjustment-logs")
    def adjustment_logs(self, request):
        logs = GoldService.get_adjustment_logs()
        page = self.paginate_queryset(logs)
        if page is not None:
            serializer = AdjustmentLogSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = AdjustmentLogSerializer(logs, many=True)
        return Response({"success": True, "data": serializer.data}, status=200)

    @action(detail=False, methods=["post"], url_path="freeze-wallet")
    def freeze_wallet(self, request):
        serializer = FreezeWalletSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            wallet = GoldService.freeze_wallet(
                user_id=serializer.validated_data["user_id"],
                admin_user=request.user,
                reason=serializer.validated_data.get("reason", ""),
            )
            output = GoldWalletSerializer(wallet)
            return Response({"success": True, "data": output.data}, status=200)
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 400),
            )

    @action(detail=False, methods=["post"], url_path="unfreeze-wallet")
    def unfreeze_wallet(self, request):
        serializer = FreezeWalletSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            wallet = GoldService.unfreeze_wallet(
                user_id=serializer.validated_data["user_id"],
                admin_user=request.user,
                reason=serializer.validated_data.get("reason", ""),
            )
            output = GoldWalletSerializer(wallet)
            return Response({"success": True, "data": output.data}, status=200)
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 400),
            )

    @action(detail=False, methods=["post"], url_path="adjust-balance")
    def adjust_balance(self, request):
        serializer = AdjustBalanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            result = GoldService.adjust_balance(
                user_id=serializer.validated_data["user_id"],
                amount=serializer.validated_data["amount"],
                adjustment_type=serializer.validated_data["adjustment_type"],
                reason=serializer.validated_data["reason"],
                admin_user=request.user,
            )
            output = GoldWalletSerializer(result) if hasattr(result, 'balance_grams') else GoldInventorySerializer(result)
            return Response({"success": True, "data": output.data}, status=200)
        except ApplicationError as e:
            return Response(
                {"success": False, "error": {"code": e.code, "message": str(e)}},
                status=getattr(e, "status_code", 400),
            )


class GoldGramOrderViewSet(viewsets.ModelViewSet):
    serializer_class = GoldGramOrderSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_queryset(self):
        if self.request.user.role in ("admin", "super_admin"):
            return GoldGramOrder.objects.select_related(
                "user", "store", "product"
            ).all()
        if self.request.user.role == "seller":
            return GoldGramOrder.objects.filter(
                store__seller=self.request.user
            ).select_related("user", "store", "product")
        return GoldGramOrder.objects.filter(
            user=self.request.user
        ).select_related("user", "store", "product")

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
