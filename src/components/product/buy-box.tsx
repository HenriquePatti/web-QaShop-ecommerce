"use client";

import { useRouter, usePathname } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { Product } from "@/types/api";
import { useAuthStore } from "@/stores/auth-store";
import { useCartSheetStore } from "@/stores/cart-sheet-store";
import { useAddToCart } from "@/hooks/use-cart";
import { PriceTag } from "./price-tag";
import { AddToCartButton } from "./add-to-cart-button";
import { Button } from "@/components/ui/button";
import { BUY_NOW_BUTTON_CLASS } from "@/lib/product-layout";
import { estimateDelivery } from "@/lib/delivery";
import { mockHasDeal, mockLowestPriceWindowDays } from "@/lib/mocks";
import { formatBRL, pluralize } from "@/lib/format";
import { SITE_STICKY_TOP_CLASS } from "@/lib/page-layout";

interface BuyBoxProps {
  product: Product;
}

/**
 * Buy Box (sticky direita) — versão fiel ao Amazon.com.br:
 * - PriceTag (com selo "menor preço em 365 dias" quando deal)
 * - Parcelamento "Em até 10x R$ X,XX sem juros"
 * - Estimativa de entrega ("GRÁTIS amanhã, 15 de maio")
 * - Janela de pedido ("Caso você compre dentro de Xh Ymin")
 * - Local de entrega (mock estático)
 * - Estoque, qty, botões amarelo (Adicionar) e laranja (Comprar agora)
 * - Tabela de meta-info (Enviado/Vendido/Devolução/Pagamento)
 * - Checkbox "presente"
 */
export function BuyBox({ product }: BuyBoxProps) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthStore((s) => s.token);
  const addToCart = useAddToCart({ silent: true });
  const openCartSheet = useCartSheetStore((s) => s.openSheet);
  const [qty, setQty] = useState(1);
  // useSyncExternalStore evita setState em useEffect: durante o SSR
  // devolvemos `false` (sem entrega), no client passa para `true` e
  // re-renderiza com a janela calculada.
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const delivery = useMemo(
    () => (isClient ? estimateDelivery(product.slug) : null),
    [isClient, product.slug],
  );

  const stock = product.stock;
  const outOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;
  const installment = product.price / 10;
  const hasDeal = mockHasDeal(product.slug);
  // Em /cart o fluxo permanece o antigo (toast); no resto, abre slide-panel + redirect
  const isOnCartPage = pathname?.startsWith("/cart");

  const handleAdd = async () => {
    if (!token) {
      toast.info("Faça login para adicionar ao carrinho");
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: qty });
      if (!isOnCartPage) {
        openCartSheet(product.id);
        // Redireciona para a página intermediária de "adicionado".
        router.push(`/cart/added?productId=${product.id}`);
      }
    } catch {
      // toast tratado no hook
    }
  };

  const handleBuyNow = async () => {
    if (!token) {
      toast.info("Faça login para continuar");
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: qty });
      router.push("/checkout");
    } catch {
      // toast tratado no hook
    }
  };

  return (
    <aside
      className={`bg-white border border-[#dddddd] rounded-md p-4 sticky ${SITE_STICKY_TOP_CLASS} space-y-3 h-fit self-start`}
      data-testid="buy-box"
    >
      {hasDeal && (
        <div
          className="inline-block bg-[#CC0C39] text-white text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-sm"
          data-testid="lowest-price-badge"
        >
          Menor preço em {mockLowestPriceWindowDays()} dias
        </div>
      )}

      <PriceTag price={product.price} slug={product.slug} size="lg" />

      {/* Parcelamento */}
      <div className="text-xs text-[#0f1111]">
        Em até{" "}
        <strong className="font-semibold">
          10x {formatBRL(installment)}
        </strong>{" "}
        sem juros
        <br />
        <button
          type="button"
          className="text-[#007185] hover:underline cursor-pointer"
        >
          Ver opções de pagamento
        </button>
      </div>

      {/* Entrega */}
      {delivery && (
        <div className="text-xs text-[#0f1111] border-t border-[#dddddd] pt-2 space-y-1 break-words">
          <p>
            Entrega <strong>GRÁTIS</strong>{" "}
            <strong>{delivery.dateLabel}</strong> no seu primeiro pedido. Se
            pedir dentro de <strong>{delivery.timeWindow}</strong>.
          </p>
          <p className="text-[#565959]">
            Entregando em São Paulo 01000-000.{" "}
            <button
              type="button"
              className="text-[#007185] hover:underline cursor-pointer"
            >
              Atualizar local
            </button>
          </p>
        </div>
      )}

      {/* Estoque */}
      <div>
        {outOfStock ? (
          <p
            className="text-[#b12704] text-base font-medium"
            data-testid="stock-status"
          >
            Sem estoque
          </p>
        ) : isLowStock ? (
          <p className="text-[#b12704] text-base" data-testid="stock-status">
            Apenas {stock} {pluralize(stock, "unidade", "unidades")} em estoque
          </p>
        ) : (
          <p
            className="text-[#007600] text-lg font-medium"
            data-testid="stock-status"
          >
            Em estoque
          </p>
        )}
      </div>

      {/* Quantidade */}
      <div className="flex items-center gap-2">
        <label htmlFor="qty-select" className="text-sm text-[#0f1111]">
          Qtd:
        </label>
        <select
          id="qty-select"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          disabled={outOfStock}
          className="border border-[#dddddd] rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#007185]"
          data-testid="qty-select"
        >
          {Array.from(
            { length: Math.min(Math.max(stock, 1), 10) },
            (_, i) => i + 1,
          ).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <AddToCartButton
        onClick={handleAdd}
        outOfStock={outOfStock}
        loading={addToCart.isPending}
      />
      <Button
        type="button"
        variant="amazonOrange"
        className={BUY_NOW_BUTTON_CLASS}
        onClick={handleBuyNow}
        disabled={outOfStock || addToCart.isPending}
        data-testid="buy-now-button"
      >
        Comprar agora
      </Button>

      {/* Tabela de meta-info */}
      <table className="w-full text-xs mt-3 border-t border-[#dddddd] pt-3">
        <tbody>
          <tr>
            <td className="text-[#565959] py-0.5 align-top w-1/2">Enviado por</td>
            <td className="text-[#007185] py-0.5">QaShop</td>
          </tr>
          <tr>
            <td className="text-[#565959] py-0.5 align-top">Vendido por</td>
            <td className="text-[#007185] py-0.5">QaShop</td>
          </tr>
          <tr>
            <td className="text-[#565959] py-0.5 align-top">Devolução</td>
            <td className="text-[#007185] py-0.5">
              Elegível para devolução, reembolso em até 30 dias
            </td>
          </tr>
          <tr>
            <td className="text-[#565959] py-0.5 align-top">Pagamento</td>
            <td className="text-[#007185] py-0.5">Transação segura</td>
          </tr>
        </tbody>
      </table>

      {/* Checkbox "presente" */}
      <label className="flex items-start gap-2 text-xs text-[#0f1111] cursor-pointer pt-2">
        <input
          type="checkbox"
          className="mt-0.5 accent-[#007185]"
          aria-label="Marcar como presente"
        />
        <span>Este pedido é para presente</span>
      </label>
    </aside>
  );
}
