"use client";

import { create } from "zustand";

interface CartBadgeState {
  count: number;
  setCount: (count: number) => void;
}

/**
 * Contador local do carrinho exibido no header.
 * Mantido em sync por hooks que escutam a query do carrinho.
 */
export const useCartBadgeStore = create<CartBadgeState>()((set) => ({
  count: 0,
  setCount: (count) => set({ count }),
}));
