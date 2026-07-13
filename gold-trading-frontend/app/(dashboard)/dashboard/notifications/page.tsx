"use client";

import { useState } from "react";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/use-notifications";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import {
  Bell,
  BellRing,
  CheckCheck,
  Package,
  CreditCard,
  Truck,
  Tag,
  Settings,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { NotificationType } from "@/types/notification";

const notificationIcons: Record<string, React.ReactNode> = {
  order_update: <Package className="h-5 w-5" />,
  payment: <CreditCard className="h-5 w-5" />,
  shipping: <Truck className="h-5 w-5" />,
  promotion: <Tag className="h-5 w-5" />,
  system: <Settings className="h-5 w-5" />,
  gold_price_alert: <TrendingUp className="h-5 w-5" />,
  wallet: <Wallet className="h-5 w-5" />,
};

const notificationIconColors: Record<string, string> = {
  order_update: "bg-blue-500/10 text-blue-600",
  payment: "bg-emerald-500/10 text-emerald-600",
  shipping: "bg-violet-500/10 text-violet-600",
  promotion: "bg-amber-500/10 text-amber-600",
  system: "bg-gray-500/10 text-gray-600",
  gold_price_alert: "bg-gold/10 text-gold-dark",
  wallet: "bg-indigo-500/10 text-indigo-600",
};

const filterTabs = [
  { value: "all", label: "همه" },
  { value: "unread", label: "خوانده نشده" },
  { value: "orders", label: "سفارشات" },
  { value: "promotions", label: "تبلیغات" },
];

function getFilterParams(activeTab: string, page: number) {
  const base = { page, limit: 15 };
  switch (activeTab) {
    case "unread":
      return { ...base, isRead: false };
    case "orders":
      return { ...base, type: "order_update" };
    case "promotions":
      return { ...base, type: "promotion" };
    default:
      return base;
  }
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return "همین الان";
  if (diff < 3600) return `${Math.floor(diff / 60)} دقیقه پیش`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ساعت پیش`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} روز پیش`;
  return date.toLocaleDateString("fa-IR", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [page, setPage] = useState(1);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const params = getFilterParams(activeTab, page);
  const { data: notifData, isLoading } = useNotifications(params);

  const notifications = notifData?.data ?? [];
  const meta = notifData?.meta;

  const handleMarkRead = (id: string) => {
    markRead.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">اعلان‌ها</h1>
          <p className="text-muted-foreground">
            از سفارشات و فعالیت‌های خود مطلع باشید.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllRead.mutate()}
          disabled={markAllRead.isPending}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          خواندن همه
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val);
          setPage(1);
        }}
      >
        <TabsList>
          {filterTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border bg-card p-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-12 w-12" />}
              title="اعلانی وجود ندارد"
              description="همه اعلان‌ها خوانده شده! اعلان‌های جدید اینجا نمایش داده می‌شوند."
            />
          ) : (
            <>
              <div className="space-y-2">
                {notifications.map((notif) => {
                  const iconColor =
                    notificationIconColors[notif.type] ||
                    "bg-gray-500/10 text-gray-600";
                  return (
                    <div
                      key={notif.id}
                      onClick={() => !notif.isRead && handleMarkRead(notif.id)}
                      className={`flex items-start gap-4 rounded-xl border p-4 transition-colors cursor-pointer ${
                        notif.isRead
                          ? "bg-card hover:bg-muted/50"
                          : "bg-primary/5 border-primary/20 hover:bg-primary/10"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconColor}`}
                      >
                        {notificationIcons[notif.type] || (
                          <Bell className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{notif.title}</p>
                          {!notif.isRead && (
                            <span className="h-2 w-2 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {notif.message}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {timeAgo(notif.createdAt)}
                      </span>
                    </div>
                  );
                })}
              </div>
              {meta && meta.totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={meta.currentPage}
                    totalPages={meta.totalPages}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
