"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingProps {
  value: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  reviewCount?: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
}

const sizeMap = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export function Rating({
  value,
  maxRating = 5,
  size = "md",
  showValue = false,
  reviewCount,
  onChange,
  readonly = true,
}: RatingProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: maxRating }).map((_, i) => {
          const filled = i < Math.floor(value);
          const partial = !filled && i < value;

          return (
            <button
              key={i}
              type="button"
              disabled={readonly}
              onClick={() => onChange?.(i + 1)}
              className={cn(
                "relative",
                !readonly && "cursor-pointer hover:scale-110 transition-transform",
                readonly && "cursor-default"
              )}
            >
              <Star
                className={cn(
                  sizeMap[size],
                  filled
                    ? "fill-primary text-primary"
                    : partial
                    ? "fill-primary/50 text-primary"
                    : "fill-muted text-muted-foreground"
                )}
              />
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="ml-1 text-sm font-medium">{value.toFixed(1)}</span>
      )}
      {reviewCount !== undefined && (
        <span className="text-sm text-muted-foreground">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
