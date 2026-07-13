"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Globe,
  Mail,
  Phone,
  CreditCard,
  Coins,
  Key,
  Shield,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Copy,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";

interface PlatformSettings {
  platformName: string;
  platformDescription: string;
  contactEmail: string;
  contactPhone: string;
  supportUrl: string;
  taxRate: number;
  defaultCurrency: string;
  commissionRate: number;
  goldPriceUpdateInterval: number;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  smsProvider: string;
  smsApiKey: string;
}

const mockSettings: PlatformSettings = {
  platformName: "GoldTrade",
  platformDescription: "پلتفرم پرمیوم معاملات طلا",
  contactEmail: "support@goldtrade.com",
  contactPhone: "+1 (555) 123-4567",
  supportUrl: "https://support.goldtrade.com",
  taxRate: 15,
  defaultCurrency: "USD",
  commissionRate: 10,
  goldPriceUpdateInterval: 30,
  smtpHost: "smtp.goldtrade.com",
  smtpPort: "587",
  smtpUser: "noreply@goldtrade.com",
  smtpPassword: "••••••••",
  smsProvider: "twilio",
  smsApiKey: "••••••••",
};

const mockApiKeys = [
  { id: "1", name: "Production API Key", key: "gt_prod_a1b2c3d4e5f6...", lastUsed: "2024-01-15T10:30:00Z", isActive: true },
  { id: "2", name: "Development API Key", key: "gt_dev_x7y8z9w0v1u2...", lastUsed: "2024-01-14T08:15:00Z", isActive: true },
  { id: "3", name: "Webhook Key", key: "whk_m3n4o5p6q7r8...", lastUsed: "2024-01-13T14:20:00Z", isActive: false },
];

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("general");
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState<PlatformSettings>(mockSettings);

  const updateSettings = useMutation({
    mutationFn: async (data: PlatformSettings) => {
      return apiClient.put<ApiResponse<PlatformSettings>>(
        "/admin/settings",
        data
      );
    },
    onSuccess: () => {
      toast({ title: "تنظیمات با موفقیت بروزرسانی شد" });
    },
    onError: () => {
      toast({ title: "خطا در بروزرسانی تنظیمات", variant: "destructive" });
    },
  });

  const handleSave = () => {
    updateSettings.mutate(settings);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">تنظیمات پلتفرم</h1>
          <p className="text-muted-foreground">
            پیکربندی تنظیمات، مالیات و اتصالات پلتفرم.
          </p>
        </div>
        <Button onClick={handleSave} disabled={updateSettings.isPending}>
          {updateSettings.isPending ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          ذخیره تغییرات
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="general" className="gap-1">
            <Globe className="h-3 w-3" />
            عمومی
          </TabsTrigger>
          <TabsTrigger value="tax" className="gap-1">
            <CreditCard className="h-3 w-3" />
            مالیات و کمیسیون
          </TabsTrigger>
          <TabsTrigger value="gold" className="gap-1">
            <Coins className="h-3 w-3" />
            تنظیمات طلا
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-1">
            <Mail className="h-3 w-3" />
            ایمیل / پیامک
          </TabsTrigger>
          <TabsTrigger value="api" className="gap-1">
            <Key className="h-3 w-3" />
            کلیدهای API
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات عمومی</CardTitle>
              <CardDescription>
                پیکربندی اصلی پلتفرم و اطلاعات تماس
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>نام پلتفرم</Label>
                  <Input
                    value={settings.platformName}
                    onChange={(e) =>
                      setSettings({ ...settings, platformName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>ارز پیش‌فرض</Label>
                  <Select
                    value={settings.defaultCurrency}
                    onValueChange={(v) =>
                      setSettings({ ...settings, defaultCurrency: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">دلار آمریکا - USD</SelectItem>
                      <SelectItem value="EUR">یورو - EUR</SelectItem>
                      <SelectItem value="GBP">پوند انگلیس - GBP</SelectItem>
                      <SelectItem value="SAR">ریال عربستان - SAR</SelectItem>
                      <SelectItem value="AED">درهم امارات - AED</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>توضیحات پلتفرم</Label>
                <Textarea
                  value={settings.platformDescription}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platformDescription: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>
              <Separator />
              <h3 className="font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4" />
                اطلاعات تماس
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>ایمیل تماس</Label>
                  <Input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contactEmail: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>تلفن تماس</Label>
                  <Input
                    value={settings.contactPhone}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contactPhone: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>آدرس پشتیبانی</Label>
                  <Input
                    value={settings.supportUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, supportUrl: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات مالیات و کمیسیون</CardTitle>
              <CardDescription>
                پیکربندی نرخ مالیات و کمیسیون پلتفرم
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800">
                    مهم: پیکربندی مالیات
                  </p>
                  <p className="text-amber-700">
                    تغییرات نرخ مالیات بر تمام سفارشات آینده تاثیر می‌گذارد. قبل از تغییر با مشاور مالیاتی خود مشورت کنید.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>نرخ مالیات بر ارزش افزوده (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={settings.taxRate}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        taxRate: Number(e.target.value),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    اعمال شده به تمام سفارشات در مرحله پرداخت
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>نرخ کمیسیون پلتفرم (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    value={settings.commissionRate}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        commissionRate: Number(e.target.value),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    کارمزد پلتفرم از هر فروش فروشنده کسر می‌شود
                  </p>
                </div>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-sm font-medium mb-2">پیش‌نمایش</p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>مبلغ سفارش</span>
                    <span>$100.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>مالیات ({settings.taxRate}%)</span>
                    <span>${(100 * settings.taxRate / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>مبلغ پرداختی مشتری</span>
                    <span className="font-medium text-foreground">
                      ${(100 + 100 * settings.taxRate / 100).toFixed(2)}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span>مبلغ دریافتی فروشنده</span>
                    <span>
                      ${(100 - 100 * settings.commissionRate / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>کمیسیون پلتفرم</span>
                    <span>
                      ${(100 * settings.commissionRate / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gold" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات قیمت طلا</CardTitle>
              <CardDescription>
                پیکربندی فرکانس و منابع بروزرسانی قیمت طلا
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>فاصله بروزرسانی قیمت (ثانیه)</Label>
                <Select
                  value={String(settings.goldPriceUpdateInterval)}
                  onValueChange={(v) =>
                    setSettings({
                      ...settings,
                      goldPriceUpdateInterval: Number(v),
                    })
                  }
                >
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">هر ۱۵ ثانیه</SelectItem>
                    <SelectItem value="30">هر ۳۰ ثانیه</SelectItem>
                    <SelectItem value="60">هر ۱ دقیقه</SelectItem>
                    <SelectItem value="300">هر ۵ دقیقه</SelectItem>
                    <SelectItem value="600">هر ۱۰ دقیقه</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  دفعات دریافت قیمت جدید طلا توسط پلتفرم
                </p>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold">منابع قیمت</h3>
                <div className="space-y-3">
                  {[
                    { name: "API طلا", status: "active", url: "https://api.goldapi.io" },
                    { name: "ورود دستی مدیر", status: "active", url: "N/A" },
                    { name: "فید بازار", status: "inactive", url: "https://feed.goldmarket.com" },
                  ].map((source) => (
                    <div
                      key={source.name}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div>
                        <p className="font-medium">{source.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {source.url}
                        </p>
                      </div>
                      <Badge
                        variant={
                          source.status === "active" ? "success" : "secondary"
                        }
                      >
                        {source.status === "active" ? "فعال" : "غیرفعال"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="mt-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات ایمیل (SMTP)</CardTitle>
              <CardDescription>
                پیکربندی تنظیمات ارسال ایمیل
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>هاست SMTP</Label>
                  <Input
                    value={settings.smtpHost}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpHost: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>پورت SMTP</Label>
                  <Input
                    value={settings.smtpPort}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpPort: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>نام کاربری SMTP</Label>
                  <Input
                    value={settings.smtpUser}
                    onChange={(e) =>
                      setSettings({ ...settings, smtpUser: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>رمز عبور SMTP</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={settings.smtpPassword}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          smtpPassword: e.target.value,
                        })
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-9 w-9"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Mail className="mr-2 h-4 w-4" />
                ارسال ایمیل آزمایشی
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>تنظیمات پیامک</CardTitle>
              <CardDescription>
                پیکربندی ارسال اعلان پیامک
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>ارائه‌دهنده پیامک</Label>
                  <Select
                    value={settings.smsProvider}
                    onValueChange={(v) =>
                      setSettings({ ...settings, smsProvider: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="twilio">Twilio</SelectItem>
                      <SelectItem value="aws_sns">AWS SNS</SelectItem>
                      <SelectItem value="nexmo">Nexmo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>کلید API</Label>
                  <Input
                    type="password"
                    value={settings.smsApiKey}
                    onChange={(e) =>
                      setSettings({ ...settings, smsApiKey: e.target.value })
                    }
                  />
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Phone className="mr-2 h-4 w-4" />
                ارسال پیامک آزمایشی
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>کلیدهای API</CardTitle>
                  <CardDescription>
                    مدیریت کلیدهای API پلتفرم برای اتصالات
                  </CardDescription>
                </div>
                <Button size="sm">
                  <Key className="mr-2 h-4 w-4" />
                  ایجاد کلید جدید
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockApiKeys.map((apiKey) => (
                  <div
                    key={apiKey.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{apiKey.name}</p>
                        <Badge
                          variant={apiKey.isActive ? "success" : "secondary"}
                        >
                          {apiKey.isActive ? "فعال" : "غیرفعال"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                          {apiKey.key}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => {
                            navigator.clipboard.writeText(apiKey.key);
                            toast({ title: "کلید API کپی شد" });
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        آخرین استفاده:{" "}
                        {new Date(apiKey.lastUsed).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Shield className="mr-2 h-4 w-4" />
                        {apiKey.isActive ? "لغو" : "فعال کردن"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg bg-muted p-4">
                <div className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    کلیدهای API خود را ایمن نگه دارید. هرگز آنها را به طور عمومی به اشتراک نگذارید یا در کنترل نسخه ذخیره نکنید. در صورت نفوذ کلید، فورا آن را لغو و کلید جدید ایجاد کنید.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}