"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Coins,
  Package,
  Store,
  FileText,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";

const mockSalesData = {
  totalRevenue: 489250,
  totalOrders: 1243,
  averageOrderValue: 393.6,
  conversionRate: 3.8,
  revenueGrowth: 18.7,
  orderGrowth: 23.1,
  topCategories: [
    { name: "Gold Bars", revenue: 198500, orders: 312, percent: 40.6 },
    { name: "Gold Coins", revenue: 124200, orders: 289, percent: 25.4 },
    { name: "Gold Jewelry", revenue: 98750, orders: 421, percent: 20.2 },
    { name: "Gold Accessories", revenue: 42000, orders: 145, percent: 8.6 },
    { name: "Other", revenue: 25800, orders: 76, percent: 5.3 },
  ],
  topStores: [
    { name: "Bullion Direct", revenue: 89200, orders: 156, rating: 4.8 },
    { name: "Gold Heaven", revenue: 76500, orders: 134, rating: 4.6 },
    { name: "Royal Gold Store", revenue: 65800, orders: 112, rating: 4.7 },
    { name: "Precious Metals Co", revenue: 54200, orders: 98, rating: 4.5 },
    { name: "City Gold Dealers", revenue: 43100, orders: 87, rating: 4.4 },
  ],
  monthlyRevenue: [
    { month: "Jan", revenue: 32000, orders: 89 },
    { month: "Feb", revenue: 38500, orders: 102 },
    { month: "Mar", revenue: 42800, orders: 118 },
    { month: "Apr", revenue: 39200, orders: 105 },
    { month: "May", revenue: 45600, orders: 124 },
    { month: "Jun", revenue: 51200, orders: 138 },
    { month: "Jul", revenue: 48900, orders: 131 },
    { month: "Aug", revenue: 53400, orders: 145 },
    { month: "Sep", revenue: 47800, orders: 128 },
    { month: "Oct", revenue: 56200, orders: 152 },
    { month: "Nov", revenue: 62100, orders: 168 },
    { month: "Dec", revenue: 58900, orders: 159 },
  ],
  userGrowth: [
    { month: "Jan", users: 2100, newUsers: 180 },
    { month: "Feb", users: 2280, newUsers: 180 },
    { month: "Mar", users: 2410, newUsers: 130 },
    { month: "Apr", users: 2520, newUsers: 110 },
    { month: "May", users: 2650, newUsers: 130 },
    { month: "Jun", users: 2720, newUsers: 70 },
    { month: "Jul", users: 2847, newUsers: 127 },
  ],
  goldTrading: {
    totalBought: 1245.8,
    totalSold: 892.3,
    netVolume: 353.5,
    avgTradeSize: 2.4,
    tradingVolume: 85620,
  },
};

