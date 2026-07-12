"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setLoading, setUser, logout } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const response = await authApi.me();
        setUser(response.data);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [setUser, setLoading, logout]);

  return <>{children}</>;
}
