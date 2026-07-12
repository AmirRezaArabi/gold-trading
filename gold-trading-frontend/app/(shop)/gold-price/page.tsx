import type { Metadata } from "next";
import { GoldPricePageContent } from "./gold-price-page-content";

export const metadata: Metadata = {
  title: "Gold Price",
  description:
    "Live gold prices, real-time market data, and gold investment information",
};

export default function GoldPricePage() {
  return <GoldPricePageContent />;
}
