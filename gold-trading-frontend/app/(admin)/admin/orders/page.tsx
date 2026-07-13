"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  MoreHorizontal,
  ShoppingCart,
  Eye,
  RefreshCw,
  Download,
  Filter,
  CheckCircle,
  Clock,
  Truck,
  Package,
  XCircle,
  AlertTriangle,
  Undo2,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { Order, OrderStatus } from "@/types/order";

interface OrdersResponse {
  data: Order[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const statusConfig: Record<
  OrderStatus,
  { label: string; color: string; icon: React.ElementType }
> = {
  pending: { label: "در انتظار", color: "bg-amber-100 text-amber-800", icon: Clock },
  confirmed: {
    label: "تایید شده",
    color: "bg-blue-100 text-blue-800",
    icon: CheckCircle,
  },
  processing: {
    label: "در حال پردازش",
    color: "bg-purple-100 text-purple-800",
    icon: Package,
  },
  shipped: {
    label: "ارسال شده",
    color: "bg-indigo-100 text-indigo-800",
    icon: Truck,
  },
  delivered: {
    label: "تحویل شده",
    color: "bg-emerald-100 text-emerald-800",
    icon: CheckCircle,
  },
  cancelled: {
    label: "لغو شده",
    color: "bg-red-100 text-red-800",
    icon: XCircle,
  },
  returned: {
    label: "برگشتی",
    color: "bg-orange-100 text-orange-800",
    icon: RefreshCw,
  },
  refunded: {
    label: "بازپرداخت شده",
    color: "bg-gray-100 text-gray-800",
    icon: Undo2,
  },
};

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusUpdateOpen, setStatusUpdateOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>("pending");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ["admin", "orders", page, search, statusFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 10,
      };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      const response = await apiClient.get<OrdersResponse>(
        "/admin/orders",
        params
      );
      return response;
    },
  });

  const updateOrderStatus = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: OrderStatus;
    }) => {
      return apiClient.put<ApiResponse<Order>>(
        `/admin/orders/${orderId}/status`,
        { status }
      );
    },
    onSuccess: () => {
      toast({ title: "وضعیت سفارش بروزرسانی شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      setStatusUpdateOpen(false);
      setSelectedOrder(null);
    },
    onError: () => {
      toast({ title: "خطا در بروزرسانی سفارش", variant: "destructive" });
    },
  });

  const processRefund = useMutation({
    mutationFn: async ({
      orderId,
      reason,
    }: {
      orderId: string;
      reason: string;
    }) => {
      return apiClient.post<ApiResponse<Order>>(
        `/admin/orders/${orderId}/refund`,
        { reason }
      );
    },
    onSuccess: () => {
      toast({ title: "بازپرداخت پردازش شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      setRefundOpen(false);
      setSelectedOrder(null);
      setRefundReason("");
    },
    onError: () => {
      toast({ title: "خطا در پردازش بازپرداخت", variant: "destructive" });
    },
  });

  const orders = ordersData?.data || [];
  const meta = ordersData?.meta || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  };

  const stats = {
    total: meta.totalItems,
    pending: orders.filter((o) => o.status === "pending").length,
    processing: orders.filter((o) => o.status === "processing").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت سفارشات</h1>
          <p className="text-muted-foreground">
            پیگیری و مدیریت تمام سفارشات پلتفرم.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          خروجی سفارشات
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "تعداد سفارشات", value: stats.total, icon: ShoppingCart },
          { label: "در انتظار", value: stats.pending, icon: Clock },
          { label: "در حال پردازش", value: stats.processing, icon: Package },
          { label: "ارسال شده", value: stats.shipped, icon: Truck },
          { label: "تحویل شده", value: stats.delivered, icon: CheckCircle },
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
              <CardTitle>سفارشات</CardTitle>
              <CardDescription>
                {meta.totalItems} سفارش
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجوی سفارشات..."
                  className="pl-9 sm:w-64"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  {(Object.keys(statusConfig) as OrderStatus[]).map(
                    (status) => (
                      <SelectItem key={status} value={status}>
                        {statusConfig[status].label}
                      </SelectItem>
                    )
                  )}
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
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              سفارشی یافت نشد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>سفارش</TableHead>
                    <TableHead>مشتری</TableHead>
                    <TableHead>اقلام</TableHead>
                    <TableHead>مجموع</TableHead>
                    <TableHead>پرداخت</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead>تاریخ</TableHead>
                    <TableHead className="text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => {
                    const cfg = statusConfig[order.status] || statusConfig.pending;
                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <p className="text-sm font-medium">
                            {order.orderNumber}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm">
                          {order.shippingAddress.firstName}{" "}
                          {order.shippingAddress.lastName}
                        </TableCell>
                        <TableCell className="text-sm">
                          {order.items.length} قلم
                          {order.items.length !== 1 ? "" : ""}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatPrice(order.total)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              order.paymentStatus === "paid"
                                ? "success"
                                : order.paymentStatus === "refunded"
                                ? "secondary"
                                : order.paymentStatus === "failed"
                                ? "destructive"
                                : "outline"
                            }
                            className="capitalize"
                          >
                            {order.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${cfg.color} border-none`}>
                            <cfg.icon className="mr-1 h-3 w-3" />
                            {cfg.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setSelectedOrder(order)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                مشاهده جزئیات
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedOrder(order);
                                  setNewStatus(order.status);
                                  setStatusUpdateOpen(true);
                                }}
                              >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                بروزرسانی وضعیت
                              </DropdownMenuItem>
                              {order.paymentStatus === "paid" &&
                                order.status !== "refunded" && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => {
                                        setSelectedOrder(order);
                                        setRefundReason("");
                                        setRefundOpen(true);
                                      }}
                                    >
                                      <Undo2 className="mr-2 h-4 w-4" />
                                      پردازش بازپرداخت
                                    </DropdownMenuItem>
                                  </>
                                )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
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

      {/* Order Detail Dialog */}
      <Dialog
        open={!!selectedOrder && !statusUpdateOpen && !refundOpen}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>جزئیات سفارش</DialogTitle>
            <DialogDescription>
              Order {selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">وضعیت</p>
                  <Badge
                    className={`${statusConfig[selectedOrder.status]?.color} border-none`}
                  >
                    {statusConfig[selectedOrder.status]?.label}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">پرداخت</p>
                  <Badge variant="outline" className="capitalize">
                    {selectedOrder.paymentStatus}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    روش پرداخت
                  </p>
                  <p className="text-sm capitalize">
                    {selectedOrder.paymentMethod.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاریخ</p>
                  <p className="text-sm">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    اقلام
                  </p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          تعداد: {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        {formatPrice(item.total)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/50 p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>جمع</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>ارسال</span>
                  <span>{formatPrice(selectedOrder.shippingCost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>مالیات</span>
                  <span>{formatPrice(selectedOrder.tax)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>تخفیف</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-1 text-sm font-semibold">
                  <span>مجموع</span>
                  <span>{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">
                    آدرس ارسال
                  </p>
                <p className="text-sm">
                  {selectedOrder.shippingAddress.firstName}{" "}
                  {selectedOrder.shippingAddress.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {selectedOrder.shippingAddress.street},{" "}
                  {selectedOrder.shippingAddress.city},{" "}
                  {selectedOrder.shippingAddress.state}{" "}
                  {selectedOrder.shippingAddress.zipCode}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setNewStatus(selectedOrder.status);
                    setStatusUpdateOpen(true);
                  }}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  بروزرسانی وضعیت
                </Button>
                {selectedOrder.paymentStatus === "paid" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setRefundReason("");
                      setRefundOpen(true);
                    }}
                  >
                    <Undo2 className="mr-2 h-4 w-4" />
                    بازپرداخت
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Status Update Dialog */}
      <Dialog
        open={statusUpdateOpen}
        onOpenChange={(open) => {
          if (!open) {
            setStatusUpdateOpen(false);
            setSelectedOrder(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>بروزرسانی وضعیت سفارش</DialogTitle>
            <DialogDescription>
              تغییر وضعیت سفارش {selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>وضعیت جدید</Label>
              <Select
                value={newStatus}
                onValueChange={(v) => setNewStatus(v as OrderStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(statusConfig) as OrderStatus[]).map(
                    (status) => (
                      <SelectItem key={status} value={status}>
                        {statusConfig[status].label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setStatusUpdateOpen(false);
                setSelectedOrder(null);
              }}
            >
              لغو
            </Button>
            <Button
              onClick={() => {
                if (selectedOrder) {
                  updateOrderStatus.mutate({
                    orderId: selectedOrder.id,
                    status: newStatus,
                  });
                }
              }}
              disabled={updateOrderStatus.isPending}
            >
              {updateOrderStatus.isPending ? "در حال بروزرسانی..." : "بروزرسانی وضعیت"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog
        open={refundOpen}
        onOpenChange={(open) => {
          if (!open) {
            setRefundOpen(false);
            setSelectedOrder(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>پردازش بازپرداخت</DialogTitle>
            <DialogDescription>
              بازپرداخت {formatPrice(selectedOrder?.total || 0)} برای سفارش{" "}
              {selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-destructive/10 p-3 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-destructive">
                این عمل بازپرداخت کامل به مشتری را پردازش می‌کند. این عمل قابل بازگشت نیست.
              </p>
            </div>
            <div className="space-y-2">
              <Label>دلیل بازپرداخت</Label>
              <Textarea
                placeholder="دلیل بازپرداخت را وارد کنید..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRefundOpen(false);
                setSelectedOrder(null);
              }}
            >
              لغو
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedOrder) {
                  processRefund.mutate({
                    orderId: selectedOrder.id,
                    reason: refundReason,
                  });
                }
              }}
              disabled={processRefund.isPending || !refundReason.trim()}
            >
              {processRefund.isPending
                ? "در حال پردازش..."
                : "پردازش بازپرداخت"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
