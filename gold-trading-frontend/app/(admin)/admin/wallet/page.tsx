"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminWalletApi } from "@/lib/api";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Pagination } from "@/components/common/pagination";
import {
  Search,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Filter,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";
import type { WithdrawalRequest } from "@/types/wallet";

const depositStatusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار", color: "bg-amber-100 text-amber-800" },
  paid: { label: "پرداخت شده", color: "bg-emerald-100 text-emerald-800" },
  expired: { label: "منقضی شده", color: "bg-gray-100 text-gray-800" },
  cancelled: { label: "لغو شده", color: "bg-red-100 text-red-800" },
};

const withdrawalStatusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار", color: "bg-amber-100 text-amber-800" },
  approved: { label: "تایید شده", color: "bg-blue-100 text-blue-800" },
  rejected: { label: "رد شده", color: "bg-red-100 text-red-800" },
  completed: { label: "تکمیل شده", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "لغو شده", color: "bg-gray-100 text-gray-800" },
};

export default function AdminWalletPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [depositPage, setDepositPage] = useState(1);
  const [withdrawalPage, setWithdrawalPage] = useState(1);
  const [depositStatus, setDepositStatus] = useState("all");
  const [withdrawalStatus, setWithdrawalStatus] = useState("all");
  const [depositSearch, setDepositSearch] = useState("");
  const [withdrawalSearch, setWithdrawalSearch] = useState("");
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<WithdrawalRequest | null>(null);
  const [processOpen, setProcessOpen] = useState(false);
  const [processAction, setProcessAction] = useState<"approve" | "reject">("approve");
  const [rejectionReason, setRejectionReason] = useState("");

  const depositParams: Record<string, string | number | boolean | undefined> = { page: depositPage };
  if (depositStatus !== "all") depositParams.status = depositStatus;
  if (depositSearch) depositParams.search = depositSearch;

  const { data: depositsData, isLoading: depositsLoading } = useQuery({
    queryKey: ["admin", "wallet", "deposits", depositPage, depositStatus, depositSearch],
    queryFn: () => adminWalletApi.listDeposits(depositParams),
  });

  const withdrawalParams: Record<string, string | number | boolean | undefined> = { page: withdrawalPage };
  if (withdrawalStatus !== "all") withdrawalParams.status = withdrawalStatus;
  if (withdrawalSearch) withdrawalParams.search = withdrawalSearch;

  const { data: withdrawalsData, isLoading: withdrawalsLoading } = useQuery({
    queryKey: ["admin", "wallet", "withdrawals", withdrawalPage, withdrawalStatus, withdrawalSearch],
    queryFn: () => adminWalletApi.listWithdrawals(withdrawalParams),
  });

  const confirmDeposit = useMutation({
    mutationFn: (id: string) => adminWalletApi.confirmDeposit(id),
    onSuccess: () => {
      toast({ title: "واریز با موفقیت تایید شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet"] });
    },
    onError: () => toast({ title: "خطا در تایید واریز", variant: "destructive" }),
  });

  const cancelDeposit = useMutation({
    mutationFn: (id: string) => adminWalletApi.cancelDeposit(id),
    onSuccess: () => {
      toast({ title: "درخواست واریز لغو شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet"] });
    },
    onError: () => toast({ title: "خطا در لغو واریز", variant: "destructive" }),
  });

  const processWithdrawal = useMutation({
    mutationFn: async () => {
      if (!selectedWithdrawal) return;
      return adminWalletApi.processWithdrawal(selectedWithdrawal.id, {
        action: processAction,
        rejection_reason: processAction === "reject" ? rejectionReason : undefined,
      });
    },
    onSuccess: () => {
      toast({ title: "درخواست برداشت با موفقیت پردازش شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "wallet"] });
      setProcessOpen(false);
      setSelectedWithdrawal(null);
      setRejectionReason("");
    },
    onError: () => toast({ title: "خطا در پردازش برداشت", variant: "destructive" }),
  });

  const openProcessDialog = (withdrawal: WithdrawalRequest, action: "approve" | "reject") => {
    setSelectedWithdrawal(withdrawal);
    setProcessAction(action);
    setRejectionReason("");
    setProcessOpen(true);
  };

  const deposits = depositsData?.data || [];
  const withdrawals = withdrawalsData?.data || [];
  const depositMeta = depositsData?.meta;
  const withdrawalMeta = withdrawalsData?.meta;

  const pendingDeposits = deposits.filter((d) => d.status === "pending").length;
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت کیف پول</h1>
          <p className="text-muted-foreground">
            مدیریت درخواست‌های واریز و برداشت کاربران.
          </p>
        </div>
        <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ["admin", "wallet"] })}>
          <RefreshCw className="mr-2 h-4 w-4" />
          بروزرسانی
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">مجموع درخواست واریز</p>
                <p className="text-xl font-bold">{deposits.length}</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-2">
                <ArrowDownToLine className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">واریز در انتظار</p>
                <p className="text-xl font-bold text-amber-600">{pendingDeposits}</p>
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
                <p className="text-xs text-muted-foreground">مجموع درخواست برداشت</p>
                <p className="text-xl font-bold">{withdrawals.length}</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 p-2">
                <ArrowUpFromLine className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">برداشت در انتظار</p>
                <p className="text-xl font-bold text-amber-600">{pendingWithdrawals}</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="deposits" className="space-y-4">
        <TabsList>
          <TabsTrigger value="deposits">درخواست‌های واریز</TabsTrigger>
          <TabsTrigger value="withdrawals">درخواست‌های برداشت</TabsTrigger>
        </TabsList>

        <TabsContent value="deposits">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>درخواست‌های واریز</CardTitle>
                  <CardDescription>مدیریت و تایید درخواست‌های واریز کاربران.</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="جستجو..."
                      className="pl-9 sm:w-48"
                      value={depositSearch}
                      onChange={(e) => { setDepositSearch(e.target.value); setDepositPage(1); }}
                    />
                  </div>
                  <Select
                    value={depositStatus}
                    onValueChange={(v) => { setDepositStatus(v); setDepositPage(1); }}
                  >
                    <SelectTrigger className="w-full sm:w-36">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                      <SelectItem value="pending">در انتظار</SelectItem>
                      <SelectItem value="paid">پرداخت شده</SelectItem>
                      <SelectItem value="cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {depositsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : deposits.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  درخواست واریزی یافت نشد.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>کاربر</TableHead>
                        <TableHead>مبلغ</TableHead>
                        <TableHead>روش پرداخت</TableHead>
                        <TableHead>وضعیت</TableHead>
                        <TableHead>تاریخ</TableHead>
                        <TableHead className="text-right">عملیات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {deposits.map((deposit) => {
                        const statusCfg = depositStatusConfig[deposit.status] || depositStatusConfig.pending;
                        return (
                          <TableRow key={deposit.id}>
                            <TableCell className="text-sm font-medium">{deposit.userId?.slice(0, 12) || "—"}</TableCell>
                            <TableCell className="text-sm font-medium">{formatPrice(deposit.amount)}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {deposit.paymentMethod === "card" ? "کارت به کارت" :
                                 deposit.paymentMethod === "gateway" ? "درگاه پرداخت" :
                                 deposit.paymentMethod === "wallet" ? "کیف پول" : deposit.paymentMethod}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={`${statusCfg.color} border-none`}>{statusCfg.label}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(deposit.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {deposit.status === "pending" && (
                                    <>
                                      <DropdownMenuItem onClick={() => confirmDeposit.mutate(deposit.id)}>
                                        <CheckCircle className="mr-2 h-4 w-4 text-emerald-500" />
                                        تایید واریز
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => cancelDeposit.mutate(deposit.id)}>
                                        <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                        لغو درخواست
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
              {depositMeta && depositMeta.totalPages > 1 && (
                <div className="mt-4 flex justify-center">
                  <Pagination currentPage={depositMeta.currentPage} totalPages={depositMeta.totalPages} onPageChange={setDepositPage} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdrawals">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>درخواست‌های برداشت</CardTitle>
                  <CardDescription>مدیریت و پردازش درخواست‌های برداشت کاربران.</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="جستجو..."
                      className="pl-9 sm:w-48"
                      value={withdrawalSearch}
                      onChange={(e) => { setWithdrawalSearch(e.target.value); setWithdrawalPage(1); }}
                    />
                  </div>
                  <Select
                    value={withdrawalStatus}
                    onValueChange={(v) => { setWithdrawalStatus(v); setWithdrawalPage(1); }}
                  >
                    <SelectTrigger className="w-full sm:w-36">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="وضعیت" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                      <SelectItem value="pending">در انتظار</SelectItem>
                      <SelectItem value="approved">تایید شده</SelectItem>
                      <SelectItem value="rejected">رد شده</SelectItem>
                      <SelectItem value="completed">تکمیل شده</SelectItem>
                      <SelectItem value="cancelled">لغو شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {withdrawalsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : withdrawals.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  درخواست برداشتی یافت نشد.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>کاربر</TableHead>
                        <TableHead>مبلغ</TableHead>
                        <TableHead>شماره حساب</TableHead>
                        <TableHead>وضعیت</TableHead>
                        <TableHead>تاریخ</TableHead>
                        <TableHead className="text-right">عملیات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {withdrawals.map((withdrawal) => {
                        const statusCfg = withdrawalStatusConfig[withdrawal.status] || withdrawalStatusConfig.pending;
                        return (
                          <TableRow key={withdrawal.id}>
                            <TableCell className="text-sm font-medium">{withdrawal.userId?.slice(0, 12) || "—"}</TableCell>
                            <TableCell className="text-sm font-medium">{formatPrice(withdrawal.amount)}</TableCell>
                            <TableCell className="text-sm font-mono">{withdrawal.bankAccountId}</TableCell>
                            <TableCell>
                              <Badge className={`${statusCfg.color} border-none`}>{statusCfg.label}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(withdrawal.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {withdrawal.status === "pending" && (
                                    <>
                                      <DropdownMenuItem onClick={() => openProcessDialog(withdrawal, "approve")}>
                                        <CheckCircle className="mr-2 h-4 w-4 text-emerald-500" />
                                        تایید برداشت
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => openProcessDialog(withdrawal, "reject")}>
                                        <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                        رد درخواست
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
              {withdrawalMeta && withdrawalMeta.totalPages > 1 && (
                <div className="mt-4 flex justify-center">
                  <Pagination currentPage={withdrawalMeta.currentPage} totalPages={withdrawalMeta.totalPages} onPageChange={setWithdrawalPage} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Process Withdrawal Dialog */}
      <Dialog open={processOpen} onOpenChange={(open) => {
        if (!open) { setProcessOpen(false); setSelectedWithdrawal(null); }
      }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {processAction === "approve" ? "تایید برداشت" : "رد درخواست برداشت"}
            </DialogTitle>
            <DialogDescription>
              {processAction === "approve"
                ? "آیا از تایید این درخواست برداشت اطمینان دارید؟"
                : "در صورت رد، وجه به حساب کاربر برگشت داده می‌شود."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {selectedWithdrawal && (
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">مبلغ</span>
                  <span className="font-medium">{formatPrice(selectedWithdrawal.amount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">شماره حساب</span>
                  <span className="font-medium font-mono">{selectedWithdrawal.bankAccountId}</span>
                </div>
              </div>
            )}
            {processAction === "reject" && (
              <div className="space-y-2">
                <Label>دلیل رد</Label>
                <Textarea
                  placeholder="دلیل رد درخواست را وارد کنید..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setProcessOpen(false); setSelectedWithdrawal(null); }}>
              لغو
            </Button>
            <Button
              variant={processAction === "approve" ? "default" : "destructive"}
              onClick={() => processWithdrawal.mutate()}
              disabled={processWithdrawal.isPending || (processAction === "reject" && !rejectionReason.trim())}
            >
              {processWithdrawal.isPending ? "در حال پردازش..." : processAction === "approve" ? "تایید برداشت" : "رد درخواست"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}