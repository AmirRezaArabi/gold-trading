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
    label: "Created",
    color: "bg-emerald-100 text-emerald-800",
    icon: CheckCircle,
  },
  read: { label: "Viewed", color: "bg-blue-100 text-blue-800", icon: Eye },
  update: {
    label: "Updated",
    color: "bg-amber-100 text-amber-800",
    icon: Edit,
  },
  delete: {
    label: "Deleted",
    color: "bg-red-100 text-red-800",
    icon: Trash2,
  },
  auth: {
    label: "Auth",
    color: "bg-purple-100 text-purple-800",
    icon: LogIn,
  },
  system: {
    label: "System",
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
    action: "Updated gold price",
    actionType: "update",
    resource: "gold",
    resourceId: "price-1",
    details: "Changed buy price from $68.00 to $68.50 per gram",
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    timestamp: "2024-01-15T14:25:00Z",
    userId: "admin-2",
    userName: "Jane Admin",
    userRole: "admin",
    action: "Verified seller",
    actionType: "update",
    resource: "seller",
    resourceId: "seller-5",
    details: "Verified seller account for Bullion Direct",
    ipAddress: "192.168.1.101",
  },
  {
    id: "3",
    timestamp: "2024-01-15T14:20:00Z",
    userId: "user-123",
    userName: "John Customer",
    userRole: "customer",
    action: "Placed order",
    actionType: "create",
    resource: "order",
    resourceId: "ORD-2024-156",
    details: "Order placed for 3 items totaling $2,450.00",
    ipAddress: "10.0.0.50",
  },
  {
    id: "4",
    timestamp: "2024-01-15T14:15:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "Updated platform settings",
    actionType: "update",
    resource: "settings",
    details: "Changed tax rate from 14% to 15%",
    ipAddress: "192.168.1.100",
  },
  {
    id: "5",
    timestamp: "2024-01-15T14:10:00Z",
    userId: "seller-1",
    userName: "Gold Store Owner",
    userRole: "seller",
    action: "Added new product",
    actionType: "create",
    resource: "product",
    resourceId: "prod-456",
    details: "Added product: 24K Gold Bar 100g",
    ipAddress: "10.0.0.75",
  },
  {
    id: "6",
    timestamp: "2024-01-15T14:05:00Z",
    userId: "admin-2",
    userName: "Jane Admin",
    userRole: "admin",
    action: "Processed refund",
    actionType: "update",
    resource: "payment",
    resourceId: "pay-789",
    details: "Refunded $500.00 for order ORD-2024-142",
    ipAddress: "192.168.1.101",
  },
  {
    id: "7",
    timestamp: "2024-01-15T14:00:00Z",
    userId: "system",
    userName: "System",
    userRole: "system",
    action: "Gold price auto-update",
    actionType: "system",
    resource: "gold",
    details: "Auto-updated gold price via API feed",
    ipAddress: "127.0.0.1",
  },
  {
    id: "8",
    timestamp: "2024-01-15T13:55:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "Created coupon",
    actionType: "create",
    resource: "coupon",
    resourceId: "coupon-10",
    details: "Created coupon SPRING15: 15% off spring collection",
    ipAddress: "192.168.1.100",
  },
  {
    id: "9",
    timestamp: "2024-01-15T13:50:00Z",
    userId: "user-456",
    userName: "Sarah Buyer",
    userRole: "customer",
    action: "Logged in",
    actionType: "auth",
    resource: "auth",
    details: "Successful login via email/password",
    ipAddress: "10.0.0.120",
  },
  {
    id: "10",
    timestamp: "2024-01-15T13:45:00Z",
    userId: "admin-1",
    userName: "Admin User",
    userRole: "super_admin",
    action: "Deactivated user",
    actionType: "delete",
    resource: "user",
    resourceId: "user-789",
    details: "Deactivated user account for policy violation",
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
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-muted-foreground">
            Track all platform activities and changes.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => toast({ title: "Audit logs exported" })}
        >
          <Download className="mr-2 h-4 w-4" />
          Export Logs
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Events", value: meta.totalItems, icon: ScrollText },
          { label: "Today", value: 42, icon: CheckCircle },
          { label: "Auth Events", value: 18, icon: LogIn },
          { label: "System Events", value: 7, icon: Settings },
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
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>
                Chronological list of all platform events
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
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
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="create">Created</SelectItem>
                  <SelectItem value="update">Updated</SelectItem>
                  <SelectItem value="delete">Deleted</SelectItem>
                  <SelectItem value="auth">Auth</SelectItem>
                  <SelectItem value="system">System</SelectItem>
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
                  <SelectValue placeholder="Resource" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Resources</SelectItem>
                  <SelectItem value="user">Users</SelectItem>
                  <SelectItem value="order">Orders</SelectItem>
                  <SelectItem value="product">Products</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="payment">Payments</SelectItem>
                  <SelectItem value="seller">Sellers</SelectItem>
                  <SelectItem value="coupon">Coupons</SelectItem>
                  <SelectItem value="settings">Settings</SelectItem>
                  <SelectItem value="auth">Auth</SelectItem>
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
                  actionTypeConfig[log.actionType] ||
                  actionTypeConfig.system;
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
                            {new Date(log.timestamp).toLocaleString()}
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
                              Event ID
                            </p>
                            <p className="text-sm font-mono">{log.id}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              User ID
                            </p>
                            <p className="text-sm font-mono">{log.userId}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              User Role
                            </p>
                            <Badge variant="outline" className="capitalize text-xs">
                              {log.userRole}
                            </Badge>
                          </div>
                          {log.resourceId && (
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Resource ID
                              </p>
                              <p className="text-sm font-mono">
                                {log.resourceId}
                              </p>
                            </div>
                          )}
                          <div className="sm:col-span-2">
                            <p className="text-xs text-muted-foreground">
                              Details
                            </p>
                            <p className="text-sm">{log.details}</p>
                          </div>
                          {log.userAgent && (
                            <div className="sm:col-span-2">
                              <p className="text-xs text-muted-foreground">
                                User Agent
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
