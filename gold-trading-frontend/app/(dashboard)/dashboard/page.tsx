"use client";

import Link from "next/link";
import { useUser } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { useWalletBalance } from "@/hooks/use-wallet";
import { useGoldPrice, useGoldWallet } from "@/hooks/use-gold";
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
  TrendingDown,
  ArrowRight,
  ShoppingBag,
  Search,
  CreditCard,
  Package,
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

  const wallet = walletResponse?.data;
  const goldPrice = goldPriceResponse?.data;
  const goldWallet = goldWalletResponse?.data;

  const firstName = user?.firstName || "there";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {firstName}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your account.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Wallet Balance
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
                  Gold Balance
                </p>
                {goldWalletLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold text-gold-dark">
                    {formatGoldWeight(goldWallet?.balance ?? 0)}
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
                  Total Orders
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
                  Gold Value
                </p>
                {goldWalletLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice(goldWallet?.currentValue ?? 0)}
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
            <h2 className="text-lg font-semibold">Recent Orders</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/orders">
                View all <ArrowRight className="ml-1 h-4 w-4" />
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
                  No orders yet. Start shopping to see your orders here.
                </p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/">Browse Products</Link>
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
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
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
              <CardTitle className="text-base">Gold Price</CardTitle>
            </CardHeader>
            <CardContent>
              {goldPriceLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ) : goldPrice ? (
                <div>
                  <p className="text-3xl font-bold">
                    {formatPrice(goldPrice.buyPrice, goldPrice.currency)}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    {goldPrice.changePercent24h >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        goldPrice.changePercent24h >= 0
                          ? "text-emerald-500"
                          : "text-red-500"
                      }`}
                    >
                      {goldPrice.changePercent24h >= 0 ? "+" : ""}
                      {goldPrice.changePercent24h.toFixed(2)}%
                    </span>
                    <span className="text-xs text-muted-foreground">
                      (24h)
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">High</p>
                      <p className="font-medium">
                        {formatPrice(goldPrice.high24h, goldPrice.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Low</p>
                      <p className="font-medium">
                        {formatPrice(goldPrice.low24h, goldPrice.currency)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/dashboard/gold-wallet">
                  <Coins className="mr-2 h-4 w-4" />
                  Buy Gold
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/">
                  <Search className="mr-2 h-4 w-4" />
                  Browse Products
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/dashboard/wallet">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Top Up Wallet
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
