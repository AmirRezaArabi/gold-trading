"use client";

import { useState } from "react";
import Link from "next/link";
import { useGoldWallet, useGoldPrice, useGoldWalletHistory } from "@/hooks/use-gold";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { formatGoldWeight } from "@/lib/utils";
import { Wallet, TrendingUp, TrendingDown, Clock, ArrowLeft, History, ShoppingCart, Repeat } from "lucide-react";

function formatRial(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " ریال";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function GoldWalletPage() {
  const [page, setPage] = useState(1);

  const { data: walletData, isLoading: walletLoading } = useGoldWallet();
  const { data: priceData, isLoading: priceLoading } = useGoldPrice();
  const { data: historyData, isLoading: historyLoading } = useGoldWalletHistory(page, 20);

  const wallet = walletData?.data;
  const price = priceData?.data;
  const transactions = historyData?.data ?? [];
  const meta = historyData?.meta;

  const goldBalance = wallet?.balance_grams ?? 0;
  const pricePerGram = price?.price_per_gram ?? 0;
  const currentValue = goldBalance * pricePerGram;

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <Breadcrumb items={[{ label: "سرمایه‌گذاری طلا", href: "/gold" }, { label: "کیف طلا" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold sm:text-3xl">کیف طلا</h1>
        <p className="mt-1 text-muted-foreground">دارایی طلای خود را مشاهده و مدیریت کنید</p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200 dark:from-amber-950/20 dark:to-amber-900/10 dark:border-amber-800/30 lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Wallet className="h-6 w-6 text-amber-600" />
              <span className="text-sm text-muted-foreground">موجودی طلا</span>
            </div>
            {walletLoading ? (
              <Skeleton className="mt-2 h-10 w-32" />
            ) : (
              <p className="mt-2 text-3xl font-bold text-amber-700 dark:text-amber-400">
                {formatGoldWeight(goldBalance)}
              </p>
            )}
            {priceLoading ? (
              <Skeleton className="mt-1 h-4 w-40" />
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                ارزش تقریبی: {formatRial(currentValue)}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span className="text-sm text-muted-foreground">قیمت خرید هر گرم</span>
            </div>
            {priceLoading ? (
              <Skeleton className="mt-2 h-8 w-28" />
            ) : (
              <p className="mt-2 text-xl font-bold">{formatRial(pricePerGram)}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-muted-foreground">تعداد معاملات</span>
            </div>
            {historyLoading ? (
              <Skeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="mt-2 text-xl font-bold">
                {meta?.totalItems ?? 0}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild className="gap-2">
          <Link href="/gold/buy">
            <ShoppingCart className="h-4 w-4" />
            خرید طلا
          </Link>
        </Button>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/gold/sell">
            <TrendingDown className="h-4 w-4" />
            فروش طلا
          </Link>
        </Button>
        <Button asChild variant="secondary" className="gap-2">
          <Link href="/gold/history">
            <History className="h-4 w-4" />
            تاریخچه
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              آخرین تراکنش‌ها
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-5 w-16" />
                  </div>
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <EmptyState
                icon={<Wallet className="h-12 w-12" />}
                title="تراکنشی وجود ندارد"
                description="پس از خرید یا فروش طلا، تراکنش‌ها در اینجا نمایش داده می‌شوند"
                action={{ label: "خرید طلا", href: "/gold/buy" }}
              />
            ) : (
              <div className="space-y-4">
                {transactions.slice(0, 10).map((tx) => (
                  <div key={tx.id}>
                    <div className="flex items-center justify-between py-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={tx.transaction_type === "buy" ? "gold" : "default"} className={tx.transaction_type === "sell" ? "bg-green-600 hover:bg-green-700" : ""}>
                            {tx.transaction_type === "buy" ? "خرید" : "فروش"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(tx.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {tx.description || "بدون توضیحات"}
                        </p>
                      </div>
                      <div className="text-left">
                        <span className={`text-sm font-bold ${tx.transaction_type === "buy" ? "text-red-600" : "text-green-600"}`}>
                          {tx.transaction_type === "buy" ? "+" : "-"}{formatGoldWeight(Math.abs(tx.amount_grams))}
                        </span>
                      </div>
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
