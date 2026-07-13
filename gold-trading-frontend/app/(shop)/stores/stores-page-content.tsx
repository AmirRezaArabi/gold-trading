"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, Star, Shield, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Pagination } from "@/components/common/pagination";
import { useStores } from "@/hooks/use-sellers";
import { Skeleton } from "@/components/ui/skeleton";

export function StoresPageContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: storesData, isLoading } = useStores({
    page: currentPage,
    limit: 12,
  });

  const stores = storesData?.data || [];
  const meta = storesData?.meta;

  const featuredStores = stores.filter((s) => s.isVerified);
  const regularStores = stores.filter((s) => !s.isVerified);

  const filteredStores = searchQuery
    ? stores.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.location.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : stores;

  const displayFeatured = searchQuery
    ? filteredStores.filter((s) => s.isVerified)
    : featuredStores;
  const displayRegular = searchQuery
    ? filteredStores.filter((s) => !s.isVerified)
    : regularStores;

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: "فروشگاه‌ها" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold">فروشگاه‌های طلا</h1>
        <p className="mt-1 text-muted-foreground">
          فروشندگان تایید شده طلا و محصولات آن‌ها را مرور کنید
        </p>
      </div>

      <div className="mt-6 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="جستجوی فروشگاه بر اساس نام یا موقعیت..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="mt-8 space-y-8">
          <div>
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card overflow-hidden">
                  <Skeleton className="h-32" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-3 w-48" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="mt-16 text-center">
          <Store className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">
            {searchQuery
              ? `فروشگاهی با "${searchQuery}" یافت نشد`
              : "هنوز فروشگاهی موجود نیست"}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {displayFeatured.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                فروشگاه‌های تایید شده
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {displayFeatured.map((store) => (
                  <Link
                    key={store.id}
                    href={`/stores/${store.slug}`}
                    className="group"
                  >
                    <div className="overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:border-primary/20">
                      <div className="relative h-32 bg-muted overflow-hidden">
                        {store.banner ? (
                          <Image
                            src={store.banner}
                            alt={store.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                            <span className="text-3xl font-bold text-primary/20">
                              Au
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="relative -mt-8 h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border-2 border-background bg-card">
                            {store.logo ? (
                              <Image
                                src={store.logo}
                                alt={store.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary bg-muted">
                                {store.name.charAt(0)}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <h3 className="font-semibold group-hover:text-primary transition-colors truncate">
                                {store.name}
                              </h3>
                              {store.isVerified && (
                                <Badge variant="success" className="text-[10px]">
                                  تایید شده
                                </Badge>
                              )}
                            </div>
                            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-primary text-primary" />
                                {store.rating.toFixed(1)} ({store.reviewCount})
                              </span>
                               <span>{store.productCount} محصول</span>
                            </div>
                          </div>
                        </div>
                        {store.location && (
                          <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {store.location}
                          </div>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            عضو از{" "}
                            {new Date(store.joinedAt).toLocaleDateString("fa-IR", {
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {displayRegular.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold">همه فروشگاه‌ها</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {displayRegular.map((store) => (
                  <Link
                    key={store.id}
                    href={`/stores/${store.slug}`}
                    className="group"
                  >
                    <div className="overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:border-primary/20">
                      <div className="relative h-32 bg-muted overflow-hidden">
                        {store.banner ? (
                          <Image
                            src={store.banner}
                            alt={store.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                            <span className="text-3xl font-bold text-muted-foreground/30">
                              Au
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="relative -mt-8 h-12 w-12 flex-shrink-0 overflow-hidden rounded-full border-2 border-background bg-card">
                            {store.logo ? (
                              <Image
                                src={store.logo}
                                alt={store.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary bg-muted">
                                {store.name.charAt(0)}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold group-hover:text-primary transition-colors truncate">
                              {store.name}
                            </h3>
                            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-primary text-primary" />
                                {store.rating.toFixed(1)} ({store.reviewCount})
                              </span>
                               <span>{store.productCount} محصول</span>
                            </div>
                          </div>
                        </div>
                        {store.location && (
                          <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {store.location}
                          </div>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            عضو از{" "}
                            {new Date(store.joinedAt).toLocaleDateString("fa-IR", {
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {meta && meta.totalPages > 1 && !searchQuery && (
            <div className="mt-8">
              <Pagination
                currentPage={meta.currentPage}
                totalPages={meta.totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Store({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7" />
    </svg>
  );
}
