import type { Metadata } from "next";
import { GoldLandingPageContent } from "./gold-landing-page-content";

export const metadata: Metadata = {
  title: "سرمایه‌گذاری طلا",
  description: "خرید و فروش طلای آبشده به صورت گرمی - سرمایه‌گذاری امن و سودآور",
};

export default function GoldLandingPage() {
  return <GoldLandingPageContent />;
}
