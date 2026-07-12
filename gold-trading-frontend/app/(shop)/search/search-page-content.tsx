"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/common/product-grid";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { useSearchProducts } from "@/hooks/use-products";
import { useState } from "react";

export function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const currentPage = Number(searchParams.get("page")) || 1;
  const [inputValue, setInputValue] = useState(query);

  const { data: searchData, isLoading } = useSearchProducts(query, {
    page: currentPage,
    limit: 20,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      router.push(`/search?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    params.set("page", page.toString());
    router.push(`/search?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const products = searchData?.data || [];
  const meta = searchData?.meta;

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "Search", href: "/search" },
          ...(query ? [{ label: `"${query}"` }] : []),
        ]}
      />

      <div className="mt-6 max-w-2xl">
        <form onSubmit={handleSearch}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for gold jewelry, coins, bars..."
              className="pl-11 h-12 text-base"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
            />
          </div>
        </form>
      </div>

      <div className="mt-8">
        {query && (
          <div className="mb-6">
            {isLoading ? (
              <div className="h-5 w-48 animate-pulse rounded bg-muted" />
            ) : meta ? (
              <p className="text-sm text-muted-foreground">
                {meta.totalItems} result{meta.totalItems !== 1 ? "s" : ""} for
                &quot;<span className="font-medium text-foreground">{query}</span>&quot;
              </p>
            ) : null}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card overflow-hidden">
                <div className="aspect-square animate-pulse bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : !query ? (
          <EmptyState
            icon={<Search className="h-12 w-12" />}
            title="Start searching"
            description="Type a search term to find gold products, jewelry, coins, and more."
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Search className="h-12 w-12" />}
            title="No results found"
            description={`We couldn't find any products matching "${query}". Try different keywords or browse our categories.`}
            action={{
              label: "Browse Categories",
              href: "/categories",
            }}
          />
        ) : (
          <>
            <ProductGrid products={products} />
            {meta && meta.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={meta.currentPage}
                  totalPages={meta.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
