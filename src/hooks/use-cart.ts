"use client";

import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { normalizeCart } from "@/lib/cart";
import type { Cart, CouponValidationResult } from "@/types/api";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useCartBadgeStore } from "@/stores/cart-badge-store";

const CART_KEY = ["cart"] as const;

export function useCart() {
  const { isAuthenticated } = useAuthReady();
  const setBadge = useCartBadgeStore((s) => s.setCount);

  const query = useQuery({
    queryKey: CART_KEY,
    queryFn: async () => normalizeCart(await api.get<Cart>("/cart")),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (query.data) setBadge(query.data.itemCount ?? 0);
  }, [query.data, setBadge]);

  useEffect(() => {
    if (!isAuthenticated) setBadge(0);
  }, [isAuthenticated, setBadge]);

  return query;
}

export function useAddToCart(options?: { silent?: boolean }) {
  const qc = useQueryClient();
  const silent = options?.silent ?? false;
  return useMutation({
    mutationFn: (input: { productId: string; quantity: number }) =>
      api.post<Cart>("/cart/items", input),
    onSuccess: (data) => {
      qc.setQueryData(CART_KEY, normalizeCart(data));
      if (!silent) toast.success("Adicionado ao carrinho");
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Não foi possível adicionar ao carrinho";
      toast.error(msg);
    },
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: string;
      quantity: number;
    }) =>
      api.patch<Cart>(`/cart/items/${productId}`, { quantity }),
    onSuccess: (data) => qc.setQueryData(CART_KEY, normalizeCart(data)),
    onError: (err: unknown) => {
      const msg =
        err instanceof ApiError ? err.message : "Falha ao atualizar item";
      toast.error(msg);
    },
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) =>
      api.delete<Cart>(`/cart/items/${productId}`),
    onSuccess: (data) => qc.setQueryData(CART_KEY, normalizeCart(data)),
  });
}

export function useClearCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<Cart>("/cart"),
    onSuccess: (data) => qc.setQueryData(CART_KEY, normalizeCart(data)),
  });
}

export function useValidateCoupon() {
  return useMutation({
    mutationFn: (input: { code: string; orderValue: number }) =>
      api.post<CouponValidationResult>("/coupons/validate", input),
  });
}
