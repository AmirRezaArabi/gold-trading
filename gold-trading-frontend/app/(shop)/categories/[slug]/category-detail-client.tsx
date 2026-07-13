"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/common/product-grid";
import { Pagination } from "@/components/common/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsByCategory } from "@/hooks/use-products";
import type { Category } from "@/types/product";

interface CategoryDetailClientProps {
  category: Category;
}

function CategoryContent({ category }: CategoryDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;
  const currentSort = searchParams.get("sort") || "newest";

  const sortMap: Record<string, { sort?: string; order?: "asc" | "desc" }> = {
    newest: { sort: "createdAt", order: "desc" },
    price_asc: { sort: "price", order: "asc" },
    price_desc: { sort: "price", order: "desc" },
    popular: { sort: "soldCount", order: "desc" },
    rating: { sort: "rating", order: "desc" },
  };

  const sortParams = sortMap[currentSort] || sortMap.newest;

  const { data: productsData, isLoading } = useProductsByCategory(
    category.slug,
    {
      page: currentPage,
      limit: 20,
      ...sortParams,
    }
  );

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/categories/${category.slug}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    router.push(`/categories/${category.slug}?${params.toString()}`);
  };

  const subcategories = category.children || [];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "دسته‌بندی‌ها", href: "/categories" },
          { label: category.name },
        ]}
      />

      <div className="mt-6">
        <h1 className="text-2xl font-bold">{category.name}</h1>
        {category.description && (
          <p className="mt-1 text-muted-foreground">{category.description}</p>
        )}
      </div>

      {subcategories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {subcategories.map((sub) => (
            <a
              key={sub.id}
              href={`/categories/${sub.slug}`}
              className="rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:bg-primary/10 hover:text-primary hover:border-primary/20"
            >
              {sub.name}
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {productsData?.meta?.totalItems || 0} محصول
        </p>
        <Select value={currentSort} onValueChange={handleSortChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="مرتب‌سازی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">جدیدترین</SelectItem>
            <SelectItem value="price_asc">قیمت: کم به زیاد</SelectItem>
            <SelectItem value="price_desc">قیمت: زیاد به کم</SelectItem>
            <SelectItem value="popular">محبوب‌ترین</SelectItem>
            <SelectItem value="rating">بهترین امتیاز</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6">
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
        ) : (
          <ProductGrid
            products={productsData?.data || []}
            emptyMessage={`هنوز محصولی در ${category.name} موجود نیست.`}
          />
        )}

        {productsData?.meta && productsData.meta.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={productsData.meta.currentPage}
              totalPages={productsData.meta.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function CategoryDetailClient({
  category,
}: CategoryDetailClientProps) {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card overflow-hidden">
                <div className="aspect-square animate-pulse bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <CategoryContent category={category} />
    </Suspense>
  );
}
