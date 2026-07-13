"use client";

import { useState, useEffect } from "react";
import { Timer, Flame, Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductGrid } from "@/components/common/product-grid";
import { useProducts } from "@/hooks/use-products";

export function DealsPageContent() {
  const [countdown, setCountdown] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59,
  });

  const { data: productsData, isLoading } = useProducts({
    sort: "price",
    order: "desc",
    limit: 20,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) {
          seconds = 59;
          minutes--;
        }
        if (minutes < 0) {
          minutes = 59;
          hours--;
        }
        if (hours < 0) {
          hours = 23;
          minutes = 59;
          seconds = 59;
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const allProducts = productsData?.data || [];
  const dealProducts = allProducts.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price);
  const featuredDeals = dealProducts.filter((p) => p.isFeatured);

  const formatTime = (value: number) => value.toString().padStart(2, "0");

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: "پیشنهادات ویژه" }]} />

      <div className="mt-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">پیشنهادات امروز</h1>
            <p className="text-muted-foreground">
              پیشنهادات محدود زمانی روی محصولات ممتاز طلا
            </p>
          </div>
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-destructive" />
              <span className="text-sm font-medium">پیشنهادات تمام می‌شود در:</span>
              <div className="flex items-center gap-1 font-mono text-lg font-bold">
                <span className="rounded bg-muted px-2 py-0.5">
                  {formatTime(countdown.hours)}
                </span>
                <span>:</span>
                <span className="rounded bg-muted px-2 py-0.5">
                  {formatTime(countdown.minutes)}
                </span>
                <span>:</span>
                <span className="rounded bg-muted px-2 py-0.5">
                  {formatTime(countdown.seconds)}
                </span>
              </div>
            </div>
            <Badge variant="destructive">
              <Percent className="mr-1 h-3 w-3" />
              تا {" "}
              {dealProducts.length > 0
                ? Math.max(
                    ...dealProducts.map((p) =>
                      p.compareAtPrice
                        ? Math.round(
                            ((p.compareAtPrice - p.price) / p.compareAtPrice) *
                              100
                          )
                        : 0
                    )
                  )
                : 0}
              % تخفیف
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8">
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
        ) : dealProducts.length > 0 ? (
          <>
            {featuredDeals.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
                  <Flame className="h-5 w-5 text-destructive" />
                  پیشنهادات ویژه
                </h2>
                <ProductGrid products={featuredDeals} />
              </div>
            )}

            <div>
              <h2 className="mb-4 text-lg font-semibold">همه پیشنهادات</h2>
              <ProductGrid products={dealProducts} />
            </div>
          </>
        ) : (
          <div className="py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Percent className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">هنوز پیشنهادی موجود نیست</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
              بعداً برای پیشنهادات شگفت‌انگیز طلا برگردید. پیشنهادات جدید
              روزانه اضافه می‌شوند.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
