"use client";

import { useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/types/api";
import { CAROUSEL_ITEM_CLASS } from "@/lib/product-layout";
import { ProductCard } from "./product-card";
import { Button } from "@/components/ui/button";

interface ProductCarouselStripProps {
  products: Product[];
  testId?: string;
}

/** Faixa horizontal rolável — exibe todos os itens da seção em carrossel. */
export function ProductCarouselStrip({
  products,
  testId = "product-carousel-strip",
}: ProductCarouselStripProps) {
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

  if (!products.length) return null;

  return (
    <div className="relative group min-w-0 overflow-hidden" data-testid={testId}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Rolar carrossel para a esquerda"
        className="absolute left-0 top-1/2 z-10 -translate-y-1/2 -translate-x-1/2 hidden sm:flex h-9 w-9 rounded-full bg-white shadow-md border-[#dddddd] opacity-90 hover:opacity-100"
        onClick={() => scroll("left")}
        data-testid={`${testId}-prev`}
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>

      <div
        ref={trackRef}
        className="flex min-w-0 items-stretch gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-hide pb-1 -mx-1 px-1"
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
        className="absolute right-0 top-1/2 z-10 -translate-y-1/2 translate-x-1/2 hidden sm:flex h-9 w-9 rounded-full bg-white shadow-md border-[#dddddd] opacity-90 hover:opacity-100"
        onClick={() => scroll("right")}
        data-testid={`${testId}-next`}
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}
