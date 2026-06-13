"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { HOME_CATALOG_CATEGORIES } from "@/lib/home-catalog";
import { PRODUCT_PAGE_SIZE } from "@/lib/product-layout";
import type { Paginated, Product } from "@/types/api";

const CATALOG_FETCH_SIZE = 50;

function sortByNewest(a: Product, b: Product) {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

/**
 * Produtos da grade "Produtos" na home: livros + vestuário, paginados no client
 * para não repetir itens dos carrosséis (eletrônicos e casa & cozinha).
 */
export function useHomeCatalogProducts(page: number) {
  const queries = useQueries({
    queries: HOME_CATALOG_CATEGORIES.map((category) => ({
      queryKey: ["products", { category, active: true, sort: "-createdAt" }],
      queryFn: () =>
        api.get<Paginated<Product>>("/products", {
          query: {
            page: 1,
            pageSize: CATALOG_FETCH_SIZE,
            category,
            active: true,
            sort: "-createdAt",
          },
        }),
    })),
  });

  const isPending = queries.some((q) => q.isPending);
  const isError = queries.some((q) => q.isError);

  const { items, totalPages } = useMemo(() => {
    const merged = queries
      .flatMap((q) => q.data?.data ?? [])
      .sort(sortByNewest);

    const total = merged.length;
    const totalPages = Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE));
    const safePage = Math.min(Math.max(page, 1), totalPages);
    const start = (safePage - 1) * PRODUCT_PAGE_SIZE;

    return {
      items: merged.slice(start, start + PRODUCT_PAGE_SIZE),
      totalPages: total > PRODUCT_PAGE_SIZE ? totalPages : total > 0 ? 1 : 0,
    };
  }, [queries, page]);

  return { items, totalPages, isPending, isError };
}
