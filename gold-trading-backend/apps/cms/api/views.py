from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from core.pagination import StandardResultsPagination
from core.permissions import IsAdmin

from apps.cms.api.serializers import (
    BannerCreateSerializer,
    BannerSerializer,
    FAQCreateSerializer,
    FAQSerializer,
    PageCreateSerializer,
    PagePublicSerializer,
    PageSerializer,
)
from apps.cms.models import Banner, FAQ, Page
from apps.cms.services.cms_service import BannerService, FAQService, PageService


class PageViewSet(viewsets.ModelViewSet):
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return PageCreateSerializer
        if self.action in ("public_list", "public_detail"):
            return PagePublicSerializer
        return PageSerializer

    def get_permissions(self):
        if self.action in ("public_list", "public_detail"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return Page.objects.all()
        return Page.objects.filter(is_published=True)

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
        service = PageService()
        page = service.create_page(**serializer.validated_data)
        output = PageSerializer(page)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = PageService()
        page = service.update_page(page_id=str(instance.id), **serializer.validated_data)
        output = PageSerializer(page)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = PageService()
        service.delete_page(page_id=str(instance.id))
        return Response(
            {"success": True, "data": "Page deleted."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], url_path="public", permission_classes=[AllowAny])
    def public_list(self, request):
        service = PageService()
        pages = service.get_pages(published_only=True)
        page = self.paginate_queryset(pages)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(pages, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], url_path="public/(?P<slug>[\\w-]+)", permission_classes=[AllowAny])
    def public_detail(self, request, slug=None):
        service = PageService()
        page = service.get_page_by_slug(slug)
        serializer = self.get_serializer(page)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"], url_path="publish")
    def publish(self, request, pk=None):
        instance = self.get_object()
        service = PageService()
        page = service.publish_page(page_id=str(instance.id))
        output = PageSerializer(page)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )


class BannerViewSet(viewsets.ModelViewSet):
    serializer_class = BannerSerializer
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return BannerCreateSerializer
        return BannerSerializer

    def get_permissions(self):
        if self.action in ("public_list", "public_by_position"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return Banner.objects.all()
        return Banner.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        position = request.query_params.get("position")
        if position:
            queryset = queryset.filter(position=position)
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
        service = BannerService()
        banner = service.create_banner(**serializer.validated_data)
        output = BannerSerializer(banner)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = BannerService()
        banner = service.update_banner(
            banner_id=str(instance.id), **serializer.validated_data
        )
        output = BannerSerializer(banner)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = BannerService()
        service.delete_banner(banner_id=str(instance.id))
        return Response(
            {"success": True, "data": "Banner deleted."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], url_path="public", permission_classes=[AllowAny])
    def public_list(self, request):
        service = BannerService()
        banners = service.get_banners(active_only=True)
        serializer = BannerSerializer(banners, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(
        detail=False,
        methods=["get"],
        url_path="public/(?P<position>[\\w_]+)",
        permission_classes=[AllowAny],
    )
    def public_by_position(self, request, position=None):
        service = BannerService()
        banners = service.get_banners_by_position(position)
        serializer = BannerSerializer(banners, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )


class FAQViewSet(viewsets.ModelViewSet):
    serializer_class = FAQSerializer
    pagination_class = StandardResultsPagination

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return FAQCreateSerializer
        return FAQSerializer

    def get_permissions(self):
        if self.action in ("public_list", "public_categories"):
            return [AllowAny()]
        return [IsAuthenticated(), IsAdmin()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in (
            "admin",
            "super_admin",
        ):
            return FAQ.objects.all()
        return FAQ.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        category = request.query_params.get("category")
        if category:
            queryset = queryset.filter(category__iexact=category)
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
        service = FAQService()
        faq = service.create_faq(**serializer.validated_data)
        output = FAQSerializer(faq)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        service = FAQService()
        faq = service.update_faq(faq_id=str(instance.id), **serializer.validated_data)
        output = FAQSerializer(faq)
        return Response(
            {"success": True, "data": output.data},
            status=status.HTTP_200_OK,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        service = FAQService()
        service.delete_faq(faq_id=str(instance.id))
        return Response(
            {"success": True, "data": "FAQ deleted."},
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["get"], url_path="public", permission_classes=[AllowAny])
    def public_list(self, request):
        service = FAQService()
        category = request.query_params.get("category")
        if category:
            faqs = service.get_faqs_by_category(category)
        else:
            faqs = service.get_faqs(active_only=True)
        page = self.paginate_queryset(faqs)
        if page is not None:
            serializer = FAQSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = FAQSerializer(faqs, many=True)
        return Response(
            {"success": True, "data": serializer.data},
            status=status.HTTP_200_OK,
        )

    @action(
        detail=False,
        methods=["get"],
        url_path="public/categories",
        permission_classes=[AllowAny],
    )
    def public_categories(self, request):
        service = FAQService()
        categories = service.get_categories()
        return Response(
            {"success": True, "data": categories},
            status=status.HTTP_200_OK,
        )
