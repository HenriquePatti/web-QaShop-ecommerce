"use client";

import { splitPrice } from "@/lib/format";
import {
  mockDiscountPercent,
  mockHasDeal,
  mockOriginalPrice,
} from "@/lib/mocks";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  price: number;
  slug: string;
  /** "lg" para PDP / buy-box, "md" para listagens compactas. */
  size?: "md" | "lg";
  className?: string;
}

/**
 * Bloco de preço estilo Amazon: "-X%  R$ <inteiro><sup>,centavos</sup>"
 * + "De: R$ X,XX" riscado em cima quando o produto é "deal" (mock).
 *
 * Usa `mockHasDeal(slug)` — produtos cujo `slug.length % 2 === 0` mostram
 * o desconto. Para os demais, renderiza só o preço atual.
 */
export function PriceTag({ price, slug, size = "lg", className }: PriceTagProps) {
  const hasDeal = mockHasDeal(slug);
  const { whole, cents } = splitPrice(price);

  const wholeClass =
    size === "lg" ? "text-3xl font-bold" : "text-xl font-semibold";
  const symbolClass = size === "lg" ? "text-sm" : "text-xs";
  const centsClass = size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className={cn("space-y-0.5", className)} data-testid="price-tag">
      <div className="flex items-baseline gap-2 text-[#0f1111]">
        {hasDeal && (
          <span
            className="text-[#cc0c39] text-base font-medium"
            aria-label="Desconto"
          >
            -{mockDiscountPercent()}%
          </span>
        )}
        <span className="leading-none flex items-start">
          <span className={cn(symbolClass, "align-top mr-0.5 mt-1")}>R$</span>
          <span className={wholeClass}>{whole}</span>
          <sup className={cn(centsClass, "ml-0.5 mt-1")}>{cents}</sup>
        </span>
      </div>
      {hasDeal && (
        <div className="text-xs text-[#565959]">
          De:{" "}
          <span className="line-through">
            R$ {mockOriginalPrice(price).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      )}
    </div>
  );
}
