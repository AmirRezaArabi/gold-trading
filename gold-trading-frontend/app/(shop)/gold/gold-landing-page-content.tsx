"use client";

import Link from "next/link";
import { ArrowLeft, Banknote, ShieldCheck, TrendingUp, PackageOpen, CreditCard, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { useGoldPrice, useExchangeRate } from "@/hooks/use-gold";
import { formatPrice } from "@/lib/utils";

function formatRial(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ریال";
}

export function GoldLandingPageContent() {
  const { data: goldPriceData, isLoading: priceLoading } = useGoldPrice();
  const { data: exchangeRateData, isLoading: rateLoading } = useExchangeRate();

  const price = goldPriceData?.data;
  const rate = exchangeRateData?.data;

  const isPositive = (rate?.spread_percent || 0) >= 0;

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb items={[{ label: "سرمایه‌گذاری طلا" }]} />

      <div className="mt-6">
        <h1 className="text-3xl font-bold sm:text-4xl">سرمایه‌گذاری در طلا</h1>
        <p className="mt-2 text-muted-foreground text-lg">
          خرید و فروش طلای آبشده به صورت گرمی با کمترین کارمزد
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200 dark:from-amber-950/20 dark:to-amber-900/10 dark:border-amber-800/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">قیمت خرید هر گرم طلا</span>
              <Banknote className="h-5 w-5 text-amber-600" />
            </div>
            {priceLoading ? (
              <Skeleton className="mt-2 h-8 w-40" />
            ) : (
              <p className="mt-2 text-2xl font-bold text-amber-700 dark:text-amber-400">
                {rate ? formatRial(rate.buy_price) : "---"}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200 dark:from-green-950/20 dark:to-green-900/10 dark:border-green-800/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">قیمت فروش هر گرم طلا</span>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            {priceLoading ? (
              <Skeleton className="mt-2 h-8 w-40" />
            ) : (
              <p className="mt-2 text-2xl font-bold text-green-700 dark:text-green-400">
                {rate ? formatRial(rate.sell_price) : "---"}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200 dark:from-blue-950/20 dark:to-blue-900/10 dark:border-blue-800/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">تغییرات ۲۴ ساعت</span>
              <BarChart3 className="h-5 w-5 text-blue-600" />
            </div>
            {rateLoading ? (
              <Skeleton className="mt-2 h-8 w-32" />
            ) : (
              <div className="mt-2 flex items-center gap-2">
                <span className={`text-2xl font-bold ${isPositive ? "text-green-600" : "text-red-600"}`}>
                  {rate ? `${isPositive ? "+" : ""}${rate.spread_percent.toFixed(2)}%` : "---"}
                </span>
                {rate && (
                  <Badge variant={isPositive ? "success" : "destructive"}>
                    {isPositive ? "افزایش" : "کاهش"}
                  </Badge>
                )}
              </div>
            )}
            {price && (
              <p className="mt-1 text-xs text-muted-foreground">
                قیمت جهانی: {formatPrice(price.price_per_gram, price.currency)} / گرم
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <ShieldCheck className="h-7 w-7 text-amber-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">امنیت سرمایه</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              طلای شما در خزانه‌های امن نگهداری می‌شود و کاملاً تحت پوشش بیمه است
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <PackageOpen className="h-7 w-7 text-green-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">معامله لحظه‌ای</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              خرید و فروش طلا به صورت آنی و با قیمت لحظه‌ای بازار
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
              <CreditCard className="h-7 w-7 text-blue-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">کمترین کارمزد</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              تنها ۳٪ کارمزد خرید و فروش - رقابتی‌ترین نرخ بازار
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <Button asChild size="lg" className="gap-2">
          <Link href="/gold/buy">
            خرید طلا
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="gap-2">
          <Link href="/gold/sell">
            فروش طلا
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold">چگونه کار می‌کند</h2>
        <p className="mt-1 text-muted-foreground">مراحل سرمایه‌گذاری در طلا</p>
        <div className="mt-6 grid gap-6 md:grid-cols-4">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              ۱
            </div>
            <h3 className="mt-3 font-semibold">ثبت‌نام کنید</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              حساب کاربری خود را ایجاد کنید
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              ۲
            </div>
            <h3 className="mt-3 font-semibold">کیف پول خود را شارژ کنید</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              از درگاه بانکی مطمئن شارژ کنید
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              ۳
            </div>
            <h3 className="mt-3 font-semibold">طلا بخرید</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              هر مقدار که می‌خواهید طلا بخرید
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              ۴
            </div>
            <h3 className="mt-3 font-semibold">مدیریت کنید</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              دارایی خود را مشاهده و مدیریت کنید
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
