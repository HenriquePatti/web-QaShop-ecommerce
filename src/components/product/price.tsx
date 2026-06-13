import { splitPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

interface PriceProps {
  value: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_MAP: Record<NonNullable<PriceProps["size"]>, string> = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-xl",
  xl: "text-3xl",
};

export function Price({ value, size = "md", className }: PriceProps) {
  const { whole, cents } = splitPrice(value);
  return (
    <span
      className={cn("text-[#0f1111] font-medium leading-none", className)}
      data-testid="price"
    >
      <span className="text-xs align-top mr-0.5">R$</span>
      <span className={cn(SIZE_MAP[size], "font-medium")}>{whole}</span>
      <span className="text-xs align-top ml-0.5">,{cents}</span>
    </span>
  );
}

export function PriceMuted({ value, size = "md" }: PriceProps) {
  const { whole, cents } = splitPrice(value);
  return (
    <span className="text-[#565959]">
      <span className="text-xs align-top">R$</span>
      <span className={SIZE_MAP[size]}>{whole}</span>
      <span className="text-xs align-top">,{cents}</span>
    </span>
  );
}
