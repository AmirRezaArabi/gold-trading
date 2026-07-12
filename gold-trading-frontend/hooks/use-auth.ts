"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";
import type { LoginInput, RegisterInput } from "@/lib/validators";

export function useLogin() {
  const { login } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data),
    onSuccess: (response) => {
      login(response.data.user, response.data.tokens);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      router.push("/");
    },
  });
}

export function useRegister() {
  const { login } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterInput) =>
      authApi.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
      }),
    onSuccess: (response) => {
      login(response.data.user, response.data.tokens);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      router.push("/");
    },
  });
}

export function useUser() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await authApi.me();
      return response.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push("/login");
    },
  });
}

export function useUpdateProfile() {
  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof authApi.updateProfile>[0]) =>
      authApi.updateProfile(data),
    onSuccess: (response) => {
      updateUser(response.data);
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useSendOtp() {
  return useMutation({
    mutationFn: (email: string) => authApi.sendOtp(email),
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (data: { email: string; code: string }) => authApi.verifyOtp(data),
  });
}
