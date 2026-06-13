"use client";

import { useState } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useHomeCatalogProducts } from "@/hooks/use-home-catalog-products";
import { ApiLoadFallback } from "@/components/catalog/api-load-fallback";
import { PRODUCT_PAGE_SIZE } from "@/lib/product-layout";
import { PAGE_PANEL_CLASS, PAGE_SECTION_TITLE_CLASS } from "@/lib/page-layout";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductPagination } from "@/components/product/product-pagination";

export function PaginatedProductSection() {
  const hydrated = useHydrated();
  const [page, setPage] = useState(1);

  const { items, totalPages, isPending, isError } = useHomeCatalogProducts(page);

  const loading = !hydrated || isPending;
  const safePage = totalPages > 0 ? Math.min(page, totalPages) : page;

  return (
    <section
      className={`${PAGE_PANEL_CLASS} space-y-3`}
      data-testid="home-product-catalog"
    >
      <h2 className={PAGE_SECTION_TITLE_CLASS}>Produtos</h2>

      {isError ? (
        <ApiLoadFallback label="os produtos" />
      ) : (
        <>
          <ProductGrid
            products={items}
            loading={loading}
            skeletonCount={PRODUCT_PAGE_SIZE}
          />
          <ProductPagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            testId="home-catalog-pagination"
          />
        </>
      )}
    </section>
  );
}
