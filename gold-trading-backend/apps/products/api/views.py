from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from core.pagination import StandardResultsPagination
from core.permissions import IsSellerOrAdmin, IsStoreOwner
from core.exceptions import NotFoundError
from apps.products.api.filters import ProductFilter
from apps.products.api.serializers import (
    BrandSerializer,
    CategorySerializer,
    CategoryTreeSerializer,
    ProductCreateUpdateSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)
from apps.products.models import Brand, Category, Product


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True).order_by("tree_id", "lft", "sort_order")
    pagination_class = None
    permission_classes = [AllowAny]

    def get_serializer_class(self):
        if self.action == 'tree':
            return CategoryTreeSerializer
        return CategorySerializer

    def get_queryset(self):
        queryset = Category.objects.filter(is_active=True)
        parent_id = self.request.query_params.get("parent")
        if parent_id:
            queryset = queryset.filter(parent_id=parent_id)
        else:
            queryset = queryset.filter(parent__isnull=True)
        return queryset

    def retrieve(self, request, *args, **kwargs):
        try:
            return super().retrieve(request, *args, **kwargs)
        except Exception:
            from rest_framework.generics import get_object_or_404
            return self._get_by_slug_or_id(request, kwargs)

    def _get_by_slug_or_id(self, request, kwargs):
        identifier = kwargs.get('pk')
        try:
            int(identifier)
            obj = self.queryset.get(pk=identifier)
        except (ValueError, TypeError):
            obj = self.queryset.get(slug=identifier)
        serializer = self.get_serializer(obj)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def tree(self, request):
        qs = self.get_queryset().prefetch_related("children")
        serializer = self.get_serializer(qs, many=True)
        return self._build_tree(serializer.data)

    def _build_tree(self, nodes):
        tree = []
        for node in nodes:
            item = dict(node)
            children = Category.objects.filter(parent_id=node.get("id"))
            if children:
                items = CategorySerializer(children, many=True, context=self.get_serializer_context()).data
                item["children"] = self._build_tree2(Category.objects.filter(parent_id=node["id"]), context=self.get_serializer_context())
            else:
                item["children"] = []
            tree.append(item)
        return tree

    def _build_tree2(self, categories, context):
        data = []
        for cat in categories:
            item = CategorySerializer(cat, context=context).data
            child_cats = cat.children.filter(is_active=True)
            item["children"] = self._build_tree2(child_cats) if child_cats.exists() else []
            data.append(item)
        return data

    @retrieve.mutable
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.filter(is_active=True)
    serializer_class = BrandSerializer
    pagination_class = None
    permission_classes = [AllowAny]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("store", "category", "brand").prefetch_related(
        "images", "videos", "variants", "variants__product"
    )
    pagination_class = StandardResultsPagination
    filterset_class = ProductFilter
    search_fields = ["title", "description"]

    def get_serializer_class(self):
        if self.action == "list":
            return ProductListSerializer
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductCreateUpdateSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            self.permission_classes = [IsSellerOrAdmin]
        elif self.action in ("list", "retrieve", "featured", "by_category", "by_store", "by_seller"):
            self.permission_classes = [AllowAny]
        else:
            self.permission_classes = [AllowAny]
        return super().get_permissions()

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if self.action in ("list", "retrieve", "featured", "by_category", "by_store"):
            qs = qs.filter(is_active=True)
            exclude_self = self.request.query_params.get("exclude")
            if exclude_self:
                try:
                    from uuid import UUID
                    qs = qs.exclude(pk=UUID(exclude_self))
                except ValueError:
                    pass
            return qs
        if not user.is_authenticated:
            return qs.filter(is_active=True)
        if user.role in ("admin", "super_admin"):
            return qs
        if user.role == "seller":
            return qs.filter(store__seller=user)
        return qs.filter(is_active=True)

    def perform_create(self, serializer):
        serializer.save()

    def perform_update(self, serializer):
        serializer.save()

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()

    @action(detail=False, methods=["get"])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True, is_active=True)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context=self.get_serializer_context())
            return self.get_paginated_response(serializer.data)
        serializer = ProductListSerializer(qs, many=True, context=self.get_serializer_context())
        return Response(serializer.data)

    @action(detail=False, url_path="by-category/(?P<category_pk>[^/.]+)")
    def by_category(self, request, category_pk=None):
        from uuid import UUID
        try:
            cat_id = UUID(category_pk)
            qs = self.get_queryset().filter(category_id=cat_id)
        except ValueError:
            qs = self.get_queryset().filter(category__slug=category_pk)
        qs = qs.filter(is_active=True)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context=self.get_serializer_context())
            return self.get_paginated_response(serializer.data)
        serializer = ProductListSerializer(qs, many=True, context=self.get_serializer_context())
        return Response(serializer.data)

    @action(detail=False, url_path="by-store/(?P<store_pk>[^/.]+)")
    def by_store(self, request, store_pk=None):
        from uuid import UUID
        try:
            store_id = UUID(store_pk)
            qs = self.get_queryset().filter(store_id=store_id)
        except ValueError:
            from django.db.models import Q
            qs = self.get_queryset().filter(store__slug=store_pk)
        qs = qs.filter(is_active=True)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context=self.get_serializer_context())
            return self.get_paginated_response(serializer.data)
        serializer = ProductListSerializer(qs, many=True, context=self.get_serializer_context())
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def by_seller(self, request):
        seller_id = request.query_params.get("seller_id")
        if not seller_id:
            if request.user.is_authenticated and request.user.role == "seller":
                seller_id = request.user.id
            else:
                return Response({"error": "seller_id is required"}, status=400)
        qs = self.get_queryset().filter(store__seller_id=seller_id)
        qs = qs.filter(is_active=True)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context=self.get_serializer_context())
            return self.get_paginated_page(page, serializer)
        serializer = UserListSerializer(qs, many=True, context=self.get_serializer_context())
        return Response(serializer.data)

    def by_seller(self, request):
        seller_id = request.query_params.get("seller_id")
        if not seller_id:
            if request.user.is_authenticated and request.user.role == "seller":
                seller_id = request.user.id
            else:
                return Response({"error": "seller_id is required"}, status=400)
        qs = self.get_queryset().filter(store__seller_id=seller_id)
        qs = qs.filter(is_active=True)
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context=self.get_serializer_context())
            return self.get_paginated_response(serializer.data)
        serializer = ProductListSerializer(qs, many=True, context=self.get_serializer_context())
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def increment_views(self, request, pk=None):
        product = self.get_object()
        Product.objects.filter(pk=product.pk).update(views_count=models.F("views_count") + 1)
        return Response({"success": True, "views": product.views_count + 1})

    @action(detail=True, methods=["post"])
    def toggle_featured(self, request, pk=None):
        product = self.get_object()
        if request.user.role not in ("admin", "super_admin"):
            return Response({"error": "Permission denied"}, status=403)
        product.is_featured = not product.is_featured
        product.save(update_fields=["is_featured"])
        return Response({"is_featured": product.is_featured})


from django.db import models  # noqa: E402, F811
