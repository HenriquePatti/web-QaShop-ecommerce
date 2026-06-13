"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { api, ApiError } from "@/lib/api";
import { toast } from "sonner";
import type { User } from "@/types/api";

/**
 * Após hidratar o token do localStorage, valida com /auth/me.
 * Se a sessão expirou, limpa silenciosamente.
 * Em refresh (F5), revalida a sessão e atualiza queries autenticadas.
 */
export function AuthHydrator() {
  const queryClient = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!hydrated || !token) return;
    let cancelled = false;
    (async () => {
      try {
        const me = await api.get<User>("/auth/me");
        if (cancelled) return;
        setUser(me);
        // Refresh: recarrega carrinho, pedidos etc. com o token já validado.
        await queryClient.invalidateQueries();
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          logout();
          queryClient.clear();
          toast.error("Sessão expirada. Faça login novamente.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, hydrated, setUser, logout, queryClient]);

  return null;
}
