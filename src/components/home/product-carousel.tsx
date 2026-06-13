"use client";

import { useProducts, type ProductListParams } from "@/hooks/use-products";
import { useHydrated } from "@/hooks/use-hydrated";
import { ApiLoadFallback } from "@/components/catalog/api-load-fallback";
import { CAROUSEL_SKELETON_CLASS } from "@/lib/product-layout";
import { CAROUSEL_SECTION_TITLE_CLASS, PAGE_PANEL_CLASS } from "@/lib/page-layout";
import { SectionHeader } from "@/components/layout/section-header";
import { ProductCarouselStrip } from "@/components/product/product-carousel-strip";
import { Skeleton } from "@/components/ui/skeleton";

const CAROUSEL_FETCH_SIZE = 24;

interface ProductCarouselProps {
  title: string;
  href?: string;
  params?: Omit<ProductListParams, "page" | "pageSize">;
  testId?: string;
}

export function ProductCarousel({
  title,
  href,
  params,
  testId,
}: ProductCarouselProps) {
  const hydrated = useHydrated();
  const { data, isPending, isError } = useProducts({
    ...params,
    page: 1,
    pageSize: CAROUSEL_FETCH_SIZE,
  });

  const loading = !hydrated || isPending;

  return (
    <section className={`${PAGE_PANEL_CLASS} min-w-0 overflow-hidden`} data-testid={testId ?? "product-carousel"}>
      <SectionHeader title={title} href={href} titleClassName={CAROUSEL_SECTION_TITLE_CLASS} />

      {isError ? (
        <ApiLoadFallback label="os produtos" />
      ) : loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className={CAROUSEL_SKELETON_CLASS} />
          ))}
        </div>
      ) : (
        <ProductCarouselStrip
          products={data?.data ?? []}
          testId={`${testId ?? "product-carousel"}-strip`}
        />
      )}
    </section>
  );
}
