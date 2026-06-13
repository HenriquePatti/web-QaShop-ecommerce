"use client";

import { useAuthStore } from "@/stores/auth-store";

/**
 * Aguarda a reidratação do token no localStorage antes de habilitar queries
 * autenticadas — evita fetch sem JWT após refresh (F5) da página.
 */
export function useAuthReady() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  return {
    authReady: hydrated,
    isAuthenticated: hydrated && !!token,
    token: hydrated ? token : null,
    user: hydrated ? user : null,
  };
}
