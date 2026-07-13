"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/common/product-grid";
import { Pagination } from "@/components/common/pagination";
import { useProducts, useCategories, useBrands } from "@/hooks/use-products";
import type { ProductSearchParams } from "@/types/product";

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "قیمت: کم به زیاد" },
  { value: "price_desc", label: "قیمت: زیاد به کم" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "rating", label: "بهترین امتیاز" },
  { value: "weight", label: "وزن طلا" },
];

const KARAT_OPTIONS = ["24K", "22K", "21K", "18K", "14K"];

const WEIGHT_RANGES = [
  { label: "کمتر از ۵ گرم", min: 0, max: 5 },
  { label: "۵ تا ۱۰ گرم", min: 5, max: 10 },
  { label: "۱۰ تا ۲۰ گرم", min: 10, max: 20 },
  { label: "۲۰ تا ۵۰ گرم", min: 20, max: 50 },
  { label: "بیش از ۵۰ گرم", min: 50, max: undefined },
];

export function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const currentCategory = searchParams.get("category") || undefined;
  const currentBrand = searchParams.get("brand") || undefined;
  const currentSort = searchParams.get("sort") || "newest";
  const currentPage = Number(searchParams.get("page")) || 1;
  const currentMinPrice = searchParams.get("minPrice")
    ? Number(searchParams.get("minPrice"))
    : undefined;
  const currentMaxPrice = searchParams.get("maxPrice")
    ? Number(searchParams.get("maxPrice"))
    : undefined;
  const currentKarat = searchParams.get("karat") || undefined;
  const currentMinWeight = searchParams.get("minWeight")
    ? Number(searchParams.get("minWeight"))
    : undefined;
  const currentMaxWeight = searchParams.get("maxWeight")
    ? Number(searchParams.get("maxWeight"))
    : undefined;
  const currentProductType = searchParams.get("productType") || undefined;

  const [minPriceInput, setMinPriceInput] = useState(
    currentMinPrice?.toString() || ""
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    currentMaxPrice?.toString() || ""
  );

  const params: ProductSearchParams & { page?: number; limit?: number; sort?: string; order?: "asc" | "desc" } = useMemo(() => {
    const p: ProductSearchParams & { page?: number; limit?: number; sort?: string; order?: "asc" | "desc" } = {
      page: currentPage,
      limit: 20,
    };
    if (currentCategory) p.category = currentCategory;
    if (currentBrand) p.brand = currentBrand;
    if (currentMinPrice) p.minPrice = currentMinPrice;
    if (currentMaxPrice) p.maxPrice = currentMaxPrice;
    if (currentSort) {
      if (currentSort === "price_asc") {
        p.sort = "price";
        p.order = "asc";
      } else if (currentSort === "price_desc") {
        p.sort = "price";
        p.order = "desc";
      } else if (currentSort === "newest") {
        p.sort = "createdAt";
        p.order = "desc";
      } else if (currentSort === "popular") {
        p.sort = "soldCount";
        p.order = "desc";
      } else if (currentSort === "rating") {
        p.sort = "rating";
        p.order = "desc";
      } else {
        p.sort = currentSort;
      }
    }
    return p;
  }, [
    currentPage,
    currentCategory,
    currentBrand,
    currentMinPrice,
    currentMaxPrice,
    currentSort,
  ]);

  const { data: productsData, isLoading } = useProducts(params);
  const { data: categoriesData } = useCategories();
  const { data: brandsData } = useBrands();

  const updateFilter = (key: string, value: string | undefined) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/products?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePriceFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPriceInput) {
      params.set("minPrice", minPriceInput);
    } else {
      params.delete("minPrice");
    }
    if (maxPriceInput) {
      params.set("maxPrice", maxPriceInput);
    } else {
      params.delete("maxPrice");
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const activeFilters = [
    currentCategory && { key: "category", label: categoriesData?.data?.find(c => c.slug === currentCategory)?.name || currentCategory },
    currentBrand && { key: "brand", label: brandsData?.data?.find(b => b.slug === currentBrand)?.name || currentBrand },
    currentKarat && { key: "karat", label: currentKarat },
    currentMinWeight && { key: "minWeight", label: `Min: ${currentMinWeight}g` },
    currentMaxWeight && { key: "maxWeight", label: `Max: ${currentMaxWeight}g` },
    currentMinPrice && { key: "minPrice", label: `Min: $${currentMinPrice}` },
    currentMaxPrice && { key: "maxPrice", label: `Max: $${currentMaxPrice}` },
    currentProductType && { key: "productType", label: currentProductType },
  ].filter(Boolean) as { key: string; label: string }[];

  const clearAllFilters = () => {
    router.push("/products");
    setMinPriceInput("");
    setMaxPriceInput("");
  };

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold">دسته‌بندی</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateFilter("category", undefined)}
            className={`block w-full text-left text-sm rounded-md px-3 py-1.5 transition-colors ${
              !currentCategory
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-accent"
            }`}
          >
            همه دسته‌بندی‌ها
          </button>
          {categoriesData?.data?.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateFilter("category", cat.slug)}
              className={`block w-full text-left text-sm rounded-md px-3 py-1.5 transition-colors ${
                currentCategory === cat.slug
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {cat.name}
              {cat.productCount !== undefined && (
                <span className="ml-1 text-xs">({cat.productCount})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">برند</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateFilter("brand", undefined)}
            className={`block w-full text-left text-sm rounded-md px-3 py-1.5 transition-colors ${
              !currentBrand
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-accent"
            }`}
          >
            همه برندها
          </button>
          {brandsData?.data?.map((brand) => (
            <button
              key={brand.id}
              onClick={() => updateFilter("brand", brand.slug)}
              className={`block w-full text-left text-sm rounded-md px-3 py-1.5 transition-colors ${
                currentBrand === brand.slug
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {brand.name}
              {brand.productCount !== undefined && (
                <span className="ml-1 text-xs">({brand.productCount})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">عیار طلا</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateFilter("karat", undefined)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
              !currentKarat
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-accent"
            }`}
          >
            همه
          </button>
          {KARAT_OPTIONS.map((karat) => (
            <button
              key={karat}
              onClick={() => updateFilter("karat", karat)}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                currentKarat === karat
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-accent"
              }`}
            >
              {karat}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">وزن طلا</h3>
        <div className="space-y-2">
          {WEIGHT_RANGES.map((range) => {
            const isActive =
              currentMinWeight === range.min && currentMaxWeight === range.max;
            return (
              <button
                key={range.label}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (isActive) {
                    params.delete("minWeight");
                    params.delete("maxWeight");
                  } else {
                    params.set("minWeight", range.min.toString());
                    if (range.max !== undefined) {
                      params.set("maxWeight", range.max.toString());
                    } else {
                      params.delete("maxWeight");
                    }
                  }
                  params.delete("page");
                  router.push(`/products?${params.toString()}`);
                }}
                className={`block w-full text-left text-sm rounded-md px-3 py-1.5 transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">محدوده قیمت</h3>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="حداقل"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            className="h-8 text-xs"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="number"
            placeholder="حداکثر"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            className="h-8 text-xs"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-full"
          onClick={handlePriceFilter}
        >
          اعمال
        </Button>
      </div>

      <Separator />

      <div>
        <h3 className="mb-3 text-sm font-semibold">نوع محصول</h3>
        <div className="space-y-2">
          {["gold_by_gram", "jewelry", "coin", "bar", "accessory"].map(
            (type) => (
              <button
                key={type}
                onClick={() =>
                  updateFilter(
                    "productType",
                    currentProductType === type ? undefined : type
                  )
                }
                className={`block w-full text-left text-sm rounded-md px-3 py-1.5 capitalize transition-colors ${
                  currentProductType === type
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent"
                }`}
              >
                {type.replace(/_/g, " ")}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "محصولات" },
        ]}
      />

      <div className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">محصولات</h1>
          {productsData?.meta && (
            <p className="text-sm text-muted-foreground mt-1">
              {productsData.meta.totalItems} محصول یافت شد
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            فیلترها
          </Button>

          <Select
            value={currentSort}
            onValueChange={(value) => updateFilter("sort", value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="مرتب‌سازی" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">فیلترهای فعال:</span>
          {activeFilters.map((filter) => (
            <Badge
              key={filter.key}
              variant="secondary"
              className="gap-1 cursor-pointer"
              onClick={() => updateFilter(filter.key, undefined)}
            >
              {filter.label}
              <X className="h-3 w-3" />
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-xs"
          >
            پاک کردن همه
          </Button>
        </div>
      )}

      <div className="mt-6 flex gap-6">
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-80 bg-background p-4 overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">فیلترها</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <FilterSidebar />
            </div>
          </div>
        )}

        <aside className="hidden w-64 flex-shrink-0 lg:block">
          <FilterSidebar />
        </aside>

        <div className="flex-1">
          <ProductGrid
            products={productsData?.data || []}
            emptyMessage="محصولی با فیلترهای شما مطابقت ندارد. معیارهای خود را تغییر دهید."
          />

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
    </div>
  );
}
