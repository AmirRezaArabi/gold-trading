from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.search.api.serializers import (
    SearchRequestSerializer,
    SearchResultSerializer,
)
from apps.search.services.search_service import SearchService


class SearchViewSet(viewsets.GenericViewSet):
    permission_classes = [AllowAny]

    @action(detail=False, methods=["get", "post"], url_path="products")
    def products(self, request):
        if request.method == "POST":
            data = request.data
        else:
            data = request.query_params

        serializer = SearchRequestSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        service = SearchService()
        results = service.search(
            query=validated.get("query", ""),
            category=validated.get("category"),
            brand=validated.get("brand"),
            min_price=validated.get("min_price"),
            max_price=validated.get("max_price"),
            min_weight=validated.get("min_weight"),
            max_weight=validated.get("max_weight"),
            karat=validated.get("karat"),
            purity=validated.get("purity"),
            seller=validated.get("seller"),
            city=validated.get("city"),
            product_type=validated.get("product_type"),
            sort_by=validated.get("sort_by", "newest"),
            page=validated.get("page", 1),
            page_size=validated.get("page_size", 20),
        )

        response_serializer = SearchResultSerializer(results)
        return Response({"success": True, "data": response_serializer.data})
