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
  CreditCard,
  Eye,
  RefreshCw,
  Download,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Undo2,
  DollarSign,
  TrendingUp,
  Banknote,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { Payment } from "@/types/order";

interface PaymentsResponse {
  data: Payment[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const paymentStatusConfig: Record<
  string,
  { label: string; variant: string; color: string }
> = {
  pending: {
    label: "در انتظار",
    variant: "warning",
    color: "bg-amber-100 text-amber-800",
  },
  paid: {
    label: "پرداخت شده",
    variant: "success",
    color: "bg-emerald-100 text-emerald-800",
  },
  failed: {
    label: "ناموفق",
    variant: "destructive",
    color: "bg-red-100 text-red-800",
  },
  refunded: {
    label: "بازپرداخت شده",
    variant: "secondary",
    color: "bg-gray-100 text-gray-800",
  },
  partially_refunded: {
    label: "بازپرداخت جزئی",
    variant: "warning",
    color: "bg-orange-100 text-orange-800",
  },
};

export default function AdminPaymentsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ["admin", "payments", page, search, statusFilter, methodFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 10,
      };
      if (search) params.search = search;
      if (statusFilter !== "all") params.status = statusFilter;
      if (methodFilter !== "all") params.method = methodFilter;
      const response = await apiClient.get<PaymentsResponse>(
        "/admin/payments",
        params
      );
      return response;
    },
  });

  const processRefund = useMutation({
    mutationFn: async (data: {
      paymentId: string;
      amount: number;
      reason: string;
    }) => {
      return apiClient.post<ApiResponse<Payment>>(
        `/admin/payments/${data.paymentId}/refund`,
        { amount: data.amount, reason: data.reason }
      );
    },
    onSuccess: () => {
      toast({ title: "بازپرداخت با موفقیت پردازش شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
      setRefundOpen(false);
      setSelectedPayment(null);
      setRefundAmount("");
      setRefundReason("");
    },
    onError: () => {
      toast({ title: "خطا در پردازش بازپرداخت", variant: "destructive" });
    },
  });

  const payments = paymentsData?.data || [];
  const meta = paymentsData?.meta || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  };

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRefunded = payments
    .filter((p) => p.status === "refunded" || p.status === "partially_refunded")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت پرداخت‌ها</h1>
          <p className="text-muted-foreground">
            پیگیری تراکنش‌ها، پردازش بازپرداخت‌ها و مدیریت تسویه‌ها.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          خروجی تراکنش‌ها
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">مجموع پرداخت شده</p>
                <p className="text-xl font-bold text-emerald-600">
                  {formatPrice(totalPaid)}
                </p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">مجموع بازپرداخت شده</p>
                <p className="text-xl font-bold text-red-600">
                  {formatPrice(totalRefunded)}
                </p>
              </div>
              <div className="rounded-lg bg-red-500/10 p-2">
                <Undo2 className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">در انتظار</p>
                <p className="text-xl font-bold text-amber-600">
                  {formatPrice(pendingAmount)}
                </p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
<p className="text-xs text-muted-foreground">
                    تعداد تراکنش‌ها
                  </p>
                <p className="text-xl font-bold">{meta.totalItems}</p>
              </div>
              <div className="rounded-lg bg-primary/10 p-2">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>تراکنش‌ها</CardTitle>
<CardDescription>
                  تمام تراکنش‌های پرداخت پلتفرم
                </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجوی تراکنش‌ها..."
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
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-36">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="وضعیت" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="paid">پرداخت شده</SelectItem>
                  <SelectItem value="pending">در انتظار</SelectItem>
                  <SelectItem value="failed">ناموفق</SelectItem>
                  <SelectItem value="refunded">بازپرداخت شده</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={methodFilter}
                onValueChange={(v) => {
                  setMethodFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="روش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه روش‌ها</SelectItem>
                  <SelectItem value="card">کارت</SelectItem>
                  <SelectItem value="bank_transfer">انتقال بانکی</SelectItem>
                  <SelectItem value="wallet">کیف پول</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              تراکنشی یافت نشد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>شناسه تراکنش</TableHead>
                    <TableHead>سفارش</TableHead>
                    <TableHead>روش</TableHead>
                    <TableHead>مبلغ</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead>تاریخ</TableHead>
                    <TableHead className="text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => {
                    const statusCfg =
                      paymentStatusConfig[payment.status] ||
                      paymentStatusConfig.pending;
                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <p className="text-sm font-mono">
                            {payment.transactionId || payment.id.slice(0, 12)}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm">
                          {payment.orderId.slice(0, 8)}...
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {payment.method.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatPrice(payment.amount)} {payment.currency}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${statusCfg.color} border-none`}>
                            {statusCfg.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(payment.createdAt).toLocaleDateString()}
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
                                onClick={() => setSelectedPayment(payment)}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                مشاهده جزئیات
                              </DropdownMenuItem>
                              {payment.status === "paid" && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedPayment(payment);
                                    setRefundAmount(String(payment.amount));
                                    setRefundReason("");
                                    setRefundOpen(true);
                                  }}
                                >
                                  <Undo2 className="mr-2 h-4 w-4" />
                                  پردازش بازپرداخت
                                </DropdownMenuItem>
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

      {/* Payment Detail Dialog */}
      <Dialog
        open={!!selectedPayment && !refundOpen}
        onOpenChange={(open) => {
          if (!open) setSelectedPayment(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>جزئیات تراکنش</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <p className="text-xs text-muted-foreground">مبلغ</p>
                <p className="text-2xl font-bold">
                  {formatPrice(selectedPayment.amount)}{" "}
                  {selectedPayment.currency}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">وضعیت</p>
                  <Badge
                    className={`${
                      paymentStatusConfig[selectedPayment.status]?.color || ""
                    } border-none`}
                  >
                    {paymentStatusConfig[selectedPayment.status]?.label}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">روش</p>
                  <p className="text-sm capitalize">
                    {selectedPayment.method.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">شناسه تراکنش</p>
                  <p className="text-xs font-mono break-all">
                    {selectedPayment.transactionId || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">شناسه سفارش</p>
                  <p className="text-xs font-mono">
                    {selectedPayment.orderId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاریخ ایجاد</p>
                  <p className="text-sm">
                    {new Date(selectedPayment.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {selectedPayment.status === "paid" && (
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    setRefundAmount(String(selectedPayment.amount));
                    setRefundReason("");
                    setRefundOpen(true);
                  }}
                >
                  <Undo2 className="mr-2 h-4 w-4" />
                  پردازش بازپرداخت
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog
        open={refundOpen}
        onOpenChange={(open) => {
          if (!open) {
            setRefundOpen(false);
            setSelectedPayment(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>پردازش بازپرداخت</DialogTitle>
            <DialogDescription>
              بازپرداخت مبلغ{" "}
              {selectedPayment
                ? formatPrice(selectedPayment.amount)
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-destructive/10 p-3 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-destructive">
                این بازپرداخت به روش پرداخت اصلی مشتری پردازش خواهد شد.
              </p>
            </div>
            <div className="space-y-2">
              <Label>مبلغ بازپرداخت</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max={selectedPayment?.amount || 0}
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>دلیل</Label>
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
                setSelectedPayment(null);
              }}
            >
              لغو
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedPayment && refundAmount && refundReason) {
                  processRefund.mutate({
                    paymentId: selectedPayment.id,
                    amount: Number(refundAmount),
                    reason: refundReason,
                  });
                }
              }}
              disabled={
                !refundAmount ||
                !refundReason ||
                Number(refundAmount) <= 0 ||
                processRefund.isPending
              }
            >
              {processRefund.isPending ? "در حال پردازش..." : "پردازش بازپرداخت"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
