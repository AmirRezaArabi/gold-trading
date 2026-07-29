"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useGoldPrice, useGoldWallet, useSellPreview, useSellForCash } from "@/hooks/use-gold";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import { Coins, Wallet, ArrowLeft, Info, AlertCircle, TrendingDown } from "lucide-react";

function formatRial(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ریال";
}

export default function SellGoldPage() {
  const router = useRouter();
  const { toast } = useToast();

  const { data: goldWalletData, isLoading: walletLoading } = useGoldWallet();
  const { data: priceData } = useGoldPrice();

  const sellPreview = useSellPreview();
  const sellForCash = useSellForCash();

  const [grams, setGrams] = useState("");
  const [preview, setPreview] = useState<{
    price_per_gram: number;
    gross_amount: number;
    platform_fee: number;
    platform_spread: number;
    net_amount: number;
    fee_percentage: number;
    currency: string;
  } | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [validationError, setValidationError] = useState("");

  const goldBalance = goldWalletData?.data?.balance_grams ?? 0;

  const fetchPreview = useCallback(async () => {
    setPreviewError("");
    setValidationError("");

    const num = Number(grams.replace(/,/g, ""));
    if (!num || num <= 0) {
      setPreview(null);
      return;
    }

    if (num > goldBalance) {
      setValidationError("مقدار گرم وارد شده از موجودی طلای شما بیشتر است");
      setPreview(null);
      return;
    }

    try {
      const result = await sellPreview.mutateAsync({ grams: num });
      setPreview(result.data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "خطا در دریافت پیش‌نمایش";
      setPreviewError(message);
    }
  }, [grams, goldBalance, sellPreview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPreview();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchPreview]);

  const handleGramsChange = (value: string) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    setGrams(cleaned);
  };

  const handleSell = async () => {
    if (!grams || Number(grams) <= 0) {
      toast({ title: "خطا", description: "لطفاً مقدار گرم را وارد کنید", variant: "destructive" });
      return;
    }

    if (Number(grams) > goldBalance) {
      toast({ title: "خطا", description: "مقدار فروش از موجودی بیشتر است", variant: "destructive" });
      return;
    }

    try {
      const result = await sellForCash.mutateAsync({ grams: Number(grams) });
      toast({
        title: "فروش موفق",
        description: `فروش با موفقیت انجام شد. کد پیگیری: ${result.data.reference_id || "---"}`,
      });
      router.push("/gold/wallet");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "خطا در انجام فروش";
      toast({ title: "خطا در فروش", description: message, variant: "destructive" });
    }
  };

  const pricePerGram = priceData?.data?.price_per_gram ?? 0;

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <Breadcrumb items={[{ label: "سرمایه‌گذاری طلا", href: "/gold" }, { label: "فروش طلا" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold sm:text-3xl">فروش طلا</h1>
        <p className="mt-1 text-muted-foreground">طلای خود را به نقد تبدیل کنید</p>
      </div>

      {walletLoading ? (
        <Skeleton className="mt-4 h-16 w-full" />
      ) : (
        <Card className="mt-4 bg-gradient-to-l from-amber-50 to-amber-100/50 border-amber-200 dark:from-amber-950/20 dark:to-amber-900/10 dark:border-amber-800/30">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-amber-600" />
              <span className="text-sm text-muted-foreground">موجودی طلا:</span>
            </div>
            <span className="text-lg font-bold text-amber-700 dark:text-amber-400">
              {formatGoldWeight(goldBalance)}
            </span>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>مشخصات فروش</CardTitle>
              <CardDescription>
                مقدار طلای مورد نظر برای فروش را وارد کنید
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="grams">مقدار طلا (گرم)</Label>
                <Input
                  id="grams"
                  type="text"
                  inputMode="decimal"
                  placeholder="مثلاً ۵"
                  value={grams}
                  onChange={(e) => handleGramsChange(e.target.value)}
                />
              </div>

              {grams && pricePerGram > 0 && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <span className="text-muted-foreground">ارزش تقریبی: </span>
                  <span className="font-medium">{formatRial(Number(grams) * pricePerGram)}</span>
                </div>
              )}

              {goldBalance > 0 && (
                <p className="text-xs text-muted-foreground">
                  حداکثر قابل فروش: {formatGoldWeight(goldBalance)}
                </p>
              )}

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
                پیش‌نمایش فروش
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sellPreview.isPending ? (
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
                      <span className="text-muted-foreground">مبلغ ناخالص</span>
                      <span className="font-medium">{formatRial(preview.gross_amount)}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">اسپرد پلتفرم</span>
                      <span className="font-medium text-orange-500">{formatRial(preview.platform_spread)}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">کارمزد پلتفرم (۳٪)</span>
                      <span className="font-medium text-red-500">{formatRial(preview.platform_fee)}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between font-bold">
                      <span>مبلغ خالص قابل دریافت</span>
                      <span className="text-primary">{formatRial(preview.net_amount)}</span>
                    </div>
                  </div>

                  <Button
                    className="w-full gap-2"
                    size="lg"
                    onClick={handleSell}
                    disabled={sellForCash.isPending}
                  >
                    {sellForCash.isPending ? (
                      "در حال پردازش..."
                    ) : (
                      <>
                        تأیید و فروش
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center py-8 text-center">
                  <TrendingDown className="h-12 w-12 text-muted-foreground/40" />
                  <p className="mt-3 text-sm text-muted-foreground">
                    مقدار گرم را وارد کنید تا پیش‌نمایش نمایش داده شود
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
