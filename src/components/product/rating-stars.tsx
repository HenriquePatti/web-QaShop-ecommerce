import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  value: number | null | undefined;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
} as const;

export function RatingStars({
  value,
  size = "sm",
  showValue = false,
  className,
}: RatingStarsProps) {
  const v = value ?? 0;
  const full = Math.floor(v);
  const hasHalf = v - full >= 0.25 && v - full < 0.75;
  const total = 5;
  const filled = hasHalf ? full + 1 : full;
  const empty = total - (hasHalf ? full + 1 : full);

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`Nota ${v} de 5`}
      data-testid="rating-stars"
    >
      {Array.from({ length: full }).map((_, i) => (
        <Star
          key={`f${i}`}
          className={cn(SIZE_MAP[size], "fill-[#ffa41c] text-[#ffa41c]")}
        />
      ))}
      {hasHalf && (
        <StarHalf
          className={cn(SIZE_MAP[size], "fill-[#ffa41c] text-[#ffa41c]")}
        />
      )}
      {Array.from({ length: empty }).map((_, i) => (
        <Star
          key={`e${i}`}
          className={cn(SIZE_MAP[size], "text-[#ffa41c]")}
        />
      ))}
      {showValue && (
        <span className="ml-1 text-sm text-[#007185]">{v.toFixed(1)}</span>
      )}
      {/* keep variable used for type */}
      <span className="sr-only">{filled + empty} estrelas</span>
    </span>
  );
}
