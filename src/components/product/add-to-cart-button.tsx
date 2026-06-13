"use client";

import { Button } from "@/components/ui/button";
import { ADD_TO_CART_BUTTON_CLASS } from "@/lib/product-layout";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  outOfStock?: boolean;
  className?: string;
  testId?: string;
}

/** CTA padrão "Adicionar ao carrinho" — buy-box, cross-sell e demais listagens. */
export function AddToCartButton({
  onClick,
  disabled = false,
  loading = false,
  outOfStock = false,
  className,
  testId = "add-to-cart-button",
}: AddToCartButtonProps) {
  const isDisabled = disabled || loading || outOfStock;

  return (
    <Button
      type="button"
      variant="amazonYellow"
      className={cn(ADD_TO_CART_BUTTON_CLASS, className)}
      onClick={onClick}
      disabled={isDisabled}
      data-testid={testId}
    >
      {outOfStock ? "Sem estoque" : "Adicionar ao carrinho"}
    </Button>
  );
}