function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendValue,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold">{value}</p>
            {trend && trendValue && (
              <div
                className={`mt-1 flex items-center gap-1 text-xs font-medium ${
                  trend === "up" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {trendValue}
              </div>
            )}
          </div>
          <div className="rounded-lg bg-primary/10 p-2">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SimpleBarChart({
  data,
  labelKey,
  valueKey,
  height = 200,
  color = "#b8860b",
}: {
  data: Record<string, unknown>[];
  labelKey: string;
  valueKey: string;
  height?: number;
  color?: string;
}) {
  const maxVal = Math.max(...data.map((d) => Number(d[valueKey]) || 0));
  const barWidth = `${80 / data.length}%`;
  const gap = `${20 / data.length}%`;

  return (
    <div className="w-full" style={{ height }}>
      <div className="flex items-end justify-between h-full gap-1 px-2">
        {data.map((item, i) => {
          const val = Number(item[valueKey]) || 0;
          const barHeight = maxVal > 0 ? (val / maxVal) * 85 : 0;
          return (
            <div
              key={i}
              className="flex flex-col items-center flex-1 h-full justify-end"
            >
              <div className="text-[10px] text-muted-foreground mb-1">
                {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
              </div>
              <div
                className="w-full max-w-8 rounded-t-md transition-all"
                style={{
                  height: `${barHeight}%`,
                  backgroundColor: color,
                  minHeight: val > 0 ? 4 : 0,
                }}
                title={`${item[labelKey]}: ${val}`}
              />
              <div className="text-[10px] text-muted-foreground mt-1">
                {String(item[labelKey])}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminReportsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState("sales");
  const [dateFrom, setDateFrom] = useState("2024-01-01");
  const [dateTo, setDateTo] = useState("2024-12-31");
  const [storeFilter, setStoreFilter] = useState("all");

  const handleExport = (type: string) => {
    toast({ title: `${type} report exported successfully` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground">
            Analyze platform performance and export reports.
          </p>
        </div>
        <Button variant="outline" onClick={() => handleExport("Report")}>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <Label className="text-xs">From</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full sm:w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">To</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full sm:w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Store</Label>
              <Select value={storeFilter} onValueChange={setStoreFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="All Stores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stores</SelectItem>
                  <SelectItem value="bullion-direct">
                    Bullion Direct
                  </SelectItem>
                  <SelectItem value="gold-heaven">Gold Heaven</SelectItem>
                  <SelectItem value="royal-gold">Royal Gold Store</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm">
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="sales" className="gap-1">
            <ShoppingCart className="h-3 w-3" />
            Sales
          </TabsTrigger>
          <TabsTrigger value="revenue" className="gap-1">
            <DollarSign className="h-3 w-3" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-1">
            <Users className="h-3 w-3" />
            Users
          </TabsTrigger>
          <TabsTrigger value="gold" className="gap-1">
            <Coins className="h-3 w-3" />
            Gold Trading
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Revenue"
              value={formatPrice(mockSalesData.totalRevenue)}
              icon={DollarSign}
              trend="up"
              trendValue="+18.7%"
            />
            <MetricCard
              label="Total Orders"
              value={mockSalesData.totalOrders.toLocaleString()}
              icon={ShoppingCart}
              trend="up"
              trendValue="+23.1%"
            />
            <MetricCard
              label="Avg. Order Value"
              value={formatPrice(mockSalesData.averageOrderValue)}
              icon={BarChart3}
              trend="up"
              trendValue="+3.5%"
            />
            <MetricCard
              label="Conversion Rate"
              value={`${mockSalesData.conversionRate}%`}
              icon={TrendingUp}
              trend="up"
              trendValue="+0.8%"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleBarChart
                  data={mockSalesData.monthlyRevenue}
                  labelKey="month"
                  valueKey="revenue"
                  height={220}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSalesData.topCategories.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{cat.name}</span>
                        <span className="font-medium">
                          {formatPrice(cat.revenue)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${cat.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Top Performing Stores</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Sales by Store")}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="pb-2 text-left font-medium text-muted-foreground">
                        Rank
                      </th>
                      <th className="pb-2 text-left font-medium text-muted-foreground">
                        Store
                      </th>
                      <th className="pb-2 text-right font-medium text-muted-foreground">
                        Revenue
                      </th>
                      <th className="pb-2 text-right font-medium text-muted-foreground">
                        Orders
                      </th>
                      <th className="pb-2 text-right font-medium text-muted-foreground">
                        Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockSalesData.topStores.map((store, i) => (
                      <tr key={store.name} className="border-b last:border-0">
                        <td className="py-3">
                          <Badge variant="secondary" className="w-6 justify-center">
                            {i + 1}
                          </Badge>
                        </td>
                        <td className="py-3 font-medium">{store.name}</td>
                        <td className="py-3 text-right">
                          {formatPrice(store.revenue)}
                        </td>
                        <td className="py-3 text-right">{store.orders}</td>
                        <td className="py-3 text-right">
                          <span className="text-amber-500">★</span> {store.rating}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard
              label="Total Revenue"
              value={formatPrice(mockSalesData.totalRevenue)}
              icon={DollarSign}
              trend="up"
              trendValue="+18.7%"
            />
            <MetricCard
              label="Platform Commission"
              value={formatPrice(mockSalesData.totalRevenue * 0.1)}
              icon={BarChart3}
              trend="up"
              trendValue="+18.7%"
            />
            <MetricCard
              label="Seller Payouts"
              value={formatPrice(mockSalesData.totalRevenue * 0.9)}
              icon={Store}
              trend="up"
              trendValue="+18.7%"
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Revenue Trend</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Revenue")}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <SimpleBarChart
                data={mockSalesData.monthlyRevenue}
                labelKey="month"
                valueKey="revenue"
                height={280}
                color="#d4af37"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard
              label="Total Users"
              value="2,847"
              icon={Users}
              trend="up"
              trendValue="+12.5%"
            />
            <MetricCard
              label="New Users (30d)"
              value="312"
              icon={Users}
              trend="up"
              trendValue="+8.3%"
            />
            <MetricCard
              label="Active Users"
              value="1,892"
              icon={Users}
              trend="up"
              trendValue="+5.2%"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>User Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <SimpleBarChart
                data={mockSalesData.userGrowth}
                labelKey="month"
                valueKey="users"
                height={280}
                color="#22c55e"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gold" className="mt-4 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <MetricCard
              label="Total Bought"
              value={`${mockSalesData.goldTrading.totalBought}g`}
              icon={TrendingUp}
            />
            <MetricCard
              label="Total Sold"
              value={`${mockSalesData.goldTrading.totalSold}g`}
              icon={TrendingDown}
            />
            <MetricCard
              label="Net Volume"
              value={`${mockSalesData.goldTrading.netVolume}g`}
              icon={Coins}
            />
            <MetricCard
              label="Avg Trade Size"
              value={`${mockSalesData.goldTrading.avgTradeSize}g`}
              icon={BarChart3}
            />
            <MetricCard
              label="Trading Volume"
              value={formatPrice(mockSalesData.goldTrading.tradingVolume)}
              icon={DollarSign}
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Gold Trading Report</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Gold Trading")}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h3 className="font-semibold">Summary</h3>
                  <div className="space-y-3">
                    {[
                      { label: "Total Gold Bought", value: `${mockSalesData.goldTrading.totalBought}g` },
                      { label: "Total Gold Sold", value: `${mockSalesData.goldTrading.totalSold}g` },
                      { label: "Net Volume", value: `${mockSalesData.goldTrading.netVolume}g` },
                      { label: "Average Trade Size", value: `${mockSalesData.goldTrading.avgTradeSize}g` },
                      { label: "Total Trading Value", value: formatPrice(mockSalesData.goldTrading.tradingVolume) },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <span className="text-sm text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Gold Flow</h3>
                  <div className="flex items-center justify-center h-48 rounded-lg border border-dashed">
                    <div className="text-center">
                      <Coins className="mx-auto h-12 w-12 text-gold/30" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Gold flow visualization
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {mockSalesData.goldTrading.totalBought}g in →{" "}
                        {mockSalesData.goldTrading.totalSold}g out
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
