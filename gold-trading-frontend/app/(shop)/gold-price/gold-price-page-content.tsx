"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TrendingUp, TrendingDown, ArrowRight, Info, Clock, DollarSign, Weight, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { useGoldPrice } from "@/hooks/use-gold";

export function GoldPricePageContent() {
  const { data: goldPriceData, isLoading } = useGoldPrice();
  const [chartData, setChartData] = useState<number[]>([]);

  const price = goldPriceData?.data;

  useEffect(() => {
    if (price) {
      setChartData((prev) => {
        const newChart = [...prev, price.buyPrice].slice(-24);
        return newChart;
      });
    }
  }, [price]);

  const pricePerGram = price ? price.buyPrice / 31.1035 : 0;
  const pricePerTola = price ? price.buyPrice * (11.664 / 31.1035) : 0;
  const pricePerOz = price?.buyPrice || 0;

  const isPositive = (price?.changePercent24h || 0) >= 0;

  const chartMin = chartData.length > 0 ? Math.min(...chartData) * 0.999 : 0;
  const chartMax = chartData.length > 0 ? Math.max(...chartData) * 1.001 : 1;

  const chartPoints =
    chartData.length > 1
      ? chartData
          .map((val, i) => {
            const x = (i / (chartData.length - 1)) * 100;
            const y =
              100 - ((val - chartMin) / (chartMax - chartMin)) * 100;
            return `${x},${y}`;
          })
          .join(" ")
      : "";

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: "قیمت طلا" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold sm:text-3xl">قیمت لحظه‌ای طلا</h1>
        <p className="mt-1 text-muted-foreground">
          قیمت طلا به صورت زنده و هر ۳۰ ثانیه به‌روزرسانی می‌شود
        </p>
      </div>

      {isLoading ? (
        <div className="mt-8 space-y-6">
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      ) : price ? (
        <div className="mt-8 space-y-6">
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      Gold (XAU/USD)
                    </span>
                    <Badge variant={isPositive ? "success" : "destructive"}>
                      {isPositive ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                      ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                      )}
                      {isPositive ? "+" : ""}
                      {price.changePercent24h.toFixed(2)}%
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="text-4xl font-bold sm:text-5xl">
                      ${price.buyPrice.toFixed(2)}
                    </span>
                    <span
                      className={`text-lg font-medium ${
                        isPositive ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      ${price.change24h.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    به‌روزرسانی: {new Date(price.updatedAt).toLocaleTimeString()}
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">قیمت فروش</p>
                    <p className="text-xl font-bold text-primary">
                      ${price.sellPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">اختلاف قیمت</p>
                    <p className="text-xl font-bold">
                      ${(price.buyPrice - price.sellPrice).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card>
              <CardContent className="p-4 text-center">
                <DollarSign className="mx-auto mb-1 h-5 w-5 text-primary" />
                <p className="text-xs text-muted-foreground">هر گرم</p>
                <p className="text-lg font-bold">${pricePerGram.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Weight className="mx-auto mb-1 h-5 w-5 text-primary" />
                <p className="text-xs text-muted-foreground">هر مثقال</p>
                <p className="text-lg font-bold">${pricePerTola.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <BarChart3 className="mx-auto mb-1 h-5 w-5 text-primary" />
                <p className="text-xs text-muted-foreground">بالاترین ۲۴ ساعته</p>
                <p className="text-lg font-bold">${price.high24h.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <BarChart3 className="mx-auto mb-1 h-5 w-5 text-primary" />
                <p className="text-xs text-muted-foreground">پایین‌ترین ۲۴ ساعته</p>
                <p className="text-lg font-bold">${price.low24h.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>

          {chartData.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">نمودار قیمت (جلسه فعلی)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative h-48 w-full">
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points={`0,100 ${chartPoints} 100,100`}
                      fill="url(#chartGradient)"
                    />
                    <polyline
                      points={chartPoints}
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth="0.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">جزئیات قیمت</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای اونس (۳۱.۱۰۳۵ گرم)
                  </span>
                  <span className="font-medium">${pricePerOz.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای گرم
                  </span>
                  <span className="font-medium">${pricePerGram.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    قیمت طلا به ازای مثقال (۱۱.۶۶۴ گرم)
                  </span>
                  <span className="font-medium">${pricePerTola.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">خرید طلا</h3>
                    <p className="text-sm text-muted-foreground">
                      خرید طلا به قیمت ${price.buyPrice.toFixed(2)}/اونس
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  در طلای فیزیکی سرمایه‌گذاری کنید که به درب منزل شما تحویل داده می‌شود یا در خزانه امن ما نگهداری می‌شود.
                </p>
                <Button className="w-full" asChild>
                  <Link href="/gold-wallet">
                    خرید طلا
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <TrendingDown className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">فروش طلا</h3>
                    <p className="text-sm text-muted-foreground">
                      فروش طلا به قیمت ${price.sellPrice.toFixed(2)}/اونس
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  طلای خود را فوراً با نرخ‌های رقابتی بازار بفروشید.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/gold-wallet">
                    فروش طلا
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  درباره سرمایه‌گذاری در طلا
                </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none text-sm text-muted-foreground space-y-3">
                <p>
                  طلا هزاران سال است که به عنوان ذخیره ارزش شناخته می‌شود. سرمایه‌گذاری در طلا
                  محافظتی در برابر تورم و نوسانات ارزی فراهم می‌کند. پلتفرم ما
                  قیمت‌های رقابتی بر اساس بازارهای بین‌المللی طلا در زمان واقعی ارائه می‌دهد.
                </p>
                <p>
                  می‌توانید طلا را در وزن‌های مختلف از ۰.۱ گرم خریداری کنید. تمام طلا
                  اصالت‌سنجی شده و دارای گواهی خلوص است. گزینه‌های نگهداری شامل
                  تحویل درب منزل یا نگهداری در خزانه امن است.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="mt-16 text-center">
          <p className="text-muted-foreground">امکان بارگذاری قیمت طلا وجود ندارد</p>
        </div>
      )}
    </div>
  );
}
