import type { Cart, CartItem } from "@/types/api";

/** Agrupa itens repetidos do mesmo produto (defesa no front). */
export function normalizeCart(cart: Cart): Cart {
  const merged = new Map<string, CartItem>();

  for (const item of cart.items) {
    const prev = merged.get(item.productId);
    if (!prev) {
      merged.set(item.productId, item);
      continue;
    }

    const quantity = prev.quantity + item.quantity;
    const unitPrice = prev.unitPrice ?? item.unitPrice;
    const lineTotal =
      unitPrice != null
        ? Math.round(unitPrice * quantity * 100) / 100
        : (prev.lineTotal ?? 0) + (item.lineTotal ?? 0);

    merged.set(item.productId, {
      ...prev,
      quantity,
      unitPrice,
      lineTotal,
    });
  }

  const items = Array.from(merged.values());
  const subtotal =
    Math.round(items.reduce((sum, it) => sum + (it.lineTotal ?? 0), 0) * 100) /
    100;
  const itemCount = items.reduce((sum, it) => sum + it.quantity, 0);

  return { ...cart, items, subtotal, itemCount };
}
