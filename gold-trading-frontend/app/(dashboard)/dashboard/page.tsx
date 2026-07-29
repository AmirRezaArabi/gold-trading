"use client";

import Link from "next/link";
import { useUser } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { useWalletBalance } from "@/hooks/use-wallet";
import { useGoldPrice, useGoldWallet, useExchangeRate } from "@/hooks/use-gold";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import {
  Wallet,
  Coins,
  ShoppingCart,
  TrendingUp,
  ArrowRight,
  ShoppingBag,
  Search,
  CreditCard,
  Package,
  ArrowLeftRight,
} from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  confirmed: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  processing: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  shipped: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  cancelled: "bg-red-500/15 text-red-700 dark:text-red-400",
  returned: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
  refunded: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
};

export default function DashboardPage() {
  const { data: user } = useUser();
  const { data: ordersData, isLoading: ordersLoading } = useOrders({ limit: 5, sort: "createdAt", order: "desc" });
  const { data: walletResponse, isLoading: walletLoading } = useWalletBalance();
  const { data: goldPriceResponse, isLoading: goldPriceLoading } = useGoldPrice();
  const { data: goldWalletResponse, isLoading: goldWalletLoading } = useGoldWallet();
  const { data: exchangeRateResponse } = useExchangeRate();

  const wallet = walletResponse?.data;
  const goldPrice = goldPriceResponse?.data;
  const goldWallet = goldWalletResponse?.data;
  const exchangeRate = exchangeRateResponse?.data;

  const firstName = user?.firstName || "there";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          خوش آمدید، {firstName}
        </h1>
        <p className="text-muted-foreground">
          خلاصه حساب شما.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  موجودی کیف پول
                </p>
                {walletLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice(wallet?.balance ?? 0, wallet?.currency ?? "USD")}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  موجودی طلا
                </p>
                {goldWalletLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold text-gold-dark">
                    {formatGoldWeight(goldWallet?.balance_grams ?? 0)}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-gold/10 p-3">
                <Coins className="h-5 w-5 text-gold-dark" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  تعداد سفارشات
                </p>
                {ordersLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {ordersData?.meta.totalItems ?? 0}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  ارزش طلا
                </p>
                {goldWalletLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice((goldWallet?.balance_grams ?? 0) * (goldPrice?.price_per_gram ?? 0))}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">سفارشات اخیر</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/orders">
                مشاهده همه <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : ordersData?.data.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12">
                <Package className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  هنوز سفارشی ثبت نشده. خرید کنید تا سفارشات شما اینجا نمایش داده شود.
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/">مشاهده محصولات</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {ordersData?.data.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="block rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">
                        سفارش #{order.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("fa-IR", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {formatPrice(order.total)}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${statusColors[order.status] || ""}`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">قیمت طلا</CardTitle>
            </CardHeader>
            <CardContent>
              {goldPriceLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ) : goldPrice ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">قیمت خرید هر گرم</p>
                  <p className="text-3xl font-bold">
                    {formatPrice(goldPrice.price_per_gram, goldPrice.currency)}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">قیمت فروش</p>
                      <p className="font-medium">
                        {formatPrice(exchangeRate?.sell_price ?? goldPrice.price_per_gram, goldPrice.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">تاریخ بروزرسانی</p>
                      <p className="font-medium text-xs">
                        {new Date(goldPrice.updated_at).toLocaleDateString("fa-IR", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">عملیات سریع</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/gold/buy">
                  <Coins className="mr-2 h-4 w-4" />
                  خرید طلا گرمی
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/gold/sell">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  فروش طلا
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/exchange">
                  <ArrowLeftRight className="mr-2 h-4 w-4" />
                  تبدیل وجه نقد و طلا
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/dashboard/gold-wallet">
                  <Wallet className="mr-2 h-4 w-4" />
                  کیف پول طلا
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/">
                  <Search className="mr-2 h-4 w-4" />
                  مشاهده محصولات
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/dashboard/wallet">
                  <CreditCard className="mr-2 h-4 w-4" />
                  شارژ کیف پول
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
