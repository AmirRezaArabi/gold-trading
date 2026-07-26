"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { goldApi } from "@/lib/api";

export function useGoldPrice() {
  return useQuery({
    queryKey: ["gold", "price"],
    queryFn: () => goldApi.currentPrice(),
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

export function useGoldWallet() {
  return useQuery({
    queryKey: ["gold", "wallet"],
    queryFn: () => goldApi.wallet(),
  });
}

export function useGoldWalletHistory(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["gold", "wallet", "history", page],
    queryFn: () => goldApi.walletHistory({ page, limit }),
  });
}

export function useBuyGold() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { grams: number }) => goldApi.buyGrams(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet", "history"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
    },
  });
}

export function useSellGold() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { grams: number }) => goldApi.sellGrams(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet", "history"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
    },
  });
}

export function useBuyWithCash() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { amount_irr?: number; grams?: number }) => goldApi.buyWithCash(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet", "history"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
      queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    },
  });
}

export function useSellForCash() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { grams: number; keep_minimum_balance?: boolean }) => goldApi.sellForCash(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "wallet", "history"] });
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
      queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    },
  });
}
