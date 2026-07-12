from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from core.exceptions import ApplicationError
from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin, IsCustomer

from apps.reviews.api.serializers import (
    ReviewCreateSerializer,
    ReviewDetailSerializer,
    ReviewListSerializer,
    ReviewReplySerializer,
)
from apps.reviews.models import Review, ReviewReply
from apps.reviews.services.review_service import ReviewService


class ReviewViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsPagination

    def get_service(self):
        return ReviewService()

    def get_serializer_class(self):
        if self.action == "create":
            return ReviewCreateSerializer
        if self.action == "list":
            return ReviewListSerializer
        return ReviewDetailSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        if self.action == "mark_helpful":
            return [AllowAny()]
        if self.action in ("destroy",):
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsCustomer()]

    def list(self, request):
        product_id = request.query_params.get("product_id")
        user_id = request.query_params.get("user_id")

        service = self.get_service()

        if product_id:
            from apps.products.models import Product

            try:
                product = Product.objects.get(pk=product_id)
            except Product.DoesNotExist:
                return Response(
                    {
                        "success": False,
                        "error": {"code": "not_found", "message": "Product not found."},
                    },
                    status=status.HTTP_404_NOT_FOUND,
                )
            queryset = service.get_product_reviews(product)
        elif user_id and request.user.is_authenticated and str(request.user.id) == str(user_id):
            queryset = service.get_user_reviews(request.user)
        else:
            queryset = Review.objects.filter(is_approved=True).order_by("-created_at")

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = ReviewListSerializer(page, many=True, context={"request": request})
            return self.get_paginated_response(serializer.data)
        serializer = ReviewListSerializer(queryset, many=True, context={"request": request})
        return Response({"success": True, "data": serializer.data})

    def retrieve(self, request, pk=None):
        service = self.get_service()
        try:
            review = service.get_review(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ReviewDetailSerializer(review, context={"request": request})
        return Response({"success": True, "data": serializer.data})

    def create(self, request):
        serializer = ReviewCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        product_id = data.pop("product_id")
        order_id = data.pop("order_id", None)

        from apps.products.models import Product

        product = Product.objects.get(pk=product_id)

        if order_id:
            data["order_id"] = order_id

        service = self.get_service()
        try:
            review = service.create_review(
                user=request.user,
                product=product,
                data=data,
            )
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        response_serializer = ReviewDetailSerializer(review, context={"request": request})
        return Response(
            {"success": True, "data": response_serializer.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, pk=None):
        service = self.get_service()
        try:
            review = service.get_review(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ReviewCreateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        try:
            review = service.update_review(
                review=review,
                user=request.user,
                data=serializer.validated_data,
            )
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        response_serializer = ReviewDetailSerializer(review, context={"request": request})
        return Response({"success": True, "data": response_serializer.data})

    def partial_update(self, request, pk=None):
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        service = self.get_service()
        try:
            review = service.get_review(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            service.delete_review(review, request.user)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"], url_path="mark-helpful")
    def mark_helpful(self, request, pk=None):
        service = self.get_service()
        try:
            helpful_count = service.mark_helpful(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response({"success": True, "data": {"helpful_count": helpful_count}})

    @action(detail=False, methods=["get"], url_path="my-reviews")
    def my_reviews(self, request):
        if not request.user.is_authenticated:
            return Response(
                {
                    "success": False,
                    "error": {"code": "authentication_required", "message": "Authentication is required."},
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )
        service = self.get_service()
        queryset = service.get_user_reviews(request.user)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = ReviewListSerializer(page, many=True, context={"request": request})
            return self.get_paginated_response(serializer.data)
        serializer = ReviewListSerializer(queryset, many=True, context={"request": request})
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        if not request.user.is_authenticated or request.user.role not in ("admin", "super_admin"):
            return Response(
                {
                    "success": False,
                    "error": {"code": "permission_denied", "message": "Admin permission required."},
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        service = self.get_service()
        try:
            review = service.get_review(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        review = service.approve_review(review)
        serializer = ReviewDetailSerializer(review, context={"request": request})
        return Response({"success": True, "data": serializer.data})

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        if not request.user.is_authenticated or request.user.role not in ("admin", "super_admin"):
            return Response(
                {
                    "success": False,
                    "error": {"code": "permission_denied", "message": "Admin permission required."},
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        service = self.get_service()
        try:
            review = service.get_review(pk)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        review = service.reject_review(review)
        serializer = ReviewDetailSerializer(review, context={"request": request})
        return Response({"success": True, "data": serializer.data})


class ReviewReplyViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ReviewReplySerializer

    def get_service(self):
        return ReviewService()

    def get_permissions(self):
        if self.action in ("list",):
            return [AllowAny()]
        return [IsAuthenticated()]

    def list(self, request):
        review_id = request.query_params.get("review_id")
        if not review_id:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "validation_error",
                        "message": "review_id query parameter is required.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = self.get_service()
        try:
            review = service.get_review(review_id)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        from apps.reviews.repositories.review_repository import ReviewReplyRepository

        repo = ReviewReplyRepository()
        replies = repo.get_by_review(review)
        serializer = ReviewReplySerializer(replies, many=True, context={"request": request})
        return Response({"success": True, "data": serializer.data})

    def create(self, request):
        review_id = request.data.get("review_id")
        comment = request.data.get("comment", "")

        if not review_id:
            return Response(
                {
                    "success": False,
                    "error": {
                        "code": "validation_error",
                        "message": "review_id is required.",
                    },
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = self.get_service()
        try:
            review = service.get_review(review_id)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": str(e)},
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            reply = service.add_reply(review, request.user, comment)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ReviewReplySerializer(reply, context={"request": request})
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_201_CREATED,
        )

    def destroy(self, request, pk=None):
        service = self.get_service()
        from apps.reviews.repositories.review_repository import ReviewReplyRepository

        repo = ReviewReplyRepository()
        reply = repo.get_by_id(pk)
        if not reply:
            return Response(
                {
                    "success": False,
                    "error": {"code": "not_found", "message": "Reply not found."},
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            service.delete_reply(reply, request.user)
        except Exception as e:
            return Response(
                {
                    "success": False,
                    "error": {"code": "validation_error", "message": str(e)},
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(status=status.HTTP_204_NO_CONTENT)
