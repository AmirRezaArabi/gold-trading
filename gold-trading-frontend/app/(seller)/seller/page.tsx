"use client";

import Link from "next/link";
import {
  useSellerDashboardStats,
  useSellerRevenueChart,
  useSellerRecentOrders,
} from "@/hooks/use-seller-dashboard";
import { useGoldPrice } from "@/hooks/use-gold";
import { useSellerProfile } from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import {
  DollarSign,
  ShoppingCart,
  Package,
  Star,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Coins,
  Plus,
  Eye,
  BarChart3,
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

function MiniChart({ data }: { data: { date: string; revenue: number }[] }) {
  if (!data.length) return null;

  const maxRevenue = Math.max(...data.map((d) => d.revenue));
  const minRevenue = Math.min(...data.map((d) => d.revenue));
  const range = maxRevenue - minRevenue || 1;

  const width = 280;
  const height = 80;
  const padding = 4;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1 || 1)) * (width - 2 * padding);
    const y = height - padding - ((d.revenue - minRevenue) / range) * (height - 2 * padding);
    return `${x},${y}`;
  });

  const areaPoints = [
    `${padding},${height - padding}`,
    ...points,
    `${width - padding},${height - padding}`,
  ].join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-20">
      <defs>
        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon
        points={areaPoints}
        fill="url(#chartGradient)"
      />
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="hsl(var(--primary))"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SellerOverviewPage() {
  const { data: statsData, isLoading: statsLoading } = useSellerDashboardStats();
  const { data: revenueData, isLoading: revenueLoading } = useSellerRevenueChart("7d");
  const { data: recentOrdersData, isLoading: ordersLoading } = useSellerRecentOrders(5);
  const { data: goldPriceResponse, isLoading: goldPriceLoading } = useGoldPrice();
  const { data: profileData } = useSellerProfile();

  const stats = statsData?.data;
  const revenueDataPoints = revenueData?.data || [];
  const recentOrders = recentOrdersData?.data || [];
  const goldPrice = goldPriceResponse?.data;
  const storeName = profileData?.data?.storeName || "Your Store";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome to {storeName}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your store performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Revenue
                </p>
                {statsLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {formatPrice(stats?.totalRevenue ?? 0)}
                  </p>
                )}
                {!statsLoading && stats && (
                  <div className="flex items-center gap-1 mt-1">
                    {stats.revenueChange >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${stats.revenueChange >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                      {stats.revenueChange >= 0 ? "+" : ""}
                      {stats.revenueChange.toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <DollarSign className="h-5 w-5 text-primary" />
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
                {statsLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {stats?.totalOrders ?? 0}
                  </p>
                )}
                {!statsLoading && stats && (
                  <div className="flex items-center gap-1 mt-1">
                    {stats.ordersChange >= 0 ? (
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${stats.ordersChange >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                      {stats.ordersChange >= 0 ? "+" : ""}
                      {stats.ordersChange.toFixed(1)}%
                    </span>
                  </div>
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
                  Total Products
                </p>
                {statsLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {stats?.totalProducts ?? 0}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Average Rating
                </p>
                {statsLoading ? (
                  <Skeleton className="mt-2 h-8 w-28" />
                ) : (
                  <p className="mt-1 text-2xl font-bold">
                    {(stats?.averageRating ?? 0).toFixed(1)}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-amber-500/10 p-3">
                <Star className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Revenue (Last 7 Days)</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/seller/analytics">
                    Details <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {revenueLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <MiniChart data={revenueDataPoints} />
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Orders</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/orders">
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
          ) : recentOrders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12">
                <ShoppingCart className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  No orders yet. Add products to start receiving orders.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                      <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items.length} item{order.items.length !== 1 ? "s" : ""} &middot;{" "}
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
                      <Badge
                        variant="outline"
                        className={`text-xs ${statusColors[order.status] || ""}`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                </div>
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
                    <span className="text-xs text-muted-foreground">(24h)</span>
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
                  <div className="mt-3">
                    <p className="text-muted-foreground text-sm">Sell Price</p>
                    <p className="font-medium text-lg">
                      {formatPrice(goldPrice.sellPrice, goldPrice.currency)}/g
                    </p>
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
                <Link href="/seller/products/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/seller/orders">
                  <Eye className="mr-2 h-4 w-4" />
                  View Orders
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/seller/gold-inventory">
                  <Coins className="mr-2 h-4 w-4" />
                  Manage Inventory
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/seller/analytics">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Analytics
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
