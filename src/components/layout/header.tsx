"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useCart } from "@/hooks/use-cart";
import { useCartBadgeStore } from "@/stores/cart-badge-store";
import { useLogout } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { SubNav } from "./sub-nav";
import { CategoriesDrawer } from "./categories-drawer";
import { DeliveryLocation } from "./delivery-location";
import { pluralize } from "@/lib/format";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SITE_MAX_WIDTH_CLASS, HEADER_CONTROL_COL_CLASS, HEADER_CONTROL_ROW_CLASS } from "@/lib/page-layout";

const ALL_CATEGORIES = "__all__";

export function Header() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchValue, setSearchValue] = useState("");
  const [searchCategory, setSearchCategory] = useState<string>(ALL_CATEGORIES);
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const logout = useLogout();
  const badgeCount = useCartBadgeStore((s) => s.count);
  const { data: categories } = useCategories();
  useCart();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchValue.trim();
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (searchCategory !== ALL_CATEGORIES) params.set("category", searchCategory);
    const qs = params.toString();
    router.push(`/products${qs ? `?${qs}` : ""}`);
  }

  const selectedLabel =
    searchCategory === ALL_CATEGORIES
      ? "Todos"
      : (categories?.find((c) => c.slug === searchCategory)?.name ?? "Todos");

  const searchForm = (
    <form
      onSubmit={handleSearch}
      className="flex min-w-0 h-12 w-full"
      role="search"
      data-testid="search-form"
    >
      <div className="hidden sm:flex relative items-stretch">
        <select
          aria-label="Categoria de busca"
          value={searchCategory}
          onChange={(e) => setSearchCategory(e.target.value)}
          className="appearance-none bg-[#F3F3F3] hover:bg-[#e6e6e6] text-[#0f1111] text-xs rounded-l-md pl-2 pr-6 border-r border-[#cdcdcd] focus:outline-none cursor-pointer max-w-[120px]"
          data-testid="search-category"
        >
          <option value={ALL_CATEGORIES}>Todos</option>
          <option value={ALL_CATEGORIES} disabled>
            ─ Todos os Departamentos ─
          </option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="h-3 w-3 text-[#555] absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <span className="sr-only" data-testid="search-category-label">
          {selectedLabel}
        </span>
      </div>
      <input
        ref={inputRef}
        type="search"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        placeholder="Buscar na QaShop"
        className="flex-1 min-w-0 px-3 text-sm text-[#0f1111] bg-white focus:outline-none focus:ring-2 focus:ring-[#ffa41c] sm:rounded-none rounded-l-md"
        data-testid="search-input"
        aria-label="Campo de busca"
      />
      <button
        type="submit"
        className="bg-[#febd69] hover:bg-[#f3a847] text-[#0f1111] px-4 rounded-r-md flex items-center justify-center cursor-pointer"
        data-testid="search-submit"
        aria-label="Buscar"
      >
        <Search className="h-5 w-5" />
      </button>
    </form>
  );

  return (
    <header
      className="bg-[#131921] text-white sticky top-0 z-40"
      data-testid="site-header"
    >
      <div className={`mx-auto ${SITE_MAX_WIDTH_CLASS} px-2 py-2 space-y-2`}>
        {/* Linha principal */}
        <div className="flex items-center gap-1 min-w-0">
          {/* Desktop: drawer só no header; mobile usa ☰ Todos na sub-nav */}
          <div className="hidden md:block shrink-0">
            <CategoriesDrawer
              triggerClassName={`${HEADER_CONTROL_ROW_CLASS} !text-white hover:!text-white cursor-pointer`}
              testId="header-categories-drawer-trigger"
            />
          </div>

          <Link
            href="/"
            className="!text-white hover:!text-white inline-flex h-10 md:h-12 items-center gap-1 px-1 md:px-2 rounded-sm border border-transparent hover:border-white transition-colors min-w-0 flex-1 md:flex-initial shrink-0"
            data-testid="logo-link"
          >
            <ShoppingBag className="h-6 w-6 sm:h-7 sm:w-7 text-[#ffd814] shrink-0" />
            <div className="leading-tight min-w-0 truncate">
              <div className="text-base sm:text-lg font-bold tracking-tight">QaShop</div>
              <div className="text-[10px] text-gray-300 leading-none hidden sm:block">
                Prática para QA
              </div>
            </div>
          </Link>

          <DeliveryLocation className="hidden md:flex" />

          <div className="hidden md:flex flex-1 min-w-0">{searchForm}</div>

          <button
            type="button"
            className={`${HEADER_CONTROL_ROW_CLASS} hidden md:inline-flex text-white cursor-pointer`}
            aria-label="Selecionar idioma"
          >
            <span className="text-base leading-none">🇧🇷</span>
            <span className="text-sm font-bold">PT</span>
            <ChevronDown className="h-3 w-3" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="text-white cursor-pointer shrink-0 inline-flex items-center justify-center h-10 w-10 rounded-sm border border-transparent hover:border-white transition-colors md:h-12 md:w-auto md:px-2 md:flex-col md:items-start md:justify-center md:leading-tight md:gap-0.5"
                data-testid="account-menu-trigger"
                aria-label="Conta e listas"
              >
                <User className="h-6 w-6 md:hidden" aria-hidden="true" />
                <span className="hidden md:flex flex-col items-start leading-tight gap-0.5">
                  <span className="text-[11px] text-gray-300 leading-none">
                    {hydrated && user
                      ? `Olá, ${user.name.split(" ")[0]}`
                      : "Olá, faça seu login"}
                  </span>
                  <span className="text-sm font-bold flex items-center leading-none">
                    Conta e listas <ChevronDown className="h-3 w-3 ml-0.5" />
                  </span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[14rem]">
              {hydrated && user ? (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/account" data-testid="menu-account">
                      Sua conta
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders" data-testid="menu-orders">
                      Seus pedidos
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => logout()}
                    data-testid="menu-logout"
                  >
                    Sair
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/login" data-testid="menu-login">
                      Faça login
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/register" data-testid="menu-register">
                      Cadastre-se
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/account/orders"
            className={`!text-white hover:!text-white hidden lg:flex ${HEADER_CONTROL_COL_CLASS}`}
            data-testid="header-orders-link"
          >
            <div className="text-[11px] text-gray-300 leading-none">Devoluções</div>
            <div className="text-sm font-bold flex items-center gap-1 leading-none">
              <Package className="h-3 w-3" /> e Pedidos
            </div>
          </Link>

          <Link
            href="/cart"
            className="!text-white hover:!text-white relative inline-flex h-10 w-10 md:h-12 md:w-auto items-center justify-center md:justify-start gap-1 rounded-sm border border-transparent hover:border-white transition-colors shrink-0 md:px-2"
            data-testid="cart-link"
            aria-label="Carrinho"
          >
            <div className="relative shrink-0">
              <ShoppingCart className="h-6 w-6 md:h-7 md:w-7" />
              <span
                className="absolute -top-1 -right-2 bg-[#F08804] text-[#0f1111] font-bold text-xs min-w-[20px] h-[20px] px-1 rounded-full flex items-center justify-center leading-none"
                data-testid="cart-badge"
                aria-label={`Carrinho com ${badgeCount} ${pluralize(
                  badgeCount,
                  "item",
                  "itens",
                )}`}
              >
                {hydrated ? badgeCount : 0}
              </span>
            </div>
            <div className="leading-tight hidden sm:block">
              <div className="text-[11px] text-gray-300 leading-none">
                {hydrated ? badgeCount : 0}{" "}
                {pluralize(badgeCount, "item", "itens")}
              </div>
              <div className="text-sm font-bold leading-none">Carrinho</div>
            </div>
          </Link>
        </div>

        {/* Mobile: entrega + busca */}
        <div className="md:hidden space-y-2">
          <DeliveryLocation compact className="w-full" />
          {searchForm}
        </div>
      </div>

      <SubNav />
    </header>
  );
}
