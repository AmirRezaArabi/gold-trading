"use client";

import { useState } from "react";
import { useGoldWalletHistory } from "@/hooks/use-gold";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { formatGoldWeight } from "@/lib/utils";
import { History, Clock, RefreshCw } from "lucide-react";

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

function getTypeBadge(type: string) {
  switch (type) {
    case "buy":
      return <Badge variant="gold">خرید</Badge>;
    case "sell":
      return <Badge variant="default" className="bg-green-600 hover:bg-green-700">فروش</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function GoldHistoryPage() {
  const [filterTab, setFilterTab] = useState<"all" | "buy" | "sell">("all");
  const [page, setPage] = useState(1);

  const { data: historyData, isLoading, isError } = useGoldWalletHistory(page, 20);

  const transactions = historyData?.data ?? [];
  const meta = historyData?.meta;

  const filteredTransactions = transactions.filter((tx) => {
    if (filterTab === "all") return true;
    return tx.transaction_type === filterTab;
  });

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <Breadcrumb items={[{ label: "سرمایه‌گذاری طلا", href: "/gold" }, { label: "تاریخچه معاملات" }]} />

      <div className="mt-6">
        <h1 className="text-2xl font-bold sm:text-3xl">تاریخچه معاملات</h1>
        <p className="mt-1 text-muted-foreground">سوابق خرید و فروش طلای خود را مشاهده کنید</p>
      </div>

      <div className="mt-6">
        <Tabs value={filterTab} onValueChange={(v) => { setFilterTab(v as "all" | "buy" | "sell"); setPage(1); }}>
          <TabsList>
            <TabsTrigger value="all">همه</TabsTrigger>
            <TabsTrigger value="buy">خرید</TabsTrigger>
            <TabsTrigger value="sell">فروش</TabsTrigger>
          </TabsList>

          <TabsContent value={filterTab} className="mt-4">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                        <Skeleton className="h-6 w-20" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : isError ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-destructive">خطا در دریافت اطلاعات. لطفاً دوباره تلاش کنید.</p>
                </CardContent>
              </Card>
            ) : filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<History className="h-12 w-12" />}
                title={filterTab === "all" ? "هیچ معامله‌ای یافت نشد" : filterTab === "buy" ? "خریدی انجام نشده" : "فروشی انجام نشده"}
                description="پس از انجام معامله، سوابق در اینجا نمایش داده می‌شود"
                action={{ label: "خرید طلا", href: "/gold/buy" }}
              />
            ) : (
              <div className="space-y-3">
                {filteredTransactions.map((tx) => (
                  <Card key={tx.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getTypeBadge(tx.transaction_type)}
                            <span className="text-sm text-muted-foreground">
                              <Clock className="ml-1 inline h-3 w-3" />
                              {formatDate(tx.created_at)}
                            </span>
                          </div>
                          <p className="text-sm font-medium">
                            {tx.description || "بدون توضیحات"}
                          </p>
                          {tx.reference_id && (
                            <p className="text-xs text-muted-foreground">
                              کد پیگیری: {tx.reference_id}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-left">
                            <p className={`text-sm font-bold ${tx.transaction_type === "buy" ? "text-red-600" : "text-green-600"}`}>
                              {formatGoldWeight(Math.abs(tx.amount_grams))}
                            </p>
                          </div>
                          <Badge variant="outline">تکمیل شده</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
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
