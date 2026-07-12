"use client";

import { useState } from "react";
import { useSellerAnalytics } from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, cn } from "@/lib/utils";
import { BarChart3, TrendingUp, TrendingDown, ShoppingCart, Users, Coins, ArrowUpRight } from "lucide-react";

const periods = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "1y", label: "Last year" },
];

function BarChartSimple({ data, valueKey, labelKey, color }: { data: Record<string, string | number>[]; valueKey: string; labelKey: string; color?: string }) {
  if (!data.length) return <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">No data</div>;
  const maxVal = Math.max(...data.map((d) => Number(d[valueKey]) || 0));
  return (
    <div className="flex h-48 items-end gap-1">
      {data.map((d, i) => {
        const val = Number(d[valueKey]) || 0;
        const height = maxVal > 0 ? (val / maxVal) * 100 : 0;
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] text-muted-foreground">{val > 0 ? val.toFixed(0) : ""}</span>
            <div
              className={cn("w-full rounded-t", color || "bg-primary")}
              style={{ height: `${Math.max(height, 2)}%` }}
            />
            <span className="text-[10px] text-muted-foreground truncate max-w-full">
              {String(d[labelKey]).slice(-5)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SellerAnalyticsPage() {
  const [period, setPeriod] = useState("7d");
  const { data, isLoading } = useSellerAnalytics(period);
  const analytics = data?.data;

  const totalRevenue = analytics?.revenueByDay?.reduce((s, d) => s + d.revenue, 0) ?? 0;
  const totalOrders = analytics?.orderCountByDay?.reduce((s, d) => s + d.count, 0) ?? 0;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Analytics" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Track your store performance and sales.</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {periods.map((p) => (
              <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold">{formatPrice(totalRevenue)}</p>}
              </div>
              <div className="rounded-lg bg-primary/10 p-3"><BarChart3 className="h-5 w-5 text-primary" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold">{totalOrders}</p>}
              </div>
              <div className="rounded-lg bg-primary/10 p-3"><ShoppingCart className="h-5 w-5 text-primary" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gold Sold</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold">{(analytics?.goldSalesByGram ?? 0).toFixed(2)}g</p>}
              </div>
              <div className="rounded-lg bg-gold/10 p-3"><Coins className="h-5 w-5 text-gold-dark" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold">{(analytics?.conversionRate ?? 0).toFixed(1)}%</p>}
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-3"><ArrowUpRight className="h-5 w-5 text-emerald-500" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-48 w-full" /> : (
              <BarChartSimple data={analytics?.revenueByDay?.map((d) => ({ label: d.date, value: d.revenue })) || []} valueKey="value" labelKey="label" color="bg-primary" />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-48 w-full" /> : (
              <BarChartSimple data={analytics?.orderCountByDay?.map((d) => ({ label: d.date, count: d.count })) || []} valueKey="count" labelKey="label" color="bg-blue-500" />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Products</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : !analytics?.topProducts?.length ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No data available yet.</p>
          ) : (
            <div className="rounded-xl border overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left font-medium">Product</th>
                    <th className="p-3 text-left font-medium">Quantity Sold</th>
                    <th className="p-3 text-left font-medium">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topProducts.map((p) => (
                    <tr key={p.productId} className="border-b last:border-b-0">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 shrink-0 overflow-hidden rounded bg-muted">
                            {p.image ? <img src={p.image} alt="" className="h-full w-full object-cover" /> : null}
                          </div>
                          <span className="font-medium truncate max-w-[200px]">{p.name}</span>
                        </div>
                      </td>
                      <td className="p-3">{p.quantity}</td>
                      <td className="p-3 font-semibold">{formatPrice(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
