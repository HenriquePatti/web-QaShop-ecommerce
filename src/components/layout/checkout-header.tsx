"use client";

import Link from "next/link";
import { Lock, ShoppingBag, ShoppingCart } from "lucide-react";
import { useCartBadgeStore } from "@/stores/cart-badge-store";
import { pluralize } from "@/lib/format";
import { SITE_MAX_WIDTH_CLASS } from "@/lib/page-layout";

/**
 * Header simplificado usado APENAS no /checkout.
 * Faixa navy, logo à esquerda, título de segurança responsivo e carrinho à direita.
 */
export function CheckoutHeader() {
  const badgeCount = useCartBadgeStore((s) => s.count);

  return (
    <header className="bg-[#131921] text-white border-b border-[#252f3e]">
      <div
        className={`mx-auto ${SITE_MAX_WIDTH_CLASS} flex min-w-0 items-center justify-between gap-2 px-3 py-2.5`}
      >
        <Link
          href="/"
          className="!text-white hover:!text-white flex min-w-0 shrink items-center gap-1.5"
        >
          <ShoppingBag className="h-6 w-6 sm:h-7 sm:w-7 text-[#ffd814] shrink-0" />
          <div className="leading-tight min-w-0">
            <div className="text-lg sm:text-2xl font-bold tracking-tight truncate">
              QaShop
            </div>
            <div className="text-[10px] text-gray-300 -mt-0.5 hidden sm:block">
              prime
            </div>
          </div>
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-center px-1 text-white">
          <span className="inline-flex max-w-full items-center gap-1.5 text-xs sm:text-sm lg:text-lg font-serif min-w-0">
            <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
            <span className="truncate sm:hidden">Checkout seguro</span>
            <span className="truncate hidden sm:inline lg:hidden">
              Finalização segura
            </span>
            <span className="truncate hidden lg:inline">
              Finalização da compra segura
            </span>
          </span>
        </div>

        <Link
          href="/cart"
          className="!text-white hover:!text-white relative shrink-0"
          aria-label={`Carrinho com ${badgeCount} ${pluralize(
            badgeCount,
            "item",
            "itens",
          )}`}
        >
          <ShoppingCart className="h-6 w-6 sm:h-7 sm:w-7" />
          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#F08804] text-[#0f1111] font-bold text-xs min-w-[20px] h-[20px] px-1 rounded-full flex items-center justify-center leading-none">
              {badgeCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
