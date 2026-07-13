"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/common/pagination";
import {
  Search,
  Download,
  Filter,
  ChevronDown,
  ChevronRight,
  ScrollText,
  User,
  ShoppingCart,
  Settings,
  Shield,
  Coins,
  Package,
  CreditCard,
  Bell,
  FileText,
  LogIn,
  LogOut,
  Edit,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";

interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  actionType: "create" | "read" | "update" | "delete" | "auth" | "system";
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress: string;
  userAgent?: string;
}

interface AuditLogsResponse {
  data: AuditLog[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const actionTypeConfig: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  create: {
    label: "ایجاد شده",
    color: "bg-emerald-100 text-emerald-800",
    icon: CheckCircle,
  },
  read: { label: "مشاهده شده", color: "bg-blue-100 text-blue-800", icon: Eye },
  update: {
    label: "بروزرسانی شده",
    color: "bg-amber-100 text-amber-800",
    icon: Edit,
  },
  delete: {
    label: "حذف شده",
    color: "bg-red-100 text-red-800",
    icon: Trash2,
  },
  auth: {
    label: "احراز هویت",
    color: "bg-purple-100 text-purple-800",
    icon: LogIn,
  },
  system: {
    label: "سیستم",
    color: "bg-gray-100 text-gray-800",
    icon: Settings,
  },
};

const resourceIcons: Record<string, React.ElementType> = {
  user: User,
  order: ShoppingCart,
  product: Package,
  gold: Coins,
  payment: CreditCard,
  notification: Bell,
  coupon: FileText,
  settings: Settings,
  seller: Shield,
  auth: LogIn,
  system: AlertTriangle,
};

const mockLogs: AuditLog[] = [
  {
    id: "1",
    timestamp: "2024-01-15T14:30:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "قیمت طلا بروزرسانی شد",
    actionType: "update",
    resource: "gold",
    resourceId: "price-1",
    details: "قیمت خرید از $68.00 به $68.50 در هر گرم تغییر کرد",
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    timestamp: "2024-01-15T14:25:00Z",
    userId: "admin-2",
    userName: "Jane Admin",
    userRole: "admin",
    action: "فروشنده تایید شد",
    actionType: "update",
    resource: "seller",
    resourceId: "seller-5",
    details: "حساب فروشنده برای Bullion Direct تایید شد",
    ipAddress: "192.168.1.101",
  },
  {
    id: "3",
    timestamp: "2024-01-15T14:20:00Z",
    userId: "user-123",
    userName: "John Customer",
    userRole: "customer",
    action: "سفارش ثبت شد",
    actionType: "create",
    resource: "order",
    resourceId: "ORD-2024-156",
    details: "سفارش برای ۳ آیتم با مجموع $2,450.00 ثبت شد",
    ipAddress: "10.0.0.50",
  },
  {
    id: "4",
    timestamp: "2024-01-15T14:15:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "تنظیمات پلتفرم بروزرسانی شد",
    actionType: "update",
    resource: "settings",
    details: "نرخ مالیات از ۱۴٪ به ۱۵٪ تغییر کرد",
    ipAddress: "192.168.1.100",
  },
  {
    id: "5",
    timestamp: "2024-01-15T14:10:00Z",
    userId: "seller-1",
    userName: "Gold Store Owner",
    userRole: "seller",
    action: "محصول جدید اضافه شد",
    actionType: "create",
    resource: "product",
    resourceId: "prod-456",
    details: "محصول اضافه شد: سکه طلا ۲۴ عیار ۱۰۰ گرم",
    ipAddress: "10.0.0.75",
  },
  {
    id: "6",
    timestamp: "2024-01-15T14:05:00Z",
    userId: "admin-2",
    userName: "Jane Admin",
    userRole: "admin",
    action: "بازپرداخت پردازش شد",
    actionType: "update",
    resource: "payment",
    resourceId: "pay-789",
    details: "$500.00 برای سفارش ORD-2024-142 بازپرداخت شد",
    ipAddress: "192.168.1.101",
  },
  {
    id: "7",
    timestamp: "2024-01-15T14:00:00Z",
    userId: "system",
    userName: "System",
    userRole: "system",
    action: "بروزرسانی خودکار قیمت طلا",
    actionType: "system",
    resource: "gold",
    details: "قیمت طلا به‌صورت خودکار از طریق فید API بروزرسانی شد",
    ipAddress: "127.0.0.1",
  },
  {
    id: "8",
    timestamp: "2024-01-15T13:55:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "کوپن ایجاد شد",
    actionType: "create",
    resource: "coupon",
    resourceId: "coupon-10",
    details: "کوپن SPRING15 ایجاد شد: ۱۵٪ تخفیف مجموعه بهار",
    ipAddress: "192.168.1.100",
  },
  {
    id: "9",
    timestamp: "2024-01-15T13:50:00Z",
    userId: "user-456",
    userName: "Sarah Buyer",
    userRole: "customer",
    action: "ورود انجام شد",
    actionType: "auth",
    resource: "auth",
    details: "ورود موفق از طریق ایمیل/رمز عبور",
    ipAddress: "10.0.0.120",
  },
  {
    id: "10",
    timestamp: "2024-01-15T13:45:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "کاربر غیرفعال شد",
    actionType: "delete",
    resource: "user",
    resourceId: "user-789",
    details: "حساب کاربری به دلیل نقض سیاست غیرفعال شد",
    ipAddress: "192.168.1.100",
  },
];

export default function AdminLogsPage() {
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [resourceFilter, setResourceFilter] = useState<string>("all");
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  const { data: logsData, isLoading } = useQuery({
    queryKey: ["admin", "logs", page, search, actionFilter, resourceFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 15,
      };
      if (search) params.search = search;
      if (actionFilter !== "all") params.actionType = actionFilter;
      if (resourceFilter !== "all") params.resource = resourceFilter;
      const response = await apiClient.get<AuditLogsResponse>(
        "/admin/logs",
        params
      );
      return response;
    },
  });

