"use client";

import { useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/types/api";
import { ProductCard } from "./product-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CROSS_SELL_PAGE_SIZE, CAROUSEL_ITEM_CLASS, CAROUSEL_SKELETON_CLASS } from "@/lib/product-layout";
import { CAROUSEL_SECTION_TITLE_CLASS, PAGE_PANEL_CLASS } from "@/lib/page-layout";

interface PaginatedCrossSellSectionProps {
  title: string;
  products: Product[];
  loading?: boolean;
  pageSize?: number;
  testId?: string;
}

/** Carrossel horizontal para cross-sell (carrinho / pós-adicionar). */
export function PaginatedCrossSellSection({
  title,
  products,
  loading = false,
  pageSize = CROSS_SELL_PAGE_SIZE,
  testId = "cross-sell-section",
}: PaginatedCrossSellSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback((direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section
      className={`min-w-0 overflow-hidden ${PAGE_PANEL_CLASS} space-y-3`}
      data-testid={testId}
    >
      <h2 className={CAROUSEL_SECTION_TITLE_CLASS}>{title}</h2>

      {loading ? (
        <div className="flex gap-4">
          {Array.from({ length: pageSize }).map((_, i) => (
            <Skeleton key={i} className={CAROUSEL_SKELETON_CLASS} />
          ))}
        </div>
      ) : (
        <div className="relative group min-w-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Rolar carrossel para a esquerda"
            className="absolute left-0 top-1/2 z-10 hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-[#dddddd] bg-white shadow-md sm:flex"
            onClick={() => scroll("left")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div
            ref={trackRef}
            className="flex min-w-0 items-stretch gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-hide pb-1 -mx-1 px-1"
            data-testid={`${testId}-strip`}
          >
            {products.map((p) => (
              <div key={p.id} className={CAROUSEL_ITEM_CLASS}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Rolar carrossel para a direita"
            className="absolute right-0 top-1/2 z-10 hidden h-8 w-8 translate-x-1/2 -translate-y-1/2 rounded-full border-[#dddddd] bg-white shadow-md sm:flex"
            onClick={() => scroll("right")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </section>
  );
}
