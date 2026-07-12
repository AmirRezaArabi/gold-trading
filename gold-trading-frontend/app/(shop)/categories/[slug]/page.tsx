import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryDetailClient } from "./category-detail-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function getCategory(slug: string) {
  try {
    const res = await fetch(`${API_URL}/categories`);
    if (!res.ok) return null;
    const json = await res.json();
    const categories = json.data || [];
    return categories.find((c: { slug: string }) => c.slug === slug) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  return {
    title: category.name,
    description:
      category.description || `Browse ${category.name} products on GoldTrade`,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    notFound();
  }

  return <CategoryDetailClient category={category} />;
}
