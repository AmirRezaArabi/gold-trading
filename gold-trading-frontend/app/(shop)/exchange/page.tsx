"use client";

import { useState } from "react";
import Link from "next/link";
import { useGoldPrice, useGoldWallet, useExchangeRate, useBuyWithCash, useSellForCash } from "@/hooks/use-gold";
import { useWalletBalance } from "@/hooks/use-wallet";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import { Coins, Wallet, ArrowLeft, ArrowRight, RefreshCw, Info, TrendingUp, TrendingDown } from "lucide-react";

export default function ExchangePage() {
  const { data: goldPriceResponse, isLoading: priceLoading } = useGoldPrice();
  const { data: goldWalletResponse, isLoading: walletLoading } = useGoldWallet();
  const { data: walletResponse, isLoading: cashLoading } = useWalletBalance();
  const { data: rateResponse, isLoading: rateLoading } = useExchangeRate();
  const buyGold = useBuyWithCash();
  const sellGold = useSellForCash();
  const { toast } = useToast();

  const goldPrice = goldPriceResponse?.data;
  const goldWallet = goldWalletResponse?.data;
  const cashWallet = walletResponse?.data;
  const exchangeRate = rateResponse?.data;

  const [buyMode, setBuyMode] = useState(true);
  const [buyAmount, setBuyAmount] = useState("");
  const [sellGrams, setSellGrams] = useState("");

  const pricePerGram = goldPrice?.price_per_gram ?? 0;
  const buyFeePercent = exchangeRate?.platform_fee_percent ?? 3;
  const buyTotal = parseFloat(buyAmount || "0");
  const buyGrams = buyTotal > 0 && pricePerGram > 0 ? (buyTotal / pricePerGram * (1 - buyFeePercent / 100)) : 0;
  const buyFee = buyTotal * (buyFeePercent / 100);

  const sellPrice = pricePerGram;
  const sellGross = parseFloat(sellGrams || "0") * sellPrice;
  const sellFee = sellGross * (buyFeePercent / 100);
  const sellNet = sellGross - sellFee;

  const handleBuy = async () => {
    const amount = parseFloat(buyAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "لطفاً مبلغ معتبر وارد کنید", variant: "destructive" });
      return;
    }
    if (amount > (cashWallet?.balance ?? 0)) {
      toast({ title: "موجودی کیف پول کافی نیست", variant: "destructive" });
      return;
    }
    try {
      await buyGold.mutateAsync({ amount_irr: amount });
      toast({ title: "طلای شما با موفقیت خریداری شد" });
      setBuyAmount("");
    } catch (err) {
      toast({ title: "خطا در خرید", description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.", variant: "destructive" });
    }
  };

  const handleSell = async () => {
    const grams = parseFloat(sellGrams);
    if (isNaN(grams) || grams <= 0) {
      toast({ title: "لطفاً وزن معتبر وارد کنید", variant: "destructive" });
      return;
    }
    if (grams > (goldWallet?.balance_grams ?? 0)) {
      toast({ title: "موجودی طلا کافی نیست", variant: "destructive" });
      return;
    }
    try {
      await sellGold.mutateAsync({ grams });
      toast({ title: "طلای شما با موفقیت فروخته شد" });
      setSellGrams("");
    } catch (err) {
      toast({ title: "خطا در فروش", description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "تبدیل" }]} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">تبدیل وجه نقد و طلا</h1>
        <p className="text-muted-foreground">تبدیل آنی وجه نقد به طلا و بالعکس.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">کیف پول نقد</CardTitle>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/wallet">واریز</Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard/wallet">برداشت</Link>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {cashLoading ? (
              <Skeleton className="h-10 w-36" />
            ) : (
              <p className="text-3xl font-bold">{formatPrice(cashWallet?.balance ?? 0, cashWallet?.currency ?? "IRR")}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">موجودی قابل استفاده</p>

            <Separator className="my-4" />

            <div className="space-y-3">
              <Label htmlFor="buy-amount">مبلغ (ریال)</Label>
              <Input
                id="buy-amount"
                type="number"
                placeholder="مبلغ مورد نظر را وارد کنید"
                value={buyAmount}
                onChange={(e) => setBuyAmount(e.target.value)}
                max={cashWallet?.balance ?? 0}
              />
              {parseFloat(buyAmount || "0") > 0 && pricePerGram > 0 && (
                <div className="rounded-lg bg-muted p-3 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">قیمت هر گرم</span>
                    <span>{formatPrice(pricePerGram)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">گرم قابل خرید</span>
                    <span className="font-semibold text-gold-dark">{formatGoldWeight(buyGrams)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-red-600">
                    <span>کارمزد ({buyFeePercent}%)</span>
                    <span>-{formatPrice(buyFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold border-t pt-1.5">
                    <span>مبلغ نهایی</span>
                    <span>{formatPrice(buyTotal)}</span>
                  </div>
                </div>
              )}
              <Button
                className="w-full"
                onClick={handleBuy}
                disabled={!buyAmount || parseFloat(buyAmount) <= 0 || buyGold.isPending}
              >
                {buyGold.isPending ? "در حال خرید..." : "خرید طلا"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/10">
            <ArrowLeft className="h-8 w-8 text-gold-dark" />
            <ArrowRight className="h-8 w-8 text-gold-dark -ml-4" />
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-gold-dark" />
                <CardTitle className="text-base">کیف پول طلا</CardTitle>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/gold/buy">خرید</Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/gold/sell">فروش</Link>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {walletLoading ? (
              <Skeleton className="h-10 w-36" />
            ) : (
              <p className="text-3xl font-bold text-gold-dark">{formatGoldWeight(goldWallet?.balance_grams ?? 0)}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">گرم طلا</p>

            <Separator className="my-4" />

            <div className="space-y-3">
              <Label htmlFor="sell-grams">مقدار (گرم)</Label>
              <Input
                id="sell-grams"
                type="number"
                placeholder="مقدار گرم را وارد کنید"
                step="0.001"
                value={sellGrams}
                onChange={(e) => setSellGrams(e.target.value)}
                max={goldWallet?.balance_grams ?? 0}
              />
              {parseFloat(sellGrams || "0") > 0 && (
                <div className="rounded-lg bg-muted p-3 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">قیمت فروش هر گرم</span>
                    <span>{formatPrice(sellPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">ارزش ناخالص</span>
                    <span>{formatPrice(sellGross)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-red-600">
                    <span>کارمزد ({buyFeePercent}%)</span>
                    <span>-{formatPrice(sellFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-emerald-600 border-t pt-1.5">
                    <span>مبلغ واریزی</span>
                    <span>{formatPrice(sellNet)}</span>
                  </div>
                </div>
              )}
              <Button
                className="w-full"
                onClick={handleSell}
                disabled={!sellGrams || parseFloat(sellGrams) <= 0 || sellGold.isPending}
              >
                {sellGold.isPending ? "در حال فروش..." : "فروش طلا"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">نرخ لحظه‌ای طلا</CardTitle>
          <CardDescription>قیمت‌های به‌روز بازار طلا</CardDescription>
        </CardHeader>
        <CardContent>
          {rateLoading || priceLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">قیمت خرید</p>
                <p className="text-lg font-bold mt-1">{formatPrice(goldPrice?.price_per_gram ?? 0)}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">قیمت فروش</p>
                <p className="text-lg font-bold mt-1">{formatPrice(exchangeRate?.sell_price ?? 0)}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">اسپرد</p>
                <p className="text-lg font-bold mt-1">
                  {formatPrice(exchangeRate?.spread ?? 0)}
                  <span className="text-xs text-muted-foreground mr-1">({exchangeRate?.spread_percent.toFixed(2) ?? "0"}%)</span>
                </p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground">کارمزد پلتفرم</p>
                <p className="text-lg font-bold mt-1 text-amber-600">{exchangeRate?.platform_fee_percent ?? 3}%</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}