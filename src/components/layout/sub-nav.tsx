"use client";

import Link from "next/link";
import { useCategories } from "@/hooks/use-categories";
import { CategoriesDrawer } from "./categories-drawer";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";

export function SubNav() {
  const { data: categories } = useCategories();

  return (
    <nav
      className="bg-[#232f3e] text-white text-sm"
      data-testid="sub-nav"
      aria-label="Sub-navegação"
    >
      <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} flex items-center gap-1 overflow-x-auto px-2 py-1.5 scrollbar-hide`}>
        <CategoriesDrawer
          triggerClassName="!text-white hover:!text-white inline-flex items-center gap-1 px-3 py-1 rounded-sm hover:bg-white/10 font-medium whitespace-nowrap shrink-0"
          testId="sub-nav-todos"
        />
        {categories?.slice(0, 8).map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className="!text-white hover:!text-white px-3 py-1 rounded-sm hover:bg-white/10 whitespace-nowrap"
            data-testid={`sub-nav-category-${cat.slug}`}
          >
            {cat.name}
          </Link>
        ))}
        <Link
          href="/products?sort=-createdAt"
          className="!text-white hover:!text-white px-3 py-1 rounded-sm hover:bg-white/10 whitespace-nowrap"
        >
          Mais vendidos
        </Link>
        <Link
          href="/#ofertas"
          className="!text-white hover:!text-white px-3 py-1 rounded-sm hover:bg-white/10 whitespace-nowrap"
        >
          Ofertas do dia
        </Link>
        <Link
          href="/ajuda"
          className="!text-white hover:!text-white px-3 py-1 rounded-sm hover:bg-white/10 whitespace-nowrap"
        >
          Atendimento ao Cliente
        </Link>
      </div>
    </nav>
  );
}
