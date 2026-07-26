"use client";

import { useState } from "react";
import {
  useGoldPrice,
  useGoldWallet,
  useGoldWalletHistory,
  useBuyWithCash,
  useSellForCash,
} from "@/hooks/use-gold";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  ArrowUpFromLine,
  ArrowDownToLine,
} from "lucide-react";

const txTypeStyles: Record<string, { label: string; badge: string }> = {
  buy: { label: "خرید", badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
  sell: { label: "فروش", badge: "bg-red-500/15 text-red-700 dark:text-red-400" },
  deposit: { label: "واریز", badge: "bg-blue-500/15 text-blue-700 dark:text-blue-400" },
  withdrawal: { label: "برداشت", badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
};

export default function GoldWalletPage() {
  const [buyOpen, setBuyOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: goldPriceResponse, isLoading: priceLoading } = useGoldPrice();
  const { data: goldWalletResponse, isLoading: walletLoading } = useGoldWallet();
  const { data: historyResponse, isLoading: historyLoading } = useGoldWalletHistory(page);

  const goldPrice = goldPriceResponse?.data;
  const goldWallet = goldWalletResponse?.data;
  const buyGold = useBuyWithCash();
  const sellGold = useSellForCash();
  const { toast } = useToast();

  const [buyGrams, setBuyGrams] = useState("");
  const [sellGrams, setSellGrams] = useState("");

  const buyTotal = parseFloat(buyGrams || "0") * (goldPrice?.buyPrice ?? 0);
  const sellTotal = parseFloat(sellGrams || "0") * (goldPrice?.sellPrice ?? 0);
  const sellFee = sellTotal * 0.03;
  const sellNet = sellTotal - sellFee;

  const handleBuy = async () => {
    const grams = parseFloat(buyGrams);
    if (isNaN(grams) || grams <= 0) {
      toast({ title: "لطفاً وزن معتبر وارد کنید", variant: "destructive" });
      return;
    }
    try {
      await buyGold.mutateAsync({ grams });
      toast({ title: "طلای شما با موفقیت خریداری شد" });
      setBuyOpen(false);
      setBuyGrams("");
    } catch (err) {
      toast({
        title: "خطا در خرید",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleSell = async () => {
    const grams = parseFloat(sellGrams);
    if (isNaN(grams) || grams <= 0) {
      toast({ title: "لطفاً وزن معتبر وارد کنید", variant: "destructive" });
      return;
    }
    if (grams > (goldWallet?.balance ?? 0)) {
      toast({ title: "موجودی طلا کافی نیست", variant: "destructive" });
      return;
    }
    try {
      await sellGold.mutateAsync({ grams });
      toast({ title: "طلای شما با موفقیت فروخته شد" });
      setSellOpen(false);
      setSellGrams("");
    } catch (err) {
      toast({
        title: "خطا در فروش",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const transactions = historyResponse?.data ?? [];
  const meta = historyResponse?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">کیف پول طلا</h1>
        <p className="text-muted-foreground">
          مدیریت طلای خریداری شده و تراکنش‌ها.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  موجودی طلا
                </p>
                {walletLoading ? (
                  <Skeleton className="mt-2 h-10 w-36" />
                ) : (
                  <p className="mt-1 text-3xl font-bold text-gold-dark">
                    {formatGoldWeight(goldWallet?.balance ?? 0)}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-gold/10 p-3">
                <Coins className="h-6 w-6 text-gold-dark" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                قیمت خرید فعلی
              </p>
              {priceLoading ? (
                <Skeleton className="mt-2 h-8 w-32" />
              ) : (
                <p className="mt-1 text-2xl font-bold">
                  {formatPrice(goldPrice?.buyPrice ?? 0, goldPrice?.currency ?? "USD")}/g
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                مجموع ارزش
              </p>
              {walletLoading || priceLoading ? (
                <Skeleton className="mt-2 h-8 w-32" />
              ) : (
                <p className="mt-1 text-2xl font-bold">
                  {formatPrice(goldWallet?.currentValue ?? 0)}
                </p>
              )}
              {!walletLoading && goldWallet && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {goldWallet.profitLoss >= 0 ? "+" : ""}
                  {formatPrice(goldWallet.profitLoss)} (
                  {goldWallet.profitLossPercent.toFixed(2)}%)
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        <Button onClick={() => setBuyOpen(true)}>
          <ArrowDownToLine className="mr-2 h-4 w-4" />
          خرید طلا
        </Button>
        <Button
          variant="outline"
          onClick={() => setSellOpen(true)}
          disabled={(goldWallet?.balance ?? 0) <= 0}
        >
          <ArrowUpFromLine className="mr-2 h-4 w-4" />
          فروش طلا
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">تاریخچه تراکنش‌های طلا</CardTitle>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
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
              icon={<Coins className="h-12 w-12" />}
              title="هنوز تراکنش طلایی ثبت نشده"
              description="تاریخچه تراکنش‌های طلای شما اینجا نمایش داده می‌شود."
            />
          ) : (
            <>
              <div className="space-y-1">
                {transactions.map((tx) => {
                  const style = txTypeStyles[tx.type] || {
                    label: tx.type,
                    badge: "bg-muted text-muted-foreground",
                  };
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-muted/50"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          tx.type === "buy" ? "bg-emerald-500/10" : "bg-red-500/10"
                        }`}
                      >
                        {tx.type === "buy" ? (
                          <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <ArrowUpFromLine className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium">
                            {style.label}
                          </p>
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${style.badge}`}
                          >
                            {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(tx.pricePerGram)}/g &middot;{" "}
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
                            tx.type === "buy" ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {tx.type === "buy" ? "+" : "-"}
                          {formatGoldWeight(tx.grams)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(tx.totalAmount)}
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

      <Dialog open={buyOpen} onOpenChange={setBuyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>خرید طلا</DialogTitle>
            <DialogDescription>
              خرید طلا به قیمت بازار فعلی.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="buy-grams">مقدار (گرم)</Label>
              <Input
                id="buy-grams"
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={buyGrams}
                onChange={(e) => setBuyGrams(e.target.value)}
              />
            </div>
            {goldPrice && (
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">قیمت خرید هر گرم</span>
                  <span>{formatPrice(goldPrice.buyPrice)}/g</span>
                </div>
                <div className="flex justify-between text-sm font-semibold">
                  <span>مبلغ کسر از کیف پول</span>
                  <span>{formatPrice(buyTotal)}</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuyOpen(false)}>
              لغو
            </Button>
            <Button onClick={handleBuy} disabled={buyGold.isPending}>
              {buyGold.isPending ? "در حال خرید..." : "خرید طلا"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sellOpen} onOpenChange={setSellOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>فروش طلا</DialogTitle>
            <DialogDescription>
              فروش طلا به قیمت بازار فعلی.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sell-grams">مقدار (گرم)</Label>
              <Input
                id="sell-grams"
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                max={goldWallet?.balance ?? 0}
                value={sellGrams}
                onChange={(e) => setSellGrams(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                در دسترس: {formatGoldWeight(goldWallet?.balance ?? 0)}
              </p>
            </div>
            {goldPrice && (
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">قیمت فروش هر گرم</span>
                  <span>{formatPrice(goldPrice.sellPrice)}/g</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ارزش ناخالص</span>
                  <span>{formatPrice(sellTotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-red-600">
                  <span>کارمزد پلتفرم (۳٪)</span>
                  <span>-{formatPrice(sellFee)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-sm font-semibold">
                  <span>مبلغ واریزی به کیف پول</span>
                  <span className="text-emerald-600">{formatPrice(sellNet)}</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSellOpen(false)}>
              لغو
            </Button>
            <Button onClick={handleSell} disabled={sellGold.isPending}>
              {sellGold.isPending ? "در حال فروش..." : "فروش طلا"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
