import type { Metadata } from "next";
import { StoresPageContent } from "./stores-page-content";

export const metadata: Metadata = {
  title: "Stores",
  description: "Browse verified gold sellers on GoldTrade",
};

export default function StoresPage() {
  return <StoresPageContent />;
}
