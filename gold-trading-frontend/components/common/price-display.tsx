import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number;
  currency?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: { price: "text-sm", compare: "text-xs" },
  md: { price: "text-lg", compare: "text-sm" },
  lg: { price: "text-2xl", compare: "text-base" },
};

export function PriceDisplay({
  price,
  compareAtPrice,
  currency = "USD",
  size = "md",
  className,
}: PriceDisplayProps) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("font-bold text-primary", sizeClasses[size].price)}>
        {formatPrice(price, currency)}
      </span>
      {compareAtPrice && compareAtPrice > price && (
        <span
          className={cn(
            "text-muted-foreground line-through",
            sizeClasses[size].compare
          )}
        >
          {formatPrice(compareAtPrice, currency)}
        </span>
      )}
    </div>
  );
}
