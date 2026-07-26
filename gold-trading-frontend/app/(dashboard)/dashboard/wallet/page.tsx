"use client";

import { useState } from "react";
import {
  useWalletBalance,
  useWalletTransactions,
  useDepositRequest,
  useWithdrawalRequest,
  useListDeposits,
  useListWithdrawals,
} from "@/hooks/use-wallet";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { formatPrice } from "@/lib/utils";
import { Wallet, ArrowDownToLine, ArrowUpFromLine, CreditCard, XCircle } from "lucide-react";

const transactionTypeStyles: Record<string, { badge: string; prefix: string }> = {
  deposit: { badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400", prefix: "+" },
  withdrawal: { badge: "bg-red-500/15 text-red-700 dark:text-red-400", prefix: "-" },
  purchase: { badge: "bg-blue-500/15 text-blue-700 dark:text-blue-400", prefix: "-" },
  refund: { badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400", prefix: "+" },
  earning: { badge: "bg-violet-500/15 text-violet-700 dark:text-violet-400", prefix: "+" },
};

const depositStatusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار تایید", color: "bg-amber-100 text-amber-800" },
  paid: { label: "پرداخت شده", color: "bg-emerald-100 text-emerald-800" },
  expired: { label: "منقضی شده", color: "bg-gray-100 text-gray-800" },
  cancelled: { label: "لغو شده", color: "bg-red-100 text-red-800" },
};

const withdrawalStatusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "در انتظار تایید", color: "bg-amber-100 text-amber-800" },
  approved: { label: "تایید شده", color: "bg-blue-100 text-blue-800" },
  rejected: { label: "رد شده", color: "bg-red-100 text-red-800" },
  completed: { label: "تکمیل شده", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "لغو شده", color: "bg-gray-100 text-gray-800" },
};

