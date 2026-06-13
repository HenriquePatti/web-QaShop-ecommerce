"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useCart } from "@/hooks/use-cart";
import { useRelatedProducts } from "@/hooks/use-products";
import { CartItemRow } from "@/components/cart/cart-item-row";
import { CouponInput } from "@/components/cart/coupon-input";
import { ExtendedWarrantyBanner } from "@/components/cart/extended-warranty-banner";
import { PaginatedCrossSellSection } from "@/components/product/paginated-cross-sell-section";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageContainer } from "@/components/layout/page-container";
import { pluralize } from "@/lib/format";
import {
  PAGE_GRID_WITH_SIDEBAR_CLASS,
  PAGE_PANEL_CLASS,
  PAGE_SECTION_TITLE_CLASS,
  PAGE_SIDEBAR_CLASS,
} from "@/lib/page-layout";

interface AppliedCoupon {
  code: string;
  discount: number;
  finalValue: number;
}

export default function CartPage() {
  const router = useRouter();
  const { authReady, isAuthenticated } = useAuthReady();
  const { data: cart, isLoading, isFetching } = useCart();
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);

  // Cross-sell: relacionados ao PRIMEIRO item via /products/:slug/related.
  // Filtragem (mesma categoria, ativos, em estoque, exclui o próprio) acontece no backend.
  const firstItemSlug = cart?.items[0]?.product.slug;
  const { data: relatedData } = useRelatedProducts(firstItemSlug, 12);
  const cartProductIds = new Set(cart?.items.map((it) => it.productId) ?? []);
  const related =
    relatedData
      ?.filter((p) => !cartProductIds.has(p.id))
      .slice(0, 12) ?? [];

  useEffect(() => {
    // Persiste APENAS o `code` do cupom — o desconto/finalValue são
    // recalculados em /checkout contra o subtotal atual do carrinho, evitando
    // descompasso quando o usuário altera quantidade entre as duas páginas.
    if (typeof window === "undefined") return;
    if (coupon) {
      sessionStorage.setItem(
        "qashop-coupon",
        JSON.stringify({ code: coupon.code }),
      );
    } else {
      sessionStorage.removeItem("qashop-coupon");
    }
  }, [coupon]);

  if (!authReady) {
    return (
      <PageContainer>
        <Skeleton className="h-72 w-full" />
      </PageContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="mx-auto max-w-3xl px-4 py-12 text-center bg-white border border-[#dddddd] rounded-md mt-6"
        data-testid="cart-login-required"
      >
        <h1 className="text-2xl font-bold text-[#0f1111]">
          Faça login para ver seu carrinho
        </h1>
        <p className="text-sm text-[#565959] mt-2">
          Você precisa estar autenticado para gerenciar itens do carrinho.
        </p>
        <Button asChild variant="amazonYellow" className="mt-4">
          <Link href="/login?redirect=/cart">Faça login</Link>
        </Button>
      </div>
    );
  }

  if (isLoading || isFetching || !cart) {
    return (
      <PageContainer>
        <Skeleton className="h-72 w-full" />
      </PageContainer>
    );
  }

  const empty = cart.items.length === 0;
  const subtotal = cart.subtotal;
  const total = coupon ? coupon.finalValue : subtotal;

  return (
    <PageContainer className="space-y-3" testId="cart-page">
      <div className={PAGE_GRID_WITH_SIDEBAR_CLASS}>
        <section className={PAGE_PANEL_CLASS}>
          <h1 className={`${PAGE_SECTION_TITLE_CLASS} border-b border-[#dddddd] pb-3`}>
            Carrinho de compras
          </h1>
          {empty ? (
            <div className="py-10 text-center" data-testid="cart-empty">
              <p className="text-lg text-[#0f1111]">Seu carrinho está vazio.</p>
              <Button asChild variant="amazonYellow" className="mt-4">
                <Link href="/products">Continuar comprando</Link>
              </Button>
            </div>
          ) : (
            <div data-testid="cart-items">
              <ExtendedWarrantyBanner />
              <div className="mt-3">
              {cart.items.map((it) => (
                <CartItemRow key={it.id} item={it} />
              ))}
              </div>
              <div className="text-right pt-4 text-base">
                Subtotal ({cart.itemCount}{" "}
                {pluralize(cart.itemCount, "item", "itens")}):{" "}
                <strong className="font-bold">
                  <Price value={subtotal} size="md" />
                </strong>
              </div>
            </div>
          )}
        </section>
        <aside className={PAGE_SIDEBAR_CLASS} data-testid="cart-order-summary">
          <p className="rounded-md bg-[#f0f9eb] px-2.5 py-2 text-sm leading-snug text-[#0f1111]">
            Seu pedido está qualificado para frete{" "}
            <strong className="font-bold text-[#007600]">GRÁTIS</strong>.
          </p>
          <div className="space-y-1 text-sm">
            <div>
              Subtotal ({cart.itemCount}{" "}
              {pluralize(cart.itemCount, "item", "itens")}):{" "}
              <strong className="font-bold">
                <Price value={subtotal} size="md" />
              </strong>
            </div>
            {coupon && coupon.discount > 0 && (
              <div className="text-[#007600] flex justify-between">
                <span>Desconto ({coupon.code}):</span>
                <strong>− <Price value={coupon.discount} size="sm" /></strong>
              </div>
            )}
            <div className="border-t border-[#dddddd] pt-1.5 flex justify-between text-base">
              <span>Total:</span>
              <strong
                className="font-bold text-[#b12704]"
                data-testid="cart-total"
              >
                <Price value={total} size="md" />
              </strong>
            </div>
          </div>
          <CouponInput
            orderValue={subtotal}
            onApplied={(c) => setCoupon(c)}
            appliedCode={coupon?.code ?? null}
            onCleared={() => setCoupon(null)}
          />
          <Button
            type="button"
            variant="amazonYellow"
            className="h-9 w-full rounded-full text-sm font-medium"
            disabled={empty}
            onClick={() => router.push("/checkout")}
            data-testid="checkout-button"
          >
            Fechar pedido
          </Button>
        </aside>
      </div>

      {/* Cross-sell: produtos relacionados aos itens já no carrinho */}
      {!empty && related.length > 0 && (
        <PaginatedCrossSellSection
          title="Frequentemente comprados em conjunto"
          products={related}
          testId="cart-cross-sell"
        />
      )}
    </PageContainer>
  );
}
