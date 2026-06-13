"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { LayoutGrid, List } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import { useCategories } from "@/hooks/use-categories";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductListRow } from "@/components/product/product-list-row";
import { ProductPagination } from "@/components/product/product-pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PriceFilterForm } from "./price-filter-form";
import { pluralize } from "@/lib/format";
import { PageContainer } from "@/components/layout/page-container";
import { PRODUCT_PAGE_SIZE } from "@/lib/product-layout";

const SORT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "-createdAt", label: "Destaques" },
  { value: "price", label: "Preço: menor para maior" },
  { value: "-price", label: "Preço: maior para menor" },
  { value: "createdAt", label: "Mais antigos" },
  { value: "name", label: "Nome A → Z" },
  { value: "-name", label: "Nome Z → A" },
];

type SortValue = (typeof SORT_OPTIONS)[number]["value"];
type ViewMode = "grid" | "list";

const ALL_SORT = new Set(SORT_OPTIONS.map((o) => o.value));

export function ProductsListView() {
  const router = useRouter();
  const params = useSearchParams();

  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const inStock = params.get("inStock") === "true";
  const view = (params.get("view") === "list" ? "list" : "grid") as ViewMode;
  const sortRaw = params.get("sort") ?? "-createdAt";
  const sort: SortValue = ALL_SORT.has(sortRaw) ? sortRaw : "-createdAt";
  const page = Number(params.get("page") ?? "1") || 1;

  const { data: categories } = useCategories();
  const { data, isLoading, isError, error } = useProducts({
    search: search || undefined,
    category: category || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    inStock: inStock || undefined,
    sort: sort as
      | "price"
      | "-price"
      | "name"
      | "-name"
      | "createdAt"
      | "-createdAt",
    page,
    pageSize: PRODUCT_PAGE_SIZE,
  });

  const totalPages = data?.meta.totalPages ?? 0;
  const total = data?.meta.total ?? 0;
  const pageSize = data?.meta.pageSize ?? PRODUCT_PAGE_SIZE;
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  const updateQuery = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in updates)) next.delete("page");
    router.push(`/products?${next.toString()}`);
  };

  const sortLabel = useMemo(
    () => SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Ordenar",
    [sort],
  );

  return (
    <PageContainer>
      {search && (
        <p className="mb-3 text-sm text-[#0f1111]" data-testid="results-for">
          Resultados para{" "}
          <strong className="font-bold">&ldquo;{search}&rdquo;</strong>
          {data && (
            <span className="text-[#565959]">
              {" "}
              · {total} {pluralize(total, "resultado", "resultados")}
            </span>
          )}
        </p>
      )}
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside
          className="bg-white border border-[#dddddd] rounded-md p-4 self-start space-y-5"
          data-testid="filters-sidebar"
        >
          <div>
            <h3 className="font-semibold mb-2 text-[#0f1111]">Categoria</h3>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => updateQuery({ category: undefined })}
                  className={`text-left text-sm w-full hover:underline cursor-pointer ${!category ? "font-bold text-[#c7511f]" : "text-[#0f1111]"}`}
                  data-testid="filter-category-all"
                >
                  Todas as categorias
                </button>
              </li>
              {categories?.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => updateQuery({ category: c.slug })}
                    className={`text-left text-sm w-full hover:underline cursor-pointer ${category === c.slug ? "font-bold text-[#c7511f]" : "text-[#0f1111]"}`}
                    data-testid={`filter-category-${c.slug}`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-[#0f1111]">Disponibilidade</h3>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) =>
                  updateQuery({ inStock: e.target.checked ? "true" : undefined })
                }
                className="accent-[#ffa41c]"
                data-testid="filter-in-stock"
              />
              Apenas em estoque
            </label>
          </div>
          <PriceFilterForm
            key={`${minPrice}|${maxPrice}`}
            initialMin={minPrice}
            initialMax={maxPrice}
            onApply={(min, max) =>
              updateQuery({
                minPrice: min || undefined,
                maxPrice: max || undefined,
              })
            }
          />
        </aside>
        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 bg-white border border-[#dddddd] rounded-md px-3 py-2">
            <span className="text-sm text-[#565959]" data-testid="results-range">
              {data
                ? total === 0
                  ? "Nenhum produto"
                  : `${rangeStart}–${rangeEnd} de ${total} ${pluralize(total, "produto", "produtos")}`
                : "Carregando..."}
            </span>
            <div className="flex items-center gap-2">
              <div className="flex border border-[#dddddd] rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => updateQuery({ view: "grid" })}
                  className={`p-2 cursor-pointer ${view === "grid" ? "bg-[#eaeded]" : "bg-white hover:bg-[#f7f8f8]"}`}
                  aria-label="Vista em grade"
                  data-testid="view-grid"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => updateQuery({ view: "list" })}
                  className={`p-2 cursor-pointer ${view === "list" ? "bg-[#eaeded]" : "bg-white hover:bg-[#f7f8f8]"}`}
                  aria-label="Vista em lista"
                  data-testid="view-list"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              <div className="w-full sm:w-52 shrink-0">
                <Select
                  value={sort}
                  onValueChange={(v) => updateQuery({ sort: v })}
                >
                  <SelectTrigger data-testid="sort-select" aria-label="Ordenar">
                    <SelectValue placeholder={sortLabel} />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o, i) => (
                      <SelectItem key={`${o.value}-${i}`} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          {isError ? (
            <div className="bg-white border border-[#dddddd] rounded-md p-6 text-[#b12704]">
              {(error as Error)?.message ?? "Falha ao carregar produtos."}
            </div>
          ) : view === "list" ? (
            <div className="bg-white border border-[#dddddd] rounded-md px-4">
              {(data?.data ?? []).map((p) => (
                <ProductListRow key={p.id} product={p} />
              ))}
              {!isLoading && (data?.data.length ?? 0) === 0 && (
                <p className="py-8 text-center text-[#565959]">
                  Nenhum produto encontrado para os filtros aplicados.
                </p>
              )}
            </div>
          ) : (
            <ProductGrid
              products={data?.data ?? []}
              loading={isLoading}
              emptyMessage="Nenhum produto encontrado para os filtros aplicados."
            />
          )}
          {totalPages > 1 && (
            <ProductPagination
              page={page}
              totalPages={totalPages}
              onPageChange={(p) => updateQuery({ page: String(p) })}
              className="mt-4"
            />
          )}
        </section>
      </div>
    </PageContainer>
  );
}
