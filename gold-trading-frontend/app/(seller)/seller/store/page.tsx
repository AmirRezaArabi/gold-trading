"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import { useSellerProfile, useUpdateSellerProfile } from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { CheckCircle, ExternalLink, Upload } from "lucide-react";

const storeSchema = z.object({
  storeName: z.string().min(2, "Store name must be at least 2 characters"),
  description: z.string().max(500, "Description must be at most 500 characters").optional(),
  logo: z.union([z.string().url(), z.literal("")]).optional(),
  banner: z.union([z.string().url(), z.literal("")]).optional(),
  location: z.string().min(2, "Location is required"),
  contactPhone: z.string().min(10, "Phone number is required"),
  contactEmail: z.string().email("Invalid email"),
  website: z.union([z.string().url(), z.literal("")]).optional(),
});

type StoreFormValues = output<typeof storeSchema>;

export default function StorePage() {
  const { data: profileData, isLoading } = useSellerProfile();
  const updateProfile = useUpdateSellerProfile();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const profile = profileData?.data;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    values: {
      storeName: profile?.storeName || "",
      description: profile?.description || "",
      logo: profile?.logo || "",
      banner: profile?.banner || "",
      location: profile?.location || "",
      contactPhone: profile?.contactPhone || "",
      contactEmail: profile?.contactEmail || "",
      website: "",
    },
  });

  const onSubmit = async (data: StoreFormValues) => {
    setIsSaving(true);
    try {
      await updateProfile.mutateAsync(data);
      toast({
        title: "فروشگاه بروزرسانی شد",
        description: "پروفایل فروشگاه شما با موفقیت بروزرسانی شد.",
      });
    } catch {
      toast({
        title: "خطا",
        description: "خطا در بروزرسانی پروفایل فروشگاه. لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "فروشنده" }, { label: "فروشگاه" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">مدیریت فروشگاه</h1>
          <p className="text-muted-foreground">
            مدیریت پروفایل و تنظیمات فروشگاه.
          </p>
        </div>
        {profile && (
          <div className="flex items-center gap-2">
            {profile.isVerified ? (
              <Badge variant="success">
                <CheckCircle className="mr-1 h-3 w-3" />
                فروشگاه تایید شده
              </Badge>
            ) : (
              <Badge variant="warning">در انتظار تایید</Badge>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>پروفایل فروشگاه</CardTitle>
              <CardDescription>
                اطلاعات فروشگاه قابل مشاهده برای مشتریان را بروزرسانی کنید.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-9 w-full" />
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="storeName">نام فروشگاه</Label>
                    <Input
                      id="storeName"
                      placeholder="نام فروشگاه را وارد کنید"
                      error={errors.storeName?.message}
                      {...register("storeName")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">توضیحات</Label>
                    <Textarea
                      id="description"
                      placeholder="فروشگاه خود را توضیح دهید..."
                      rows={4}
                      error={errors.description?.message}
                      {...register("description")}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="logo">آدرس لوگو</Label>
                      <Input
                        id="logo"
                        placeholder="https://..."
                        error={errors.logo?.message}
                        {...register("logo")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="banner">آدرس بنر</Label>
                      <Input
                        id="banner"
                        placeholder="https://..."
                        error={errors.banner?.message}
                        {...register("banner")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">شهر / مکان</Label>
                    <Input
                      id="location"
                      placeholder="مثلاً: تهران، ایران"
                      error={errors.location?.message}
                      {...register("location")}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contactPhone">تلفن</Label>
                      <Input
                        id="contactPhone"
                        placeholder="+1 (555) 000-0000"
                        error={errors.contactPhone?.message}
                        {...register("contactPhone")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">ایمیل</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        placeholder="store@example.com"
                        error={errors.contactEmail?.message}
                        {...register("contactEmail")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">وب‌سایت (اختیاری)</Label>
                    <Input
                      id="website"
                      placeholder="https://..."
                      error={errors.website?.message}
                      {...register("website")}
                    />
                  </div>

                  <Separator className="my-4" />

                  <div className="flex justify-end">
                    <Button type="submit" disabled={isSaving}>
                      {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">پیش‌نمایش فروشگاه</CardTitle>
              <CardDescription>
                نمای فروشگاه شما برای مشتریان.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-32 w-full rounded-lg" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ) : (
                <div className="space-y-3">
                  {profile?.banner ? (
                    <div className="relative h-32 overflow-hidden rounded-lg">
                      <img
                        src={profile.banner}
                        alt="Store banner"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-32 items-center justify-center rounded-lg bg-muted">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    {profile?.logo ? (
                      <img
                        src={profile.logo}
                        alt="Store logo"
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                        {profile?.storeName?.[0] || "S"}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{profile?.storeName}</p>
                      <p className="text-sm text-muted-foreground">
                        {profile?.location}
                      </p>
                    </div>
                  </div>
                  {profile?.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {profile.description}
                    </p>
                  )}
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href={`/stores/${profile?.storeSlug}`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      مشاهده صفحه فروشگاه
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">وضعیت تایید</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : profile?.isVerified ? (
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle className="h-5 w-5" />
                  <p className="text-sm font-medium">فروشگاه شما تایید شده</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    وضعیت تایید فروشگاه شما در انتظار بررسی است. پروفایل خود را
                    تکمیل کنید و تیم ما درخواست شما را بررسی خواهد کرد.
                  </p>
                  <Badge variant="warning">در انتظار</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
