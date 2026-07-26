"use client";

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { productsApi, categoriesApi, brandsApi } from "@/lib/api";
import type { ProductSearchParams } from "@/types/product";
import type { PaginationParams } from "@/types/common";

export function useProducts(params?: ProductSearchParams & PaginationParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => productsApi.list(params),
    staleTime: 60 * 1000,
  });
}

export function useInfiniteProducts(params?: ProductSearchParams) {
  return useInfiniteQuery({
    queryKey: ["products", "infinite", params],
    queryFn: ({ pageParam = 1 }) =>
      productsApi.list({ ...params, page: pageParam, limit: 20 }),
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.currentPage < lastPage.meta.totalPages) {
        return lastPage.meta.currentPage + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => productsApi.detail(slug),
    staleTime: 5 * 60 * 1000,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => productsApi.featured(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useSearchProducts(query: string, params?: PaginationParams) {
  return useQuery({
    queryKey: ["products", "search", query, params],
    queryFn: () => productsApi.search({ q: query, ...params }),
    enabled: query.length >= 2,
    staleTime: 30 * 1000,
  });
}

export function useProductsByCategory(
  categorySlug: string,
  params?: PaginationParams
) {
  return useQuery({
    queryKey: ["products", "category", categorySlug, params],
    queryFn: () => productsApi.byCategory(categorySlug, params),
    staleTime: 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.list(),
    staleTime: 30 * 60 * 1000,
  });
}

export function useCategoryTree() {
  return useQuery({
    queryKey: ["categories", "tree"],
    queryFn: () => categoriesApi.tree(),
    staleTime: 30 * 60 * 1000,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ["brands"],
    queryFn: () => brandsApi.list(),
    staleTime: 30 * 60 * 1000,
    select: (data) => data.data,
  });
}
