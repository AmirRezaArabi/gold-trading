"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { walletApi } from "@/lib/api";
import type { PaginationParams } from "@/types/common";

export function useWalletBalance() {
  return useQuery({
    queryKey: ["wallet", "balance"],
    queryFn: () => walletApi.balance(),
  });
}

export function useWalletTransactions(params?: PaginationParams) {
  return useQuery({
    queryKey: ["wallet", "transactions", params],
    queryFn: () => walletApi.transactions(params),
  });
}

export function useDeposit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { amount: number; paymentMethod: string }) =>
      walletApi.deposit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}

export function useWithdraw() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { amount: number; bankAccountId: string }) =>
      walletApi.withdraw(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}
