"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import { useSettlements, useRequestSettlement } from "@/hooks/use-seller-dashboard";
import { useWalletBalance } from "@/hooks/use-wallet";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, DollarSign, Clock, CheckCircle, AlertCircle } from "lucide-react";

const settlementSchema = z.object({
  amount: z.number().min(10, "Minimum settlement is $10"),
  bankAccountId: z.string().min(1, "Bank account is required"),
});

type SettlementFormValues = output<typeof settlementSchema>;

const statusConfig: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  pending: { icon: <Clock className="h-4 w-4" />, color: "bg-amber-500/15 text-amber-700", label: "Pending" },
  processing: { icon: <AlertCircle className="h-4 w-4" />, color: "bg-blue-500/15 text-blue-700", label: "Processing" },
  completed: { icon: <CheckCircle className="h-4 w-4" />, color: "bg-emerald-500/15 text-emerald-700", label: "Completed" },
  failed: { icon: <AlertCircle className="h-4 w-4" />, color: "bg-red-500/15 text-red-700", label: "Failed" },
};

export default function SellerSettlementsPage() {
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: walletData, isLoading: walletLoading } = useWalletBalance();
  const { data, isLoading } = useSettlements({ page, limit: 10, sort: "createdAt", order: "desc" });
  const requestSettlement = useRequestSettlement();
  const { toast } = useToast();

  const wallet = walletData?.data;
  const settlements = data?.data || [];
  const meta = data?.meta;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettlementFormValues>({
    resolver: zodResolver(settlementSchema),
    defaultValues: { amount: 0, bankAccountId: "" },
  });

  const onSubmit = async (formData: SettlementFormValues) => {
    try {
      await requestSettlement.mutateAsync(formData);
      toast({ title: "Settlement request submitted" });
      setDialogOpen(false);
      reset();
    } catch {
      toast({ title: "Failed to request settlement", variant: "destructive" });
    }
  };

  const pendingAmount = settlements
    .filter((s) => s.status === "pending" || s.status === "processing")
    .reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Settlements" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settlements</h1>
          <p className="text-muted-foreground">Request payouts and view settlement history.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <CreditCard className="mr-2 h-4 w-4" />
              Request Settlement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Settlement</DialogTitle>
              <DialogDescription>
                Withdraw your earnings to your bank account. Minimum $10.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Amount ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min={10}
                  placeholder="Enter amount"
                  {...register("amount", { valueAsNumber: true })}
                  error={errors.amount?.message}
                />
                <p className="text-xs text-muted-foreground">
                  Available balance: {formatPrice(wallet?.balance ?? 0)}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Bank Account ID</Label>
                <Input
                  placeholder="Enter bank account ID"
                  {...register("bankAccountId")}
                  error={errors.bankAccountId?.message}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={requestSettlement.isPending}>
                  {requestSettlement.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available Balance</p>
                {walletLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold">{formatPrice(wallet?.balance ?? 0)}</p>}
              </div>
              <div className="rounded-lg bg-primary/10 p-3"><DollarSign className="h-5 w-5 text-primary" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Settlements</p>
                <p className="mt-1 text-2xl font-bold text-amber-600">{formatPrice(pendingAmount)}</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-3"><Clock className="h-5 w-5 text-amber-500" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Settled</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">
                  {formatPrice(settlements.filter((s) => s.status === "completed").reduce((sum, s) => sum + s.amount, 0))}
                </p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-3"><CheckCircle className="h-5 w-5 text-emerald-500" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : settlements.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-12 w-12" />}
          title="No settlements yet"
          description="Settlement history will appear here once you request your first payout."
        />
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="p-3 text-left font-medium">ID</th>
                      <th className="p-3 text-left font-medium">Amount</th>
                      <th className="p-3 text-left font-medium">Status</th>
                      <th className="hidden p-3 text-left font-medium sm:table-cell">Bank Account</th>
                      <th className="hidden p-3 text-left font-medium md:table-cell">Requested</th>
                      <th className="hidden p-3 text-left font-medium md:table-cell">Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settlements.map((s) => {
                      const status = statusConfig[s.status] || statusConfig.pending;
                      return (
                        <tr key={s.id} className="border-b last:border-b-0 hover:bg-muted/30">
                          <td className="p-3 font-mono text-xs">{s.id.slice(0, 8)}...</td>
                          <td className="p-3 font-semibold">{formatPrice(s.amount)}</td>
                          <td className="p-3">
                            <Badge variant="outline" className={cn("text-xs", status.color)}>
                              <span className="mr-1 flex items-center">{status.icon}</span>
                              {status.label}
                            </Badge>
                          </td>
                          <td className="hidden p-3 text-muted-foreground sm:table-cell">{s.bankAccount}</td>
                          <td className="hidden p-3 text-muted-foreground md:table-cell">
                            {new Date(s.createdAt).toLocaleDateString()}
                          </td>
                          <td className="hidden p-3 text-muted-foreground md:table-cell">
                            {s.completedAt ? new Date(s.completedAt).toLocaleDateString() : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          {meta && meta.totalPages > 1 && (
            <Pagination currentPage={meta.currentPage} totalPages={meta.totalPages} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
}
