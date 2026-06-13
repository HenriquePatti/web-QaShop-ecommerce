"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Order, OrderStatus, Paginated } from "@/types/api";
import { useAuthReady } from "@/hooks/use-auth-ready";

export interface OrdersListParams {
  page?: number;
  pageSize?: number;
  /** Filtra pedidos contendo ao menos um item com este productId. */
  productId?: string;
  status?: OrderStatus;
}

/**
 * Lista pedidos do usuário autenticado.
 *
 * Aceita ou (a) `(page, pageSize)` posicionais — assinatura legada ainda
 * usada em /account/orders — ou (b) um único objeto `OrdersListParams`,
 * com filtros server-side (`productId`, `status`).
 */
export function useOrders(
  pageOrParams: number | OrdersListParams = 1,
  pageSize = 10,
) {
  const { isAuthenticated } = useAuthReady();
  const params: OrdersListParams =
    typeof pageOrParams === "number"
      ? { page: pageOrParams, pageSize }
      : { page: 1, pageSize: 10, ...pageOrParams };

  return useQuery({
    queryKey: ["orders", params],
    queryFn: () =>
      api.get<Paginated<Order>>("/orders", {
        query: {
          page: params.page,
          pageSize: params.pageSize,
          productId: params.productId,
          status: params.status,
        },
      }),
    enabled: isAuthenticated,
  });
}

export function useOrder(id: string | undefined) {
  const { isAuthenticated } = useAuthReady();
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get<Order>(`/orders/${id}`),
    enabled: isAuthenticated && !!id,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { shippingAddress: string; couponCode?: string }) =>
      api.post<Order>("/orders", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao criar pedido";
      toast.error(msg);
    },
  });
}

export function usePayOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<Order>(`/orders/${id}/pay`),
    onSuccess: (data) => {
      qc.setQueryData(["order", data.id], data);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao processar pagamento";
      toast.error(msg);
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<Order>(`/orders/${id}/cancel`),
    onSuccess: (data) => {
      qc.setQueryData(["order", data.id], data);
      qc.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Pedido cancelado");
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao cancelar pedido";
      toast.error(msg);
    },
  });
}
