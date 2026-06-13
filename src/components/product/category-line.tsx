"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/types/api";
import { useProducts } from "@/hooks/use-products";
import { productImage } from "@/lib/format";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";
import { ProductListingImage } from "@/components/product/product-listing-image";

interface CategoryLineProps {
  /** Produto sendo exibido na PDP — usado para descobrir a categoria e excluir-se. */
  product: Product;
}

/**
 * Sub-nav fininho mostrado APENAS na PDP, logo abaixo do header global.
 * À esquerda mostra o nome da categoria como link azul; à direita lista
 * até 6 produtos da mesma categoria com mini-thumb + nome curto.
 */
export function CategoryLine({ product }: CategoryLineProps) {
  const categorySlug = product.category?.slug;
  const { data } = useProducts({
    category: categorySlug,
    pageSize: 8,
  });

  const others =
    data?.data.filter((p) => p.id !== product.id).slice(0, 6) ?? [];

  if (!categorySlug || !product.category) return null;

  return (
    <nav
      className="bg-white border-b border-[#dddddd]"
      aria-label="Outros produtos desta categoria"
      data-testid="category-line"
    >
      <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} flex min-w-0 items-center gap-2 px-3 py-2 sm:gap-4`}>
        <Link
          href={`/products?category=${categorySlug}`}
          className="flex max-w-[42%] shrink-0 items-center gap-1 text-sm font-medium min-w-0 sm:max-w-none"
        >
          <span className="!text-[#1A77D2] truncate">{product.category.name}</span>
          <ChevronDown className="h-3 w-3 text-[#1A77D2]" aria-hidden="true" />
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto scrollbar-hide">
          {others.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="!text-[#0f1111] hover:!text-[#c7511f] flex items-center gap-2 shrink-0 px-1 py-1 rounded-sm hover:bg-[#f3f4f6]"
              title={p.name}
              data-testid="category-line-item"
            >
              <ProductListingImage
                src={productImage(p, 80)}
                alt={p.name}
                variant="thumb-xs"
              />
              <span className="text-xs max-w-[110px] line-clamp-2">
                {p.name}
              </span>
            </Link>
          ))}
          <Link
            href={`/products?category=${categorySlug}`}
            className="text-xs font-medium whitespace-nowrap shrink-0 ml-2"
          >
            Ver todos
          </Link>
        </div>
      </div>
    </nav>
  );
}
