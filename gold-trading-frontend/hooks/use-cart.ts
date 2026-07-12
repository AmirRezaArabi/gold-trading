"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/lib/api";
import { useCartStore } from "@/stores/cart-store";

export function useCart() {
  const { syncWithServer } = useCartStore();

  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const response = await cartApi.get();
      syncWithServer(response.data.items, response.data.subtotal, response.data.totalItems);
      return response.data;
    },
    staleTime: 30 * 1000,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { productId: string; quantity: number }) =>
      cartApi.addItem(data),
    onSuccess: (response) => {
      queryClient.setQueryData(["cart"], response.data);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.updateItem(itemId, { quantity }),
    onSuccess: (response) => {
      queryClient.setQueryData(["cart"], response.data);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: (response) => {
      queryClient.setQueryData(["cart"], response.data);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  const { clearCart } = useCartStore();

  return useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: () => {
      clearCart();
      queryClient.setQueryData(["cart"], null);
    },
  });
}

export function useCartSummary(couponCode?: string) {
  return useQuery({
    queryKey: ["cart", "summary", couponCode],
    queryFn: () => cartApi.summary(couponCode),
    enabled: false,
  });
}
