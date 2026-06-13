"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useAddToCart } from "@/hooks/use-cart";
import { useCartSheetStore } from "@/stores/cart-sheet-store";

interface ListingAddToCartProduct {
  id: string;
  slug: string;
}

/** Fluxo padrão de "Adicionar ao carrinho" em cards de listagem (home, /products, cross-sell). */
export function useListingAddToCart(product: ListingAddToCartProduct) {
  const router = useRouter();
  const { isAuthenticated } = useAuthReady();
  const addToCart = useAddToCart({ silent: true });
  const openCartSheet = useCartSheetStore((s) => s.openSheet);

  const handleAdd = async () => {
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
  };

  return { handleAdd, isPending: addToCart.isPending };
}
