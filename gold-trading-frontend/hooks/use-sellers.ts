"use client";

import { useQuery } from "@tanstack/react-query";
import { sellersApi } from "@/lib/api";
import type { PaginationParams } from "@/types/common";

export function useStores(params?: PaginationParams) {
  return useQuery({
    queryKey: ["stores", params],
    queryFn: () => sellersApi.stores(params),
  });
}

export function useStore(slug: string) {
  return useQuery({
    queryKey: ["store", slug],
    queryFn: () => sellersApi.storeDetail(slug),
    enabled: !!slug,
  });
}
