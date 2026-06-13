import { PageContainer } from "@/components/layout/page-container";
import { PRODUCT_CARD_SKELETON_CLASS, PRODUCT_GRID_CLASS } from "@/lib/product-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <PageContainer className="space-y-3">
      <Skeleton className="h-48 w-full" />
      <div className={cn(PRODUCT_GRID_CLASS)}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className={PRODUCT_CARD_SKELETON_CLASS} />
        ))}
      </div>
    </PageContainer>
  );
}
