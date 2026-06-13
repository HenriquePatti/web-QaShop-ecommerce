"use client";

import Link from "next/link";
import type { Category } from "@/types/api";
import { useProducts } from "@/hooks/use-products";
import { useHydrated } from "@/hooks/use-hydrated";
import { ApiLoadFallback } from "@/components/catalog/api-load-fallback";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { SectionHeader } from "@/components/layout/section-header";
import { PAGE_PANEL_CLASS } from "@/lib/page-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/hooks/use-categories";
import { mockHasDeal } from "@/lib/mocks";

/** Divide categorias em dois painéis lado a lado (funciona com 4+ itens da API). */
function buildDepartmentPanels(categories: Category[]) {
  if (categories.length === 0) return [];

  if (categories.length <= 4) {
    const mid = Math.ceil(categories.length / 2);
    return [
      { title: "Compre por departamento", items: categories.slice(0, mid) },
      { title: "Explore mais categorias", items: categories.slice(mid) },
    ].filter((p) => p.items.length > 0);
  }

  return [
    { title: "Compre por departamento", items: categories.slice(0, 4) },
    { title: "Explore mais categorias", items: categories.slice(4, 8) },
  ].filter((p) => p.items.length > 0);
}

/** Widgets “Compre por departamento” — dois painéis lado a lado. */
export function DepartmentWidgets() {
  const hydrated = useHydrated();
  const { data: categories, isPending, isError } = useCategories();

  if (isError) {
    return <ApiLoadFallback label="os departamentos" />;
  }

  if (!hydrated || isPending || !categories) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-52 w-full rounded-md" />
        ))}
      </div>
    );
  }

  const panels = buildDepartmentPanels(categories);

  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      data-testid="department-widgets"
    >
      {panels.map((panel) => (
        <section
          key={panel.title}
          className={`${PAGE_PANEL_CLASS} min-w-0 h-full`}
        >
          <SectionHeader
            title={panel.title}
            href="/products"
            titleClassName="text-lg"
          />
          <div className="grid grid-cols-2 gap-3">
            {panel.items.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group block min-w-0"
                data-testid={`dept-tile-${cat.slug}`}
              >
                <ProductListingImage
                  src={
                    cat.imageUrl ??
                    `https://picsum.photos/seed/cat-${cat.slug}/200/200`
                  }
                  alt={cat.name}
                  variant="category"
                  wrapClassName="mb-2"
                />
                <span className="text-xs text-[#0f1111] group-hover:text-[#c7511f] line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Seção de ofertas — produtos com selo de deal (mock visual). */
export function DealsSection() {
  const hydrated = useHydrated();
  const { data, isPending, isError } = useProducts({ pageSize: 24 });

  if (isError) return null;

  const deals =
    data?.data.filter((p) => p.stock > 0 && mockHasDeal(p.slug)).slice(0, 4) ?? [];

  if (!hydrated || isPending) {
    return (
      <section id="ofertas" className={PAGE_PANEL_CLASS}>
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  if (deals.length === 0) return null;

  return (
    <section id="ofertas" className={PAGE_PANEL_CLASS} data-testid="deals-section">
      <SectionHeader
        title="Ofertas do dia"
        href="/products?sort=-price"
        titleClassName="text-lg"
      />
      <p className="mb-3 text-xs text-[#565959]">
        Preços promocionais por tempo limitado — cupons válidos conforme regras da loja.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {deals.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="group block rounded-md border border-[#dddddd] p-2 hover:border-[#007185]"
          >
            <ProductListingImage
              src={p.imageUrl ?? `https://picsum.photos/seed/${p.slug}/200/200`}
              alt={p.name}
              variant="product"
              wrapClassName="mb-2"
            />
            <p className="text-xs line-clamp-2 text-[#0f1111] group-hover:text-[#c7511f]">
              {p.name}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
