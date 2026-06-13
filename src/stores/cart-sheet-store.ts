"use client";

import { create } from "zustand";

interface CartSheetState {
  /** True quando o mini-cart slide panel está aberto. */
  open: boolean;
  /** ID do produto recém-adicionado (para destacar no painel). */
  lastAddedProductId: string | null;
  openSheet: (productId?: string) => void;
  closeSheet: () => void;
}

/**
 * Estado leve para o slide panel do carrinho. Disparado quando o usuário
 * clica em "Adicionar ao carrinho" em qualquer página que NÃO seja /cart.
 */
export const useCartSheetStore = create<CartSheetState>()((set) => ({
  open: false,
  lastAddedProductId: null,
  openSheet: (productId) =>
    set({ open: true, lastAddedProductId: productId ?? null }),
  closeSheet: () => set({ open: false }),
}));
