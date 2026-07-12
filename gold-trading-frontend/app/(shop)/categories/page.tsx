import type { Metadata } from "next";
import { CategoriesPageContent } from "./categories-page-content";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse all gold product categories",
};

export default function CategoriesPage() {
  return <CategoriesPageContent />;
}
