import type { ReactNode } from "react";
import type { Product } from "@/types/api";
import { PRODUCT_CARD_SKELETON_CLASS, PRODUCT_GRID_CLASS } from "@/lib/product-layout";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductGridLayoutProps {
  children: ReactNode;
  className?: string;
  testId?: string;
}

/** Container de grid — use em qualquer seção que liste cards de produto. */
export function ProductGridLayout({
  children,
  className,
  testId,
}: ProductGridLayoutProps) {
  return (
    <div className={cn(PRODUCT_GRID_CLASS, className)} data-testid={testId}>
      {children}
    </div>
  );
}

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  emptyMessage?: string;
  skeletonCount?: number;
}

export function ProductGrid({
  products,
  loading,
  emptyMessage = "Nenhum produto encontrado.",
  skeletonCount = 8,
}: ProductGridProps) {
  if (loading) {
    return (
      <ProductGridLayout testId="product-grid-loading">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <Skeleton key={i} className={PRODUCT_CARD_SKELETON_CLASS} />
        ))}
      </ProductGridLayout>
    );
  }

  if (!products.length) {
    return (
      <div
        className="bg-white border border-[#dddddd] rounded-md p-8 text-center text-[#565959]"
        data-testid="product-grid-empty"
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <ProductGridLayout testId="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ProductGridLayout>
  );
}
