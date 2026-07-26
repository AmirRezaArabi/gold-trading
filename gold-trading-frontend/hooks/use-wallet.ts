"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { walletApi, adminWalletApi } from "@/lib/api";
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

export function useDepositRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { amount: number; paymentMethod: string }) =>
      walletApi.depositRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}

export function useWithdrawalRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { amount: number; bankAccountId: string }) =>
      walletApi.withdrawalRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}

export function useListDeposits() {
  return useQuery({
    queryKey: ["wallet", "deposits"],
    queryFn: () => walletApi.listDeposits(),
  });
}

export function useListWithdrawals() {
  return useQuery({
    queryKey: ["wallet", "withdrawals"],
    queryFn: () => walletApi.listWithdrawals(),
  });
}

export function useAdminDeposits(params?: { status?: string; page?: number }) {
  return useQuery({
    queryKey: ["admin", "wallet", "deposits", params],
    queryFn: () => adminWalletApi.listDeposits(params),
  });
}

export function useAdminConfirmDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminWalletApi.confirmDeposit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet", "deposits"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}

export function useAdminCancelDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminWalletApi.cancelDeposit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet", "deposits"] });
    },
  });
}

export function useAdminWithdrawals(params?: { status?: string; page?: number }) {
  return useQuery({
    queryKey: ["admin", "wallet", "withdrawals", params],
    queryFn: () => adminWalletApi.listWithdrawals(params),
  });
}

export function useAdminProcessWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; action: "approve" | "reject"; rejection_reason?: string }) =>
      adminWalletApi.processWithdrawal(data.id, { action: data.action, rejection_reason: data.rejection_reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet", "withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}
