import type { Metadata } from "next";
import { DealsPageContent } from "./deals-page-content";

export const metadata: Metadata = {
  title: "Deals",
  description: "Today's best deals and discounted gold products",
};

export default function DealsPage() {
  return <DealsPageContent />;
}
