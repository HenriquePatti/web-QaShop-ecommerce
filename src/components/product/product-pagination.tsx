"use client";

import { Button } from "@/components/ui/button";
import { buildPageRange } from "@/lib/pagination-utils";

interface ProductPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  testId?: string;
}

export function ProductPagination({
  page,
  totalPages,
  onPageChange,
  className = "",
  testId = "pagination",
}: ProductPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = buildPageRange(page, totalPages);

  return (
    <nav
      className={`flex flex-wrap items-center justify-center gap-1 bg-white border border-[#dddddd] rounded-md p-3 ${className}`}
      aria-label="Paginação de produtos"
      data-testid={testId}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        data-testid="pagination-prev"
      >
        Anterior
      </Button>
      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`e-${i}`} className="px-2 text-[#565959]">
            …
          </span>
        ) : (
          <button
            type="button"
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`min-w-9 h-9 rounded-md border text-sm cursor-pointer ${
              p === page
                ? "bg-[#131921] text-white border-[#131921]"
                : "bg-white border-[#dddddd] hover:bg-[#f7f8f8]"
            }`}
            data-testid={`pagination-page-${p}`}
          >
            {p}
          </button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        data-testid="pagination-next"
      >
        Próxima
      </Button>
    </nav>
  );
}
