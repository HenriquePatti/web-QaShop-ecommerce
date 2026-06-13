"use client";

import { useRouter } from "next/navigation";
import type { Product } from "@/types/api";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useAddToCart } from "@/hooks/use-cart";
import { useCartSheetStore } from "@/stores/cart-sheet-store";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface MobileBuyBarProps {
  product: Product;
}

/** Barra fixa de compra — visível apenas em telas pequenas. */
export function MobileBuyBar({ product }: MobileBuyBarProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthReady();
  const addToCart = useAddToCart({ silent: true });
  const openCartSheet = useCartSheetStore((s) => s.openSheet);
  const outOfStock = product.stock <= 0;

  async function handleAdd() {
    if (!isAuthenticated) {
      toast.info("Faça login para adicionar ao carrinho");
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: 1 });
      openCartSheet(product.id);
      router.push(`/cart/added?productId=${product.id}`);
    } catch {
      // toast no hook
    }
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#dddddd] bg-white px-3 py-2 lg:hidden"
      data-testid="mobile-buy-bar"
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
        <Price value={product.price} size="lg" />
        <Button
          type="button"
          variant="amazonYellow"
          className="flex-1 rounded-full text-sm"
          onClick={handleAdd}
          disabled={outOfStock || addToCart.isPending}
        >
          {outOfStock ? "Sem estoque" : "Adicionar ao carrinho"}
        </Button>
      </div>
    </div>
  );
}
