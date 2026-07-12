"use client";

import { useState } from "react";
import {
  useWalletBalance,
  useWalletTransactions,
  useDeposit,
  useWithdraw,
} from "@/hooks/use-wallet";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Wallet, ArrowDownToLine, ArrowUpFromLine, CreditCard, Landmark } from "lucide-react";

const transactionTypeStyles: Record<string, { badge: string; prefix: string }> = {
  deposit: { badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400", prefix: "+" },
  withdrawal: { badge: "bg-red-500/15 text-red-700 dark:text-red-400", prefix: "-" },
  purchase: { badge: "bg-blue-500/15 text-blue-700 dark:text-blue-400", prefix: "-" },
  refund: { badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400", prefix: "+" },
  earning: { badge: "bg-violet-500/15 text-violet-700 dark:text-violet-400", prefix: "+" },
};

export default function WalletPage() {
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: walletResponse, isLoading: walletLoading } = useWalletBalance();
  const { data: txResponse, isLoading: txLoading } = useWalletTransactions({ page, limit: 10 });

  const wallet = walletResponse?.data;
  const deposit = useDeposit();
  const withdraw = useWithdraw();
  const { toast } = useToast();

  const [depositAmount, setDepositAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState("credit_card");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "Please enter a valid amount", variant: "destructive" });
      return;
    }
    try {
      await deposit.mutateAsync({ amount, paymentMethod: depositMethod });
      toast({ title: "Deposit successful" });
      setDepositOpen(false);
      setDepositAmount("");
    } catch (err) {
      toast({
        title: "Deposit failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "Please enter a valid amount", variant: "destructive" });
      return;
    }
    if (!bankAccountId.trim()) {
      toast({ title: "Please enter a bank account ID", variant: "destructive" });
      return;
    }
    try {
      await withdraw.mutateAsync({ amount, bankAccountId: bankAccountId.trim() });
      toast({ title: "Withdrawal submitted" });
      setWithdrawOpen(false);
      setWithdrawAmount("");
      setBankAccountId("");
    } catch (err) {
      toast({
        title: "Withdrawal failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  const transactions = txResponse?.data ?? [];
  const meta = txResponse?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
        <p className="text-muted-foreground">
          Manage your wallet balance and transactions.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Available Balance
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
                  Pending: {formatPrice(wallet.pendingBalance, wallet.currency)}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setDepositOpen(true)}>
                <ArrowDownToLine className="mr-2 h-4 w-4" />
                Deposit
              </Button>
              <Button
                variant="outline"
                onClick={() => setWithdrawOpen(true)}
                disabled={(wallet?.balance ?? 0) <= 0}
              >
                <ArrowUpFromLine className="mr-2 h-4 w-4" />
                Withdraw
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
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
              title="No transactions yet"
              description="Your transaction history will appear here."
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
                          {new Date(tx.createdAt).toLocaleDateString("en-US", {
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
                          Bal: {formatPrice(tx.balance)}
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

      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deposit Funds</DialogTitle>
            <DialogDescription>
              Add funds to your wallet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deposit-amount">Amount</Label>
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
              <Label>Payment Method</Label>
              <Select value={depositMethod} onValueChange={setDepositMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDepositOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDeposit} disabled={deposit.isPending}>
              {deposit.isPending ? "Processing..." : "Deposit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Funds</DialogTitle>
            <DialogDescription>
              Withdraw funds from your wallet to your bank account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">Amount</Label>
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
                Available: {formatPrice(wallet?.balance ?? 0)}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank-account">Bank Account ID</Label>
              <Input
                id="bank-account"
                placeholder="Enter your bank account ID"
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleWithdraw} disabled={withdraw.isPending}>
              {withdraw.isPending ? "Processing..." : "Withdraw"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
