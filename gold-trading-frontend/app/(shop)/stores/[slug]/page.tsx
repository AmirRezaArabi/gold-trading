import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreDetailClient } from "./store-detail-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function getStore(slug: string) {
  try {
    const res = await fetch(`${API_URL}/sellers/stores/${slug}`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.data || null;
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
  const store = await getStore(slug);
  if (!store) {
    return { title: "Store Not Found" };
  }
  return {
    title: store.name,
    description: store.description || `Shop at ${store.name} on GoldTrade`,
  };
}

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await getStore(slug);

  if (!store) {
    notFound();
  }

  return <StoreDetailClient store={store} />;
}