export default function WalletPage() {
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: walletResponse, isLoading: walletLoading } = useWalletBalance();
  const { data: txResponse, isLoading: txLoading } = useWalletTransactions({ page, limit: 10 });

  const wallet = walletResponse?.data;
  const deposit = useDepositRequest();
  const withdraw = useWithdrawalRequest();
  const { toast } = useToast();

  const [depositAmount, setDepositAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState("credit_card");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "لطفاً مبلغ معتبر وارد کنید", variant: "destructive" });
      return;
    }
    try {
      await deposit.mutateAsync({ amount, paymentMethod: depositMethod });
      toast({ title: "واریز با موفقیت انجام شد" });
      setDepositOpen(false);
      setDepositAmount("");
    } catch (err) {
      toast({
        title: "خطا در واریز",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "لطفاً مبلغ معتبر وارد کنید", variant: "destructive" });
      return;
    }
    if (!bankAccountId.trim()) {
      toast({ title: "لطفاً شناسه حساب بانکی را وارد کنید", variant: "destructive" });
      return;
    }
    try {
      await withdraw.mutateAsync({ amount, bankAccountId: bankAccountId.trim() });
      toast({ title: "برداشت ثبت شد" });
      setWithdrawOpen(false);
      setWithdrawAmount("");
      setBankAccountId("");
    } catch (err) {
      toast({
        title: "خطا در برداشت",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const transactions = txResponse?.data ?? [];
  const meta = txResponse?.meta;

  const { data: depositsResponse, isLoading: depositsLoading } = useListDeposits();
  const { data: withdrawalsResponse, isLoading: withdrawalsLoading } = useListWithdrawals();

  const depositRequests = depositsResponse?.data ?? [];
  const withdrawalRequests = withdrawalsResponse?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">کیف پول</h1>
        <p className="text-muted-foreground">
          مدیریت موجودی و تراکنش‌های کیف پول.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                موجودی در دسترس
              </p>
              {walletLoading ? (
                <Skeleton className="mt-2 h-10 w-48" />
              ) : (
                <p className="mt-1 text-4xl font-bold">
                  {formatPrice(wallet?.balance ?? 0, wallet?.currency ?? "USD")}
                </p>
              )}
              {!walletLoading && wallet?.pendingBalance !== undefined && wallet.pendingBalance > 0 && (
                <p className="mt-1 text-sm text-muted-foreground">
                  در انتظار: {formatPrice(wallet.pendingBalance, wallet.currency)}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setDepositOpen(true)}>
                <ArrowDownToLine className="mr-2 h-4 w-4" />
                واریز
              </Button>
              <Button
                variant="outline"
                onClick={() => setWithdrawOpen(true)}
                disabled={(wallet?.balance ?? 0) <= 0}
              >
                <ArrowUpFromLine className="mr-2 h-4 w-4" />
                برداشت
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">تاریخچه تراکنش‌ها</TabsTrigger>
          <TabsTrigger value="requests">درخواست‌های من</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">تراکنش‌ها</CardTitle>
            </CardHeader>
            <CardContent>
              {txLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="h-5 w-20" />
                    </div>
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <EmptyState
                  icon={<Wallet className="h-12 w-12" />}
                  title="هنوز تراکنشی ثبت نشده"
                  description="تاریخچه تراکنش‌های شما اینجا نمایش داده می‌شود."
                />
              ) : (
                <>
                  <div className="space-y-1">
                    {transactions.map((tx) => {
                      const style = transactionTypeStyles[tx.type] || {
                        badge: "bg-muted text-muted-foreground",
                        prefix: "",
                      };
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-muted/50"
                        >
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full ${
                              tx.type === "deposit" || tx.type === "refund" || tx.type === "earning"
                                ? "bg-emerald-500/10"
                                : "bg-red-500/10"
                            }`}
                          >
                            {tx.type === "deposit" ? (
                              <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
                            ) : tx.type === "withdrawal" ? (
                              <ArrowUpFromLine className="h-4 w-4 text-red-600" />
                            ) : tx.type === "purchase" ? (
                              <CreditCard className="h-4 w-4 text-blue-600" />
                            ) : (
                              <Wallet className="h-4 w-4 text-violet-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate text-sm font-medium">
                              {tx.description}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(tx.createdAt).toLocaleDateString("fa-IR", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p
                              className={`text-sm font-semibold ${
                                tx.type === "deposit" || tx.type === "refund" || tx.type === "earning"
                                  ? "text-emerald-600"
                                  : "text-red-600"
                              }`}
                            >
                              {style.prefix}
                              {formatPrice(tx.amount)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              موجودی: {formatPrice(tx.balance)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {meta && meta.totalPages > 1 && (
                    <div className="mt-4">
                      <Pagination
                        currentPage={meta.currentPage}
                        totalPages={meta.totalPages}
                        onPageChange={setPage}
                      />
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">درخواست‌های واریز و برداشت</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">درخواست‌های واریز</h3>
                {depositsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : depositRequests.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">درخواست واریزی ثبت نشده.</p>
                ) : (
                  <div className="space-y-2">
                    {depositRequests.map((req) => {
                      const cfg = depositStatusConfig[req.status] || depositStatusConfig.pending;
                      return (
                        <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{formatPrice(req.amount)}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(req.createdAt).toLocaleDateString("fa-IR")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${cfg.color} border-none`}>{cfg.label}</Badge>
                            {req.status === "pending" && (
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500">
                                <XCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">درخواست‌های برداشت</h3>
                {withdrawalsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : withdrawalRequests.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">درخواست برداشتی ثبت نشده.</p>
                ) : (
                  <div className="space-y-2">
                    {withdrawalRequests.map((req) => {
                      const cfg = withdrawalStatusConfig[req.status] || withdrawalStatusConfig.pending;
                      return (
                        <div key={req.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <p className="text-sm font-medium">{formatPrice(req.amount)}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(req.createdAt).toLocaleDateString("fa-IR")}
                            </p>
                          </div>
                          <Badge className={`${cfg.color} border-none`}>{cfg.label}</Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>واریز وجه</DialogTitle>
            <DialogDescription>
              افزودن وجه به کیف پول.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deposit-amount">مبلغ</Label>
              <Input
                id="deposit-amount"
                type="number"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>روش پرداخت</Label>
              <Select value={depositMethod} onValueChange={setDepositMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit_card">کارت اعتباری</SelectItem>
                  <SelectItem value="bank_transfer">انتقال بانکی</SelectItem>
                  <SelectItem value="paypal">پی‌پال</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDepositOpen(false)}>
              لغو
            </Button>
            <Button onClick={handleDeposit} disabled={deposit.isPending}>
              {deposit.isPending ? "در حال واریز..." : "واریز"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>برداشت وجه</DialogTitle>
            <DialogDescription>
              برداشت وجه از کیف پول به حساب بانکی.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">مبلغ</Label>
              <Input
                id="withdraw-amount"
                type="number"
                placeholder="0.00"
                min="0"
                step="0.01"
                max={wallet?.balance ?? 0}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                در دسترس: {formatPrice(wallet?.balance ?? 0)}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-account">شناسه حساب بانکی</Label>
              <Input
                id="bank-account"
                placeholder="شناسه حساب بانکی خود را وارد کنید"
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawOpen(false)}>
              لغو
            </Button>
            <Button onClick={handleWithdraw} disabled={withdraw.isPending}>
              {withdraw.isPending ? "در حال برداشت..." : "برداشت"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
