"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { goldApi, adminGoldApi } from "@/lib/api";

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

export function useBuyPreview() {
  return useMutation({
    mutationFn: (data: { amount_irr?: number; grams?: number }) => goldApi.buyPreview(data),
  });
}

export function useSellPreview() {
  return useMutation({
    mutationFn: (data: { grams: number }) => goldApi.sellPreview(data),
  });
}

export function useExchangeRate() {
  return useQuery({
    queryKey: ["gold", "exchange", "rate"],
    queryFn: () => goldApi.exchangeRate(),
    refetchInterval: 30000,
    staleTime: 15000,
  });
}

export function useGoldTrades(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["gold", "trades", page],
    queryFn: () => goldApi.trades({ page, limit }),
  });
}

// Admin hooks
export function useAdminGoldDashboard() {
  return useQuery({
    queryKey: ["admin", "gold", "dashboard"],
    queryFn: () => adminGoldApi.dashboard(),
  });
}

export function useAdminGoldWallets(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin", "gold", "wallets", page],
    queryFn: () => adminGoldApi.wallets({ page, limit }),
  });
}

export function useAdminGoldTrades(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin", "gold", "trades", page],
    queryFn: () => adminGoldApi.trades({ page, limit }),
  });
}

export function useAdminAdjustmentLogs(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin", "gold", "adjustments", page],
    queryFn: () => adminGoldApi.adjustmentLogs({ page, limit }),
  });
}

export function useFreezeWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { user_id: string; reason?: string }) => adminGoldApi.freezeWallet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "wallets"] });
    },
  });
}

export function useUnfreezeWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { user_id: string; reason?: string }) => adminGoldApi.unfreezeWallet(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "wallets"] });
    },
  });
}

export function useAdjustBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { user_id: string; amount: number; adjustment_type: string; reason: string }) =>
      adminGoldApi.adjustBalance(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "wallets"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "dashboard"] });
    },
  });
}

export function useAdminGoldInventory(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin", "gold", "inventory", page],
    queryFn: () => adminGoldApi.inventory({ page, limit }),
  });
}

export function useUpdateGoldPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { price_per_gram: number; currency?: string; source?: string }) =>
      adminGoldApi.updatePrice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "dashboard"] });
    },
  });
}
