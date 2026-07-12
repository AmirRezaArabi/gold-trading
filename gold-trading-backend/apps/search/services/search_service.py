from decimal import Decimal
from typing import Optional

from apps.search.repositories.search_repository import SearchRepository


class SearchService:
    def __init__(self):
        self.repo = SearchRepository()

    def search(
        self,
        query: str = "",
        category: Optional[str] = None,
        brand: Optional[str] = None,
        min_price: Optional[Decimal] = None,
        max_price: Optional[Decimal] = None,
        min_weight: Optional[Decimal] = None,
        max_weight: Optional[Decimal] = None,
        karat: Optional[int] = None,
        purity: Optional[str] = None,
        seller: Optional[str] = None,
        city: Optional[str] = None,
        product_type: Optional[str] = None,
        sort_by: str = "newest",
        page: int = 1,
        page_size: int = 20,
    ) -> dict:
        q_objects = self.repo.build_query(
            query=query,
            category=category,
            brand=brand,
            min_price=min_price,
            max_price=max_price,
            min_weight=min_weight,
            max_weight=max_weight,
            karat=karat,
            purity=purity,
            seller=seller,
            city=city,
            product_type=product_type,
        )

        search_results = self.repo.execute_search(
            q_objects=q_objects,
            sort_by=sort_by,
            page=page,
            page_size=page_size,
        )

        facets = self.repo.get_facets(q_objects)

        return {
            "count": search_results["count"],
            "total_pages": search_results["total_pages"],
            "current_page": search_results["current_page"],
            "page_size": search_results["page_size"],
            "results": search_results["results"],
            "facets": facets,
        }
