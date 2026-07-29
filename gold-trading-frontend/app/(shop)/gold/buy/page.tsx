"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useGoldPrice, useBuyPreview, useBuyWithCash } from "@/hooks/use-gold";
import { useWalletBalance } from "@/hooks/use-wallet";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import { Coins, Wallet, ArrowLeft, Info, AlertCircle, CheckCircle2 } from "lucide-react";

function formatRial(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ریال";
}

export default function BuyGoldPage() {
  const router = useRouter();
  const { toast } = useToast();

  const { data: priceData, isLoading: priceLoading } = useGoldPrice();
  const { data: walletData, isLoading: walletLoading } = useWalletBalance();

  const buyPreview = useBuyPreview();
  const buyWithCash = useBuyWithCash();

  const [mode, setMode] = useState<"money" | "grams">("money");
  const [amountIrr, setAmountIrr] = useState("");
  const [grams, setGrams] = useState("");
  const [preview, setPreview] = useState<{
    price_per_gram: number;
    gross_grams?: number;
    gross_amount?: number;
    net_grams?: number;
    net_amount: number;
    platform_fee: number;
    platform_spread: number;
    currency: string;
  } | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [validationError, setValidationError] = useState("");

  const walletBalance = walletData?.data?.balance ?? 0;

  const fetchPreview = useCallback(async () => {
    setPreviewError("");
    setValidationError("");

    if (mode === "money") {
      const num = Number(amountIrr.replace(/,/g, ""));
      if (!num || num <= 0) {
        setPreview(null);
        return;
      }
      if (num > walletBalance) {
        setValidationError("مبلغ وارد شده از موجودی کیف پول شما بیشتر است");
        setPreview(null);
        return;
      }
      try {
        const result = await buyPreview.mutateAsync({ amount_irr: num });
        setPreview(result.data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "خطا در دریافت پیش‌نمایش";
        setPreviewError(message);
      }
    } else {
      const num = Number(grams.replace(/,/g, ""));
      if (!num || num <= 0) {
        setPreview(null);
        return;
      }
      try {
        const result = await buyPreview.mutateAsync({ grams: num });
        setPreview(result.data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "خطا در دریافت پیش‌نمایش";
        setPreviewError(message);
      }
    }
  }, [mode, amountIrr, grams, walletBalance, buyPreview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPreview();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchPreview]);

  const handleAmountChange = (value: string) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    setAmountIrr(cleaned);
  };

  const handleGramsChange = (value: string) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    setGrams(cleaned);
  };

  const handleBuy = async () => {
    if (mode === "money" && !amountIrr) {
      toast({ title: "خطا", description: "لطفاً مبلغ مورد نظر را وارد کنید", variant: "destructive" });
      return;
    }
    if (mode === "grams" && !grams) {
      toast({ title: "خطا", description: "لطفاً مقدار گرم را وارد کنید", variant: "destructive" });
      return;
    }

    try {
      const data = mode === "money"
        ? { amount_irr: Number(amountIrr.replace(/,/g, "")) }
        : { grams: Number(grams.replace(/,/g, "")) };

      const result = await buyWithCash.mutateAsync(data);
      toast({
        title: "خرید موفق",
        description: `خرید با موفقیت انجام شد. کد پیگیری: ${result.data.reference_id || "---"}`,
      });
      router.push("/gold/wallet");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "خطا در انجام خرید";
      toast({ title: "خطا در خرید", description: message, variant: "destructive" });
    }
  };

  const pricePerGram = priceData?.data?.price_per_gram ?? 0;

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <Breadcrumb items={[{ label: "سرمایه‌گذاری طلا", href: "/gold" }, { label: "خرید طلا" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold sm:text-3xl">خرید طلا</h1>
        <p className="mt-1 text-muted-foreground">طلای آبشده را به صورت گرمی خریداری کنید</p>
      </div>

      {walletLoading ? (
        <Skeleton className="mt-4 h-16 w-full" />
      ) : (
        <Card className="mt-4 bg-gradient-to-l from-amber-50 to-amber-100/50 border-amber-200 dark:from-amber-950/20 dark:to-amber-900/10 dark:border-amber-800/30">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-amber-600" />
              <span className="text-sm text-muted-foreground">موجودی کیف پول:</span>
            </div>
            <span className="text-lg font-bold text-amber-700 dark:text-amber-400">
              {formatRial(walletBalance)}
            </span>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>مشخصات خرید</CardTitle>
              <CardDescription>
                مقدار مورد نظر خود را وارد کنید
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={mode} onValueChange={(v) => { setMode(v as "money" | "grams"); setPreview(null); setValidationError(""); }}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="money">ورود مبلغ</TabsTrigger>
                  <TabsTrigger value="grams">ورود گرم</TabsTrigger>
                </TabsList>
                <TabsContent value="money" className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">مبلغ (ریال)</Label>
                    <Input
                      id="amount"
                      type="text"
                      inputMode="numeric"
                      placeholder="مثلاً ۱۰۰۰۰۰۰۰"
                      value={amountIrr}
                      onChange={(e) => handleAmountChange(e.target.value)}
                    />
                  </div>
                  {amountIrr && (
                    <div className="rounded-lg bg-muted p-3 text-sm">
                      <span className="text-muted-foreground">مبلغ وارد شده: </span>
                      <span className="font-medium">{formatRial(Number(amountIrr))}</span>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="grams" className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="grams">مقدار طلا (گرم)</Label>
                    <Input
                      id="grams"
                      type="text"
                      inputMode="decimal"
                      placeholder="مثلاً ۱۰"
                      value={grams}
                      onChange={(e) => handleGramsChange(e.target.value)}
                    />
                  </div>
                  {grams && pricePerGram > 0 && (
                    <div className="rounded-lg bg-muted p-3 text-sm">
                      <span className="text-muted-foreground">قیمت تقریبی: </span>
                      <span className="font-medium">{formatRial(Number(grams) * pricePerGram)}</span>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              {validationError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{validationError}</AlertDescription>
                </Alert>
              )}

              {previewError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{previewError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-4 w-4" />
                پیش‌نمایش خرید
              </CardTitle>
            </CardHeader>
            <CardContent>
              {buyPreview.isPending ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : preview ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">قیمت هر گرم</span>
                      <span className="font-medium">{formatRial(preview.price_per_gram)}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {mode === "money" ? "مقدار گرم ناخالص" : "مبلغ ناخالص"}
                      </span>
                      <span className="font-medium">
                        {mode === "money"
                          ? formatGoldWeight(preview.gross_grams ?? 0)
                          : formatRial(preview.gross_amount ?? 0)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">کارمزد پلتفرم (۳٪)</span>
                      <span className="font-medium text-red-500">
                        {mode === "money"
                          ? formatRial(preview.platform_fee)
                          : formatGoldWeight(preview.platform_fee)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {mode === "money" ? "مقدار گرم خالص" : "مبلغ خالص قابل پرداخت"}
                      </span>
                      <span className="text-primary">
                        {mode === "money"
                          ? formatGoldWeight(preview.net_grams ?? 0)
                          : formatRial(preview.net_amount)}
                      </span>
                    </div>
                  </div>

                  <Button
                    className="w-full gap-2"
                    size="lg"
                    onClick={handleBuy}
                    disabled={buyWithCash.isPending}
                  >
                    {buyWithCash.isPending ? (
                      "در حال پردازش..."
                    ) : (
                      <>
                        تأیید و خرید
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center py-8 text-center">
                  <Coins className="h-12 w-12 text-muted-foreground/40" />
                  <p className="mt-3 text-sm text-muted-foreground">
                    مبلغ یا مقدار گرم را وارد کنید تا پیش‌نمایش نمایش داده شود
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
