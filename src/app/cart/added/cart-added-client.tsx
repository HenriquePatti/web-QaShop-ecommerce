"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useCart } from "@/hooks/use-cart";
import {
  useProductById,
  useProducts,
  useRelatedProducts,
} from "@/hooks/use-products";
import { useUserStats } from "@/hooks/use-user-stats";
import { Price } from "@/components/product/price";
import { PaginatedCrossSellSection } from "@/components/product/paginated-cross-sell-section";
import { ExtendedWarrantyBanner } from "@/components/cart/extended-warranty-banner";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { pluralize, productImage } from "@/lib/format";
import {
  PAGE_GRID_WITH_SIDEBAR_CLASS,
  PAGE_PANEL_CLASS,
  PAGE_SIDEBAR_CLASS,
} from "@/lib/page-layout";

export function CartAddedClient() {
  const sp = useSearchParams();
  const router = useRouter();
  const productId = sp.get("productId") ?? undefined;

  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);

  const { data: cart } = useCart();
  const { data: product, isLoading: productLoading } = useProductById(productId);
  const { data: stats } = useUserStats();

  const { data: relatedData } = useRelatedProducts(product?.slug, 12);
  const related = relatedData ?? [];

  const { data: bestRaw } = useProducts({ pageSize: 12 });
  const best =
    bestRaw?.data
      .filter(
        (p) => p.id !== productId && !related.some((r) => r.id === p.id),
      )
      .slice(0, 12) ?? [];

  const showFirstOrderBanner = !token || stats?.isFirstPurchase !== false;

  const subtotal = cart?.subtotal ?? 0;
  const itemsCount = cart?.itemCount ?? 0;

  return (
    <PageContainer className="space-y-3" testId="cart-added-page">
      <div className={PAGE_GRID_WITH_SIDEBAR_CLASS}>
        <section className={PAGE_PANEL_CLASS}>
          <div className="flex items-start gap-3">
            {productLoading ? (
              <Skeleton className="h-20 w-20 shrink-0 rounded" />
            ) : product ? (
              <Link href={`/products/${product.slug}`} className="shrink-0">
                <ProductListingImage
                  src={productImage(product, 200)}
                  alt={product.name}
                  variant="thumb-md"
                />
              </Link>
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[#007600]">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h1 className="text-lg font-bold leading-tight">
                  Adicionado ao carrinho
                </h1>
              </div>
              {product && (
                <p className="mt-1 line-clamp-2 text-sm text-[#0f1111]">
                  {product.name}
                </p>
              )}
              {showFirstOrderBanner && (
                <p className="mt-2 text-xs leading-relaxed text-[#565959]">
                  Bem-vindo(a) à <strong className="text-[#0f1111]">QaShop</strong>!
                  Seu primeiro pedido é elegível para{" "}
                  <strong className="text-[#0f1111]">frete GRÁTIS</strong>.{" "}
                  <button
                    type="button"
                    className="cursor-pointer text-[#007185] hover:underline"
                  >
                    Ver detalhes
                  </button>
                </p>
              )}
            </div>
          </div>
          <ExtendedWarrantyBanner />
        </section>

        <aside className={PAGE_SIDEBAR_CLASS}>
          {hydrated && token ? (
            <>
              <div className="text-sm">
                Subtotal do carrinho:{" "}
                <strong className="font-bold">
                  <Price value={subtotal} size="md" />
                </strong>
              </div>
              <label className="flex cursor-pointer items-start gap-2 text-xs text-[#0f1111]">
                <input type="checkbox" className="mt-0.5 accent-[#007185]" />
                <span>Este pedido é um presente</span>
              </label>
              <Button
                type="button"
                variant="amazonYellow"
                className="h-9 w-full rounded-full text-sm"
                onClick={() => router.push("/checkout")}
                disabled={itemsCount === 0}
              >
                Fechar pedido ({itemsCount}{" "}
                {pluralize(itemsCount, "produto", "produtos")})
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-9 w-full rounded-full text-sm"
              >
                <Link href="/cart">Ir para o carrinho</Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-[#0f1111]">
                Você ainda não está autenticado. Entre na sua conta para
                finalizar a compra.
              </p>
              <Button
                asChild
                variant="amazonYellow"
                className="h-9 w-full rounded-full text-sm"
              >
                <Link href="/login?redirect=/cart">Fazer login</Link>
              </Button>
            </>
          )}
          {hydrated && !token && (
            <p className="border-t border-[#dddddd] pt-2 text-xs text-[#565959]">
              Para uma experiência completa,{" "}
              <Link
                href="/login"
                className="font-medium text-[#007185] hover:underline"
              >
                faça login na sua conta
              </Link>
              .
            </p>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <PaginatedCrossSellSection
          title="Frequentemente comprados em conjunto"
          products={related}
          testId="cross-sell-related"
        />
      )}

      {best.length > 0 && (
        <PaginatedCrossSellSection
          title="Acessórios mais vendidos para o seu produto"
          products={best}
          testId="cross-sell-best"
        />
      )}
    </PageContainer>
  );
}
