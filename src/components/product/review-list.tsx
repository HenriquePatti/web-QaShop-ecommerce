"use client";

import { useState } from "react";
import { useProductReviews } from "@/hooks/use-products";
import { RatingStars } from "./rating-stars";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

interface ReviewListProps {
  productId: string;
}

const PAGE_SIZE = 5;

export function ReviewList({ productId }: ReviewListProps) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useProductReviews(
    productId,
    page,
    PAGE_SIZE,
  );

  if (isLoading) {
    return (
      <div className="space-y-3" data-testid="reviews-loading">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <p className="text-sm text-[#b12704]">
        Não foi possível carregar as avaliações.
      </p>
    );
  }
  if (!data || data.data.length === 0) {
    return (
      <p
        className="text-sm text-[#565959]"
        data-testid="reviews-empty"
      >
        Ainda não há avaliações para este produto.
      </p>
    );
  }

  return (
    <div className="space-y-4" data-testid="review-list">
      {data.data.map((r) => (
        <div
          key={r.id}
          className="border-b border-[#dddddd] pb-4"
          data-testid="review-item"
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#0f1111] text-sm">
              {r.user?.name ?? "Cliente"}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <RatingStars value={r.rating} />
            <span className="text-xs text-[#565959]">
              {formatDate(r.createdAt)}
            </span>
          </div>
          {r.comment && (
            <p className="mt-2 text-sm text-[#0f1111] whitespace-pre-wrap">
              {r.comment}
            </p>
          )}
        </div>
      ))}
      {data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            data-testid="reviews-prev"
          >
            Anterior
          </Button>
          <span className="text-xs text-[#565959]">
            Página {data.meta.page} de {data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= data.meta.totalPages}
            data-testid="reviews-next"
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}
