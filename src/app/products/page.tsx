"use client";

import { Suspense } from "react";
import { ProductsListView } from "./products-list-view";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <PageContainer>
          <Skeleton className="h-72 w-full" />
        </PageContainer>
      }
    >
      <ProductsListView />
    </Suspense>
  );
}
