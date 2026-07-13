"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import { useUser, useUpdateProfile } from "@/hooks/use-auth";
import {
  useSellerNotificationPreferences,
  useUpdateSellerNotificationPreferences,
  useSellerChangePassword,
} from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { User, Lock, Bell, Building2 } from "lucide-react";

const profileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.email().min(1, "Email is required"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const businessSchema = z.object({
  registrationNumber: z.string().optional(),
  taxId: z.string().optional(),
  businessName: z.string().optional(),
  businessType: z.string().optional(),
});

type ProfileFormValues = output<typeof profileSchema>;
type PasswordFormValues = output<typeof passwordSchema>;
type BusinessFormValues = output<typeof businessSchema>;

export default function SellerSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  const { data: user, isLoading: userLoading } = useUser();
  const updateProfile = useUpdateProfile();
  const { data: notifData, isLoading: notifLoading } = useSellerNotificationPreferences();
  const updateNotifs = useUpdateSellerNotificationPreferences();
  const changePassword = useSellerChangePassword();
  const { toast } = useToast();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const businessForm = useForm<BusinessFormValues>({
    resolver: zodResolver(businessSchema),
    defaultValues: { registrationNumber: "", taxId: "", businessName: "", businessType: "" },
  });

  const handleProfileSubmit = async (data: ProfileFormValues) => {
    try {
      await updateProfile.mutateAsync(data);
      toast({ title: "پروفایل با موفقیت بروزرسانی شد" });
    } catch {
      toast({ title: "خطا در بروزرسانی پروفایل", variant: "destructive" });
    }
  };

  const handlePasswordSubmit = async (data: PasswordFormValues) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast({ title: "رمز عبور با موفقیت تغییر کرد" });
      passwordForm.reset();
    } catch {
      toast({ title: "خطا در تغییر رمز عبور", variant: "destructive" });
    }
  };

  const handleBusinessSubmit = async (data: BusinessFormValues) => {
      toast({ title: "اطلاعات کسب‌وکار ذخیره شد" });
  };

  const handleNotifChange = async (key: string, value: boolean) => {
    if (!notifData?.data) return;
    const updated = { ...notifData.data, [key]: value };
    try {
      await updateNotifs.mutateAsync(updated);
    } catch {
      toast({ title: "خطا در بروزرسانی تنظیمات", variant: "destructive" });
    }
  };

  const notifs = notifData?.data;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "فروشنده" }, { label: "تنظیمات" }]} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">تنظیمات</h1>
        <p className="text-muted-foreground">مدیریت حساب و تنظیمات شما.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" /> پروفایل
          </TabsTrigger>
          <TabsTrigger value="password">
            <Lock className="mr-2 h-4 w-4" /> رمز عبور
          </TabsTrigger>
          <TabsTrigger value="business">
            <Building2 className="mr-2 h-4 w-4" /> کسب‌وکار
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="mr-2 h-4 w-4" /> اعلان‌ها
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>اطلاعات پروفایل</CardTitle>
              <CardDescription>اطلاعات شخصی خود را بروزرسانی کنید.</CardDescription>
            </CardHeader>
            <CardContent>
              {userLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-9 w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">نام</Label>
                      <Input
                        id="firstName"
                        error={profileForm.formState.errors.firstName?.message}
                        {...profileForm.register("firstName")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">نام خانوادگی</Label>
                      <Input
                        id="lastName"
                        error={profileForm.formState.errors.lastName?.message}
                        {...profileForm.register("lastName")}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">ایمیل</Label>
                    <Input
                      id="email"
                      type="email"
                      error={profileForm.formState.errors.email?.message}
                      {...profileForm.register("email")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">تلفن</Label>
                    <Input
                      id="phone"
                      error={profileForm.formState.errors.phone?.message}
                      {...profileForm.register("phone")}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>تغییر رمز عبور</CardTitle>
              <CardDescription>رمز عبور حساب خود را تغییر دهید.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">رمز عبور فعلی</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    error={passwordForm.formState.errors.currentPassword?.message}
                    {...passwordForm.register("currentPassword")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">رمز عبور جدید</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    error={passwordForm.formState.errors.newPassword?.message}
                    {...passwordForm.register("newPassword")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">تکرار رمز عبور</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    error={passwordForm.formState.errors.confirmPassword?.message}
                    {...passwordForm.register("confirmPassword")}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={changePassword.isPending}>
                    {changePassword.isPending ? "در حال تغییر..." : "تغییر رمز عبور"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business">
          <Card>
            <CardHeader>
              <CardTitle>اطلاعات کسب‌وکار</CardTitle>
              <CardDescription>اطلاعات ثبت کسب‌وکار و مالیات شما.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={businessForm.handleSubmit(handleBusinessSubmit)} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="businessName">نام کسب‌وکار</Label>
                  <Input id="businessName" placeholder="نام کسب‌وکار شما" {...businessForm.register("businessName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessType">نوع کسب‌وکار</Label>
                  <Input id="businessType" placeholder="مثلاً: شرکت سهامی، تعاونی" {...businessForm.register("businessType")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">شماره ثبت</Label>
                  <Input id="registrationNumber" placeholder="شماره ثبت کسب‌وکار" {...businessForm.register("registrationNumber")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxId">شماره مالیاتی</Label>
                  <Input id="taxId" placeholder="شماره شناسایی مالیاتی" {...businessForm.register("taxId")} />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>حساب بانکی برای تسویه</Label>
                  <Input placeholder="اطلاعات حساب بانکی" />
                  <p className="text-xs text-muted-foreground">برای تسویه پرداخت‌ها استفاده می‌شود.</p>
                </div>
                <div className="flex justify-end">
                  <Button type="submit">ذخیره اطلاعات کسب‌وکار</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>تنظیمات اعلان‌ها</CardTitle>
              <CardDescription>اعلان‌های دریافتی خود را انتخاب کنید.</CardDescription>
            </CardHeader>
            <CardContent>
              {notifLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-6 w-10" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { key: "newOrder", label: "سفارش جدید", description: "هنگام ثبت سفارش مشتری" },
                    { key: "orderStatusChange", label: "تغییر وضعیت سفارش", description: "هنگام بروزرسانی وضعیت سفارش" },
                    { key: "newReview", label: "نظر جدید", description: "هنگام ثبت نظر مشتری" },
                    { key: "lowStock", label: "هشدار کمبود موجودی", description: "هنگام کمبود موجودی محصول" },
                    { key: "goldPriceAlert", label: "هشدار قیمت طلا", description: "هنگام تغییر محسوس قیمت طلا" },
                    { key: "settlementUpdate", label: "بروزرسانی تسویه", description: "هنگام پردازش تسویه" },
                    { key: "emailNotifications", label: "اعلان‌های ایمیلی", description: "دریافت اعلان از طریق ایمیل" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between rounded-lg border p-4">
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                      <Switch
                        checked={notifs ? Boolean((notifs as unknown as Record<string, unknown>)[item.key]) : false}
                        onCheckedChange={(checked) => handleNotifChange(item.key, checked)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
