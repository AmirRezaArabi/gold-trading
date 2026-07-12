"use client";

import { useGoldPrice } from "@/hooks/use-gold";
import { TrendingUp, TrendingDown } from "lucide-react";

export function GoldTicker() {
  const { data: goldPriceData } = useGoldPrice();

  if (!goldPriceData) return null;

  const price = goldPriceData.data;
  const isPositive = price.changePercent24h >= 0;

  return (
    <div className="bg-gold-dark text-white text-xs">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center h-7 overflow-hidden">
          <div className="flex items-center gap-8 whitespace-nowrap animate-ticker">
            <span className="font-medium">
              Gold (XAU/USD): ${price.buyPrice.toFixed(2)}
              <span className={`ml-1 ${isPositive ? "text-emerald-300" : "text-red-300"}`}>
                {isPositive ? "▲" : "▼"} {Math.abs(price.changePercent24h).toFixed(2)}%
              </span>
            </span>
            <span className="text-white/60">|</span>
            <span>
              Buy: ${price.buyPrice.toFixed(2)} | Sell: ${price.sellPrice.toFixed(2)}
            </span>
            <span className="text-white/60">|</span>
            <span>
              24h High: ${price.high24h.toFixed(2)} | Low: ${price.low24h.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
