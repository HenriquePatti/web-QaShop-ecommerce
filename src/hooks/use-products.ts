"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Paginated, Product, Review } from "@/types/api";

export interface ProductListParams {
  page?: number;
  pageSize?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  /**
   * Por padrão (`undefined`), o front injeta `active=true` antes de chamar a
   * API — listagens públicas não devem mostrar produtos inativos. Passe
   * `false` explicitamente para incluir inativos (cenário admin).
   */
  active?: boolean;
  inStock?: boolean;
  sort?:
    | "price"
    | "-price"
    | "name"
    | "-name"
    | "createdAt"
    | "-createdAt";
}

export function useProducts(params: ProductListParams = {}) {
  // Esconde produtos inativos a menos que o caller diga o contrário.
  const effectiveActive = params.active === undefined ? true : params.active;
  return useQuery({
    queryKey: ["products", { ...params, active: effectiveActive }],
    queryFn: () =>
      api.get<Paginated<Product>>("/products", {
        query: {
          page: params.page,
          pageSize: params.pageSize,
          category: params.category,
          search: params.search,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          active: effectiveActive,
          inStock: params.inStock,
          sort: params.sort,
        },
      }),
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => api.get<Product>(`/products/${slug}`),
    enabled: !!slug,
  });
}

/**
 * Busca um produto a partir do ID via `GET /products/by-id/:id` — endpoint
 * dedicado (sem paginação no client). Cache forte (5 min) porque é usado em
 * telas auxiliares como /cart/added.
 */
export function useProductById(id: string | undefined) {
  return useQuery({
    queryKey: ["product-by-id", id],
    queryFn: () => api.get<Product>(`/products/by-id/${id}`),
    enabled: !!id,
  });
}

export function useProductReviews(
  productId: string | undefined,
  page = 1,
  pageSize = 5,
) {
  return useQuery({
    queryKey: ["reviews", productId, page, pageSize],
    queryFn: () =>
      api.get<Paginated<Review>>(`/products/${productId}/reviews`, {
        query: { page, pageSize },
      }),
    enabled: !!productId,
  });
}

/**
 * Produtos da mesma categoria do `slug` informado (excluindo o próprio,
 * apenas ativos e em estoque). Endpoint backend: `GET /products/:slug/related`.
 * Retorna `Product[]` simples (sem paginação) — pensado para a strip
 * "Frequentemente comprados em conjunto".
 */
export function useRelatedProducts(slug: string | undefined, limit = 4) {
  return useQuery({
    queryKey: ["product-related", slug, limit],
    queryFn: () =>
      api.get<Product[]>(`/products/${slug}/related`, {
        query: { limit },
      }),
    enabled: !!slug,
  });
}
