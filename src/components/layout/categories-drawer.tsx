"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useCategories } from "@/hooks/use-categories";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface CategoriesDrawerProps {
  triggerClassName?: string;
  /** id do trigger para testes (ex.: header vs sub-nav). */
  testId?: string;
}

export function CategoriesDrawer({
  triggerClassName,
  testId = "categories-drawer-trigger",
}: CategoriesDrawerProps) {
  const { data: categories } = useCategories();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          className={
            triggerClassName ??
            "inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-transparent hover:border-white text-white cursor-pointer"
          }
          aria-label="Abrir menu de departamentos"
          data-testid={testId}
        >
          <Menu className="h-5 w-5" />
          <span className="text-sm font-bold">Todos</span>
        </button>
      </SheetTrigger>
      <SheetContent
        side="nav"
        showClose={false}
        overlayClassName="bg-black/30"
        className="p-0"
        data-testid="categories-drawer-panel"
      >
        <SheetHeader className="bg-[#232f3e] text-white px-3 py-2.5 border-b-0">
          <div className="flex items-center justify-between gap-2">
            <SheetTitle className="text-sm font-bold text-white">
              Departamentos
            </SheetTitle>
            <SheetClose asChild>
              <button
                type="button"
                className="rounded-sm p-1 hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Fechar menu"
              >
                <X className="h-4 w-4" />
              </button>
            </SheetClose>
          </div>
        </SheetHeader>
        <nav className="overflow-y-auto flex-1" aria-label="Departamentos">
          <Link
            href="/products"
            className="block border-b border-[#eaeded] px-3 py-2.5 text-sm font-medium text-[#0f1111] hover:bg-[#f7f8f8]"
          >
            Ver todos os produtos
          </Link>
          {categories?.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="block border-b border-[#eaeded] px-3 py-2.5 text-sm text-[#0f1111] hover:bg-[#f7f8f8]"
              data-testid={`drawer-category-${cat.slug}`}
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/#ofertas"
            className="block border-b border-[#eaeded] px-3 py-2.5 text-sm text-[#0f1111] hover:bg-[#f7f8f8]"
          >
            Ofertas do dia
          </Link>
          <Link
            href="/ajuda"
            className="block px-3 py-2.5 text-sm text-[#0f1111] hover:bg-[#f7f8f8]"
          >
            Central de ajuda
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