  const logs = logsData?.data || mockLogs;
  const meta = logsData?.meta || {
    currentPage: 1,
    totalPages: 5,
    totalItems: 150,
    itemsPerPage: 15,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">گزارش‌های بازبینی</h1>
          <p className="text-muted-foreground">
            پیگیری تمام فعالیت‌ها و تغییرات پلتفرم.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => toast({ title: "گزارش‌ها خروجی گرفته شد" })}
        >
          <Download className="mr-2 h-4 w-4" />
          خروجی گزارش‌ها
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "تعداد رویدادها", value: meta.totalItems, icon: ScrollText },
          { label: "امروز", value: 42, icon: CheckCircle },
          { label: "رویدادهای احراز هویت", value: 18, icon: LogIn },
          { label: "رویدادهای سیستم", value: 7, icon: Settings },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-xl font-bold">{stat.value}</p>
                </div>
                <stat.icon className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>گزارش فعالیت‌ها</CardTitle>
              <CardDescription>
                لیست زمانی تمام رویدادهای پلتفرم
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجوی گزارش‌ها..."
                  className="pl-9 sm:w-64"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select
                value={actionFilter}
                onValueChange={(v) => {
                  setActionFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-32">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="عمل" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه عملیات</SelectItem>
                  <SelectItem value="create">ایجاد شده</SelectItem>
                  <SelectItem value="update">بروزرسانی شده</SelectItem>
                  <SelectItem value="delete">حذف شده</SelectItem>
                  <SelectItem value="auth">احراز هویت</SelectItem>
                  <SelectItem value="system">سیستم</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={resourceFilter}
                onValueChange={(v) => {
                  setResourceFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-36">
                  <SelectValue placeholder="منبع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه منابع</SelectItem>
                  <SelectItem value="user">کاربران</SelectItem>
                  <SelectItem value="order">سفارشات</SelectItem>
                  <SelectItem value="product">محصولات</SelectItem>
                  <SelectItem value="gold">طلا</SelectItem>
                  <SelectItem value="payment">پرداخت‌ها</SelectItem>
                  <SelectItem value="seller">فروشندگان</SelectItem>
                  <SelectItem value="coupon">کوپن‌ها</SelectItem>
                  <SelectItem value="settings">تنظیمات</SelectItem>
                  <SelectItem value="auth">احراز هویت</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => {
                const cfg =
                  actionTypeConfig[log.actionType] || actionTypeConfig.system;
                const ResourceIcon =
                  resourceIcons[log.resource] || ScrollText;
                const isExpanded = expandedLog === log.id;

                return (
                  <div
                    key={log.id}
                    className="rounded-lg border transition-colors hover:bg-muted/50"
                  >
                    <div
                      className="flex cursor-pointer items-center gap-3 p-3"
                      onClick={() =>
                        setExpandedLog(isExpanded ? null : log.id)
                      }
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>

                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ResourceIcon className="h-4 w-4 text-muted-foreground" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">
                            {log.action}
                          </p>
                          <Badge
                            className={`${cfg.color} border-none text-[10px]`}
                          >
                            {cfg.label}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {log.resource}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{log.userName}</span>
                          <span>·</span>
                          <span>
                            {new Date(log.timestamp).toLocaleString("fa-IR")}
                          </span>
                          <span>·</span>
                          <span>{log.ipAddress}</span>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t px-12 py-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-muted-foreground">
                              شناسه رویداد
                            </p>
                            <p className="text-sm font-mono">{log.id}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              شناسه کاربر
                            </p>
                            <p className="text-sm font-mono">{log.userId}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              نقش کاربر
                            </p>
                            <Badge variant="outline" className="capitalize text-xs">
                              {log.userRole}
                            </Badge>
                          </div>
                          {log.resourceId && (
                            <div>
                              <p className="text-xs text-muted-foreground">
                                شناسه منبع
                              </p>
                              <p className="text-sm font-mono">
                                {log.resourceId}
                              </p>
                            </div>
                          )}
                          <div className="sm:col-span-2">
                            <p className="text-xs text-muted-foreground">
                              جزئیات
                            </p>
                            <p className="text-sm">{log.details}</p>
                          </div>
                          {log.userAgent && (
                            <div className="sm:col-span-2">
                              <p className="text-xs text-muted-foreground">
                                مرورگر کاربر
                              </p>
                              <p className="text-xs font-mono break-all">
                                {log.userAgent}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination
                currentPage={meta.currentPage}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}