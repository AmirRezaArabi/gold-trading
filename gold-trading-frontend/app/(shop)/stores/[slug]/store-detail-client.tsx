"use client";

import { useState } from "react";
import Image from "next/image";
import {
  MapPin,
  Star,
  Shield,
  Phone,
  Mail,
  Calendar,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/common/product-grid";
import { Pagination } from "@/components/common/pagination";
import { Rating } from "@/components/common/rating";
import { useProducts } from "@/hooks/use-products";
import type { Store } from "@/types/seller";

interface StoreDetailClientProps {
  store: Store;
}

export function StoreDetailClient({ store }: StoreDetailClientProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const sortMap: Record<string, { sort?: string; order?: "asc" | "desc" }> = {
    newest: { sort: "createdAt", order: "desc" },
    price_asc: { sort: "price", order: "asc" },
    price_desc: { sort: "price", order: "desc" },
    popular: { sort: "soldCount", order: "desc" },
  };

  const sortParams = sortMap[sortBy] || sortMap.newest;

  const { data: productsData, isLoading } = useProducts({
    seller: store.slug,
    page: currentPage,
    limit: 20,
    ...sortParams,
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "Stores", href: "/stores" },
          { label: store.name },
        ]}
      />

      <div className="mt-6">
        <div className="relative h-48 overflow-hidden rounded-xl bg-muted sm:h-64">
          {store.banner ? (
            <Image
              src={store.banner}
              alt={store.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
              <span className="text-6xl font-bold text-primary/20">Au</span>
            </div>
          )}
        </div>

        <div className="relative -mt-12 sm:-mt-16">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-4 border-background bg-card sm:h-28 sm:w-28">
              {store.logo ? (
                <Image
                  src={store.logo}
                  alt={store.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary bg-muted sm:text-3xl">
                  {store.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 pt-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold">{store.name}</h1>
                {store.isVerified && (
                  <Badge variant="success">
                    <Shield className="mr-1 h-3 w-3" />
                    Verified
                  </Badge>
                )}
              </div>
              <div className="mt-2 flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                <Rating
                  value={store.rating}
                  showValue
                  reviewCount={store.reviewCount}
                  size="sm"
                />
                <span className="flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  {store.productCount} products
                </span>
                {store.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {store.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Products</h2>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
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
              emptyMessage="This store has no products yet."
            />
          )}

          {productsData?.meta && productsData.meta.totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={productsData.meta.currentPage}
                totalPages={productsData.meta.totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Store Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {store.location && (
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{store.location}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  Joined{" "}
                  {new Date(store.joinedAt).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span>{store.productCount} products listed</span>
              </div>
            </CardContent>
          </Card>

          {store.description && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {store.description}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rating Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold">{store.rating.toFixed(1)}</p>
                  <Rating value={store.rating} size="sm" />
                </div>
                <Separator orientation="vertical" className="h-12" />
                <div className="text-sm text-muted-foreground">
                  <p>
                    Based on{" "}
                    <span className="font-medium text-foreground">
                      {store.reviewCount}
                    </span>{" "}
                    reviews
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
