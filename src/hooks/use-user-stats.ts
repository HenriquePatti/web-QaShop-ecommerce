"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { UserStats } from "@/types/api";
import { useAuthReady } from "@/hooks/use-auth-ready";

/**
 * Stats agregadas do usuário autenticado (`GET /users/me/stats`).
 * Usadas em banners que dependem de "primeiro pedido" — quando o usuário
 * não está logado, a query fica desabilitada (retorna `data: undefined`).
 *
 * Cache leve (1 min): muda com qualquer alteração de pedido (criar, cancelar,
 * receber). Mutations relevantes (`useCreateOrder`, `useCancelOrder`) podem
 * invalidar `['user-stats']` se quiserem refletir imediatamente.
 */
export function useUserStats() {
  const { isAuthenticated } = useAuthReady();
  return useQuery({
    queryKey: ["user-stats"],
    queryFn: () => api.get<UserStats>("/users/me/stats"),
    enabled: isAuthenticated,
  });
}
