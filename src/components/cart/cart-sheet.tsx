"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2, Trash2, X } from "lucide-react";
import { useCartSheetStore } from "@/stores/cart-sheet-store";
import { useAuthStore } from "@/stores/auth-store";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/hooks/use-cart";
import { useUserStats } from "@/hooks/use-user-stats";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/product/price";
import { ProductListingImage } from "@/components/product/product-listing-image";
import { productImage } from "@/lib/format";

const AUTO_CLOSE_MS = 4000;

/**
 * Slide panel que aparece da direita após adicionar um item ao carrinho.
 * Mostra subtotal, mensagem de boas-vindas (frete grátis), CTA para o
 * carrinho e mini-lista dos itens. Auto-fecha em 4s; usuário pode fechar
 * manualmente.
 *
 * Renderizado uma vez no LayoutShell — qualquer componente abre via
 * `useCartSheetStore.openSheet()`.
 */
export function CartSheet() {
  const open = useCartSheetStore((s) => s.open);
  const closeSheet = useCartSheetStore((s) => s.closeSheet);
  const lastAddedProductId = useCartSheetStore((s) => s.lastAddedProductId);
  const { data: cart } = useCart();
  const token = useAuthStore((s) => s.token);
  const { data: stats } = useUserStats();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(closeSheet, AUTO_CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [open, closeSheet]);

  const subtotal = cart?.subtotal ?? 0;
  // Banner motivacional: visitante sempre vê; logado só vê se ainda não
  // comprou nada. Para `isFirstPurchase=false`, escondemos.
  const showFirstOrderBanner = !token || stats?.isFirstPurchase !== false;

  return (
    <Sheet open={open} onOpenChange={(o) => (o ? null : closeSheet())}>
      <SheetContent
        side="cart"
        showClose={false}
        overlayClassName="bg-black/30"
        className="p-0"
        data-testid="cart-sheet"
        // Onde colocar o foco inicial — evita "saltar" para o primeiro item.
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#dddddd] px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#007600]"
              aria-hidden="true"
            />
            <SheetTitle className="text-sm font-bold leading-tight">
              Adicionado ao carrinho
            </SheetTitle>
          </div>
          <SheetClose asChild>
            <button
              type="button"
              className="shrink-0 rounded-sm p-1 hover:bg-[#f3f4f6] cursor-pointer"
              aria-label="Fechar painel do carrinho"
            >
              <X className="h-4 w-4" />
            </button>
          </SheetClose>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-2.5">
          <div className="text-sm">
            Subtotal:{" "}
            <strong className="font-bold">
              <Price value={subtotal} size="md" />
            </strong>
          </div>

          {showFirstOrderBanner && (
            <div className="rounded-md border border-[#FFD79A] bg-[#FFF3E0] p-2.5 text-xs leading-snug text-[#0f1111]">
              <strong>Bem-vindo(a) à QaShop!</strong> Seu primeiro pedido é
              elegível para <strong>frete GRÁTIS</strong>. Selecione esta
              opção na finalização do pedido.
            </div>
          )}

          <Button
            asChild
            variant="amazonYellow"
            className="h-9 w-full rounded-full text-sm font-medium"
            onClick={closeSheet}
          >
            <Link href="/cart">Ir para o carrinho</Link>
          </Button>

          {/* Lista compacta de itens */}
          {cart?.items.length ? (
            <div className="space-y-2.5 border-t border-[#dddddd] pt-2.5">
              {cart.items.map((item) => {
                const isLast = item.productId === lastAddedProductId;
                return (
                  <div
                    key={item.id}
                    className={`flex gap-2 ${isLast ? "-mx-1 rounded bg-[#fffbe6] px-1 py-1.5" : ""}`}
                  >
                    <ProductListingImage
                      src={productImage(item.product, 100)}
                      alt={item.product.name}
                      variant="thumb-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        onClick={closeSheet}
                        className="text-xs !text-[#0f1111] hover:!text-[#c7511f] line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <div className="mt-1 flex items-center justify-between">
                        <Price value={item.lineTotal ?? 0} size="sm" />
                        <span className="bg-[#cc0c39] text-white text-[10px] px-1 py-0.5 rounded font-medium">
                          Oferta
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => remove.mutate(item.productId)}
                          aria-label={`Remover ${item.product.name}`}
                          className="text-[#007185] hover:text-[#c7511f] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <div className="flex items-center border border-[#dddddd] rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              update.mutate({
                                productId: item.productId,
                                quantity: Math.max(0, item.quantity - 1),
                              })
                            }
                            className="px-2 py-0.5 hover:bg-[#f3f4f6] cursor-pointer text-xs"
                            aria-label="Diminuir"
                          >
                            −
                          </button>
                          <span className="px-2 text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              update.mutate({
                                productId: item.productId,
                                quantity: item.quantity + 1,
                              })
                            }
                            className="px-2 py-0.5 hover:bg-[#f3f4f6] cursor-pointer text-xs"
                            aria-label="Aumentar"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
