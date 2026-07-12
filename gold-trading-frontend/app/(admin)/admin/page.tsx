"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useGoldPrice } from "@/hooks/use-gold";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Store,
  ShoppingCart,
  DollarSign,
  Coins,
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Ticket,
  BarChart3,
  Settings,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";
import type { Order } from "@/types/order";
import type { User } from "@/types/user";
import type { Store as StoreType } from "@/types/seller";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalOrders: number;
  totalRevenue: number;
  activeProducts: number;
  pendingOrders: number;
}

interface RevenueData {
  date: string;
  amount: number;
}

const mockRevenueData: RevenueData[] = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toISOString().split("T")[0],
  amount: Math.floor(Math.random() * 5000 + 2000),
}));

const mockOrderStatuses = [
  { status: "pending", count: 12, color: "bg-amber-500" },
  { status: "confirmed", count: 28, color: "bg-blue-500" },
  { status: "processing", count: 18, color: "bg-purple-500" },
  { status: "shipped", count: 35, color: "bg-indigo-500" },
  { status: "delivered", count: 89, color: "bg-emerald-500" },
  { status: "cancelled", count: 8, color: "bg-red-500" },
];

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  href,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
  href?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-2xl font-bold">{value}</p>
            )}
            {trend && trendValue && (
              <div
                className={`flex items-center gap-1 text-xs font-medium ${
                  trend === "up" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {trend === "up" ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {trendValue} from last month
              </div>
            )}
          </div>
          <div className="rounded-lg bg-primary/10 p-3">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
        {href && (
          <Link
            href={href}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View details
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function RevenueChart({ data }: { data: RevenueData[] }) {
  const maxAmount = useMemo(
    () => Math.max(...data.map((d) => d.amount)),
    [data]
  );
  const minAmount = useMemo(
    () => Math.min(...data.map((d) => d.amount)),
    [data]
  );
  const width = 800;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const points = useMemo(() => {
    return data.map((d, i) => {
      const x = padding.left + (i / (data.length - 1)) * chartWidth;
      const y =
        padding.top +
        chartHeight -
        ((d.amount - minAmount) / (maxAmount - minAmount || 1)) * chartHeight;
      return { x, y, ...d };
    });
  }, [data, maxAmount, minAmount, chartWidth, chartHeight]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const bottom = padding.top + chartHeight;
    return `${linePath} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`;
  }, [linePath, points, chartHeight]);

  const yTicks = useMemo(() => {
    const ticks = [];
    const step = (maxAmount - minAmount) / 4;
    for (let i = 0; i <= 4; i++) {
      ticks.push(minAmount + step * i);
    }
    return ticks;
  }, [maxAmount, minAmount]);

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b8860b" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#b8860b" stopOpacity={0} />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => {
          const y =
            padding.top +
            chartHeight -
            ((tick - minAmount) / (maxAmount - minAmount || 1)) * chartHeight;
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#e4e4e7"
                strokeDasharray="4"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[10px]"
              >
                ${(tick / 1000).toFixed(1)}k
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#areaGradient)" />
        <path
          d={linePath}
          fill="none"
          stroke="#b8860b"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points
          .filter((_, i) => i % 5 === 0 || i === points.length - 1)
          .map((p, i) => (
            <text
              key={i}
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {p.date.slice(5)}
            </text>
          ))}

        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3}
            fill="#b8860b"
            className="opacity-0 hover:opacity-100 transition-opacity"
          >
            <title>
              {p.date}: ${p.amount.toLocaleString()}
            </title>
          </circle>
        ))}
      </svg>
    </div>
  );
}

function OrderStatusChart({ data }: { data: typeof mockOrderStatuses }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="space-y-3">
      <div className="flex h-4 overflow-hidden rounded-full">
        {data.map((d) => (
          <div
            key={d.status}
            className={`${d.color} first:rounded-l-full last:rounded-r-full transition-all`}
            style={{ width: `${(d.count / total) * 100}%` }}
            title={`${d.status}: ${d.count}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {data.map((d) => (
          <div key={d.status} className="flex items-center gap-2 text-sm">
            <div className={`h-2.5 w-2.5 rounded-full ${d.color}`} />
            <span className="capitalize text-muted-foreground">
              {d.status}
            </span>
            <span className="ml-auto font-medium">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    confirmed: "bg-blue-100 text-blue-800 border-blue-200",
    processing: "bg-purple-100 text-purple-800 border-purple-200",
    shipped: "bg-indigo-100 text-indigo-800 border-indigo-200",
    delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <Badge
      variant="outline"
      className={`capitalize ${variants[status] || ""}`}
    >
      {status}
    </Badge>
  );
}

export default function AdminDashboardPage() {
  const { data: goldPriceResponse, isLoading: goldLoading } = useGoldPrice();
  const goldPrice = goldPriceResponse?.data;

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AdminStats>>(
        "/admin/stats"
      );
      return response.data;
    },
  });

  const { data: recentOrdersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["admin", "recent-orders"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Order[]>>(
        "/admin/orders/recent"
      );
      return response.data;
    },
  });

  const { data: recentSellersData } = useQuery({
    queryKey: ["admin", "recent-sellers"],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<StoreType[]>>(
        "/admin/sellers/recent"
      );
      return response.data;
    },
  });

  const stats = statsData || {
    totalUsers: 2847,
    totalSellers: 156,
    totalOrders: 1243,
    totalRevenue: 489250,
    activeProducts: 1892,
    pendingOrders: 42,
  };
  const recentOrders = recentOrdersData || [];
  const recentSellers = recentSellersData || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back. Here&apos;s what&apos;s happening with your platform.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <Button variant="outline" size="sm">
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
          trend="up"
          trendValue="+12.5%"
          href="/admin/users"
          loading={statsLoading}
        />
        <StatCard
          title="Total Sellers"
          value={stats.totalSellers.toLocaleString()}
          icon={Store}
          trend="up"
          trendValue="+8.2%"
          href="/admin/sellers"
          loading={statsLoading}
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          icon={ShoppingCart}
          trend="up"
          trendValue="+23.1%"
          href="/admin/orders"
          loading={statsLoading}
        />
        <StatCard
          title="Revenue"
          value={formatPrice(stats.totalRevenue)}
          icon={DollarSign}
          trend="up"
          trendValue="+18.7%"
          href="/admin/reports"
          loading={statsLoading}
        />
        <StatCard
          title="Gold Price"
          value={goldLoading ? "..." : formatPrice(goldPrice?.buyPrice || 0)}
          icon={Coins}
          trend={(goldPrice?.changePercent24h ?? 0) >= 0 ? "up" : "down"}
          trendValue={`${(goldPrice?.changePercent24h ?? 0) >= 0 ? "+" : ""}${
            goldPrice?.changePercent24h?.toFixed(2) || "0"
          }%`}
          href="/admin/gold"
          loading={goldLoading}
        />
        <StatCard
          title="Active Products"
          value={stats.activeProducts.toLocaleString()}
          icon={Package}
          trend="up"
          trendValue="+5.3%"
          href="/admin/products"
          loading={statsLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Revenue Overview</CardTitle>
                <CardDescription>
                  Last 30 days revenue trend
                </CardDescription>
              </div>
              <Badge variant="gold" className="text-sm">
                <TrendingUp className="mr-1 h-3 w-3" />
                +18.7%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <RevenueChart data={mockRevenueData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
            <CardDescription>Distribution of orders</CardDescription>
          </CardHeader>
          <CardContent>
            <OrderStatusChart data={mockOrderStatuses} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Latest orders across platform</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/orders">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-3">
                {recentOrders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-medium">
                        {formatPrice(order.total)}
                      </p>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  {
                    id: "1",
                    number: "ORD-2024-001",
                    date: "2024-01-15",
                    total: 2450,
                    status: "delivered",
                  },
                  {
                    id: "2",
                    number: "ORD-2024-002",
                    date: "2024-01-15",
                    total: 1890,
                    status: "shipped",
                  },
                  {
                    id: "3",
                    number: "ORD-2024-003",
                    date: "2024-01-14",
                    total: 3200,
                    status: "processing",
                  },
                  {
                    id: "4",
                    number: "ORD-2024-004",
                    date: "2024-01-14",
                    total: 750,
                    status: "pending",
                  },
                  {
                    id: "5",
                    number: "ORD-2024-005",
                    date: "2024-01-13",
                    total: 5600,
                    status: "confirmed",
                  },
                ].map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{order.number}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.date}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-medium">
                        {formatPrice(order.total)}
                      </p>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>New Seller Registrations</CardTitle>
                <CardDescription>
                  Pending verification requests
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/sellers">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(recentSellers.length > 0
                ? recentSellers.slice(0, 5)
                : [
                    {
                      id: "1",
                      name: "Gold Heaven",
                      slug: "gold-heaven",
                      joinedAt: "2024-01-15",
                      productCount: 0,
                      rating: 0,
                      isVerified: false,
                    },
                    {
                      id: "2",
                      name: "Precious Metals Co",
                      slug: "precious-metals",
                      joinedAt: "2024-01-14",
                      productCount: 0,
                      rating: 0,
                      isVerified: false,
                    },
                    {
                      id: "3",
                      name: "Royal Gold Store",
                      slug: "royal-gold",
                      joinedAt: "2024-01-13",
                      productCount: 0,
                      rating: 0,
                      isVerified: true,
                    },
                    {
                      id: "4",
                      name: "City Gold Dealers",
                      slug: "city-gold",
                      joinedAt: "2024-01-12",
                      productCount: 0,
                      rating: 0,
                      isVerified: false,
                    },
                    {
                      id: "5",
                      name: "Bullion Direct",
                      slug: "bullion-direct",
                      joinedAt: "2024-01-11",
                      productCount: 0,
                      rating: 0,
                      isVerified: true,
                    },
                  ]
              ).map((seller) => (
                <div
                  key={seller.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                      <Store className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{seller.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Joined{" "}
                        {new Date(seller.joinedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={seller.isVerified ? "success" : "warning"}
                    className="text-xs"
                  >
                    {seller.isVerified ? "Verified" : "Pending"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Platform Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  label: "API Response Time",
                  value: "45ms",
                  status: "good",
                  icon: CheckCircle2,
                },
                {
                  label: "Uptime",
                  value: "99.9%",
                  status: "good",
                  icon: CheckCircle2,
                },
                {
                  label: "Error Rate",
                  value: "0.12%",
                  status: "good",
                  icon: CheckCircle2,
                },
                {
                  label: "Pending Reviews",
                  value: "18",
                  status: "warning",
                  icon: AlertTriangle,
                },
                {
                  label: "Failed Payments",
                  value: "3",
                  status: "error",
                  icon: XCircle,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <item.icon
                      className={`h-4 w-4 ${
                        item.status === "good"
                          ? "text-emerald-500"
                          : item.status === "warning"
                          ? "text-amber-500"
                          : "text-red-500"
                      }`}
                    />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-4 w-4" />
              Gold Price Quick Access
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg bg-gold/10 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Current Buy Price
                    </p>
                    <p className="text-2xl font-bold text-gold-dark">
                      {formatPrice(goldPrice?.buyPrice || 68.5)}
                    </p>
                  </div>
                  <div
                    className={`flex items-center gap-1 text-sm font-medium ${
                      (goldPrice?.changePercent24h || 0) >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {(goldPrice?.changePercent24h || 0) >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {goldPrice?.changePercent24h?.toFixed(2) || "0.00"}%
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">24h High</p>
                  <p className="text-sm font-medium">
                    {formatPrice(goldPrice?.high24h || 69.2)}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">24h Low</p>
                  <p className="text-sm font-medium">
                    {formatPrice(goldPrice?.low24h || 67.8)}
                  </p>
                </div>
              </div>
              <Button asChild className="w-full">
                <Link href="/admin/gold">Manage Gold Prices</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                {
                  label: "Update Gold Price",
                  href: "/admin/gold",
                  icon: Coins,
                },
                {
                  label: "Process Orders",
                  href: "/admin/orders",
                  icon: ShoppingCart,
                },
                {
                  label: "Review Sellers",
                  href: "/admin/sellers",
                  icon: Store,
                },
                {
                  label: "Manage Coupons",
                  href: "/admin/coupons",
                  icon: Ticket,
                },
                {
                  label: "View Reports",
                  href: "/admin/reports",
                  icon: BarChart3,
                },
                {
                  label: "Platform Settings",
                  href: "/admin/settings",
                  icon: Settings,
                },
              ].map((action) => (
                <Button
                  key={action.href}
                  variant="ghost"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href={action.href}>
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.label}
                  </Link>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
