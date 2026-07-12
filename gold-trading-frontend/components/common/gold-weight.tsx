import { cn } from "@/lib/utils";

interface GoldWeightProps {
  grams: number;
  purity?: number;
  showLabel?: boolean;
  className?: string;
}

export function GoldWeight({
  grams,
  purity,
  showLabel = true,
  className,
}: GoldWeightProps) {
  return (
    <span className={cn("text-gold-dark font-medium", className)}>
      {grams.toFixed(2)}g
      {showLabel && purity && <span className="text-xs ml-1 opacity-70">{purity}K</span>}
    </span>
  );
}
