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
      toast({ title: "Profile updated successfully" });
    } catch {
      toast({ title: "Failed to update profile", variant: "destructive" });
    }
  };

  const handlePasswordSubmit = async (data: PasswordFormValues) => {
    try {
      await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast({ title: "Password changed successfully" });
      passwordForm.reset();
    } catch {
      toast({ title: "Failed to change password", variant: "destructive" });
    }
  };

  const handleBusinessSubmit = async (data: BusinessFormValues) => {
    toast({ title: "Business info saved" });
  };

  const handleNotifChange = async (key: string, value: boolean) => {
    if (!notifData?.data) return;
    const updated = { ...notifData.data, [key]: value };
    try {
      await updateNotifs.mutateAsync(updated);
    } catch {
      toast({ title: "Failed to update preferences", variant: "destructive" });
    }
  };

  const notifs = notifData?.data;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Settings" }]} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" /> Profile
          </TabsTrigger>
          <TabsTrigger value="password">
            <Lock className="mr-2 h-4 w-4" /> Password
          </TabsTrigger>
          <TabsTrigger value="business">
            <Building2 className="mr-2 h-4 w-4" /> Business
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="mr-2 h-4 w-4" /> Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details.</CardDescription>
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
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        error={profileForm.formState.errors.firstName?.message}
                        {...profileForm.register("firstName")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        error={profileForm.formState.errors.lastName?.message}
                        {...profileForm.register("lastName")}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      error={profileForm.formState.errors.email?.message}
                      {...profileForm.register("email")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      error={profileForm.formState.errors.phone?.message}
                      {...profileForm.register("phone")}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={updateProfile.isPending}>
                      {updateProfile.isPending ? "Saving..." : "Save Changes"}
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
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your account password.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    error={passwordForm.formState.errors.currentPassword?.message}
                    {...passwordForm.register("currentPassword")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    error={passwordForm.formState.errors.newPassword?.message}
                    {...passwordForm.register("newPassword")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    error={passwordForm.formState.errors.confirmPassword?.message}
                    {...passwordForm.register("confirmPassword")}
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={changePassword.isPending}>
                    {changePassword.isPending ? "Changing..." : "Change Password"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>Your business registration and tax details.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={businessForm.handleSubmit(handleBusinessSubmit)} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input id="businessName" placeholder="Your business name" {...businessForm.register("businessName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type</Label>
                  <Input id="businessType" placeholder="e.g. LLC, Corporation" {...businessForm.register("businessType")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationNumber">Registration Number</Label>
                  <Input id="registrationNumber" placeholder="Business registration number" {...businessForm.register("registrationNumber")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxId">Tax ID / VAT Number</Label>
                  <Input id="taxId" placeholder="Tax identification number" {...businessForm.register("taxId")} />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Bank Account for Settlements</Label>
                  <Input placeholder="Bank account details" />
                  <p className="text-xs text-muted-foreground">Used for payout settlements.</p>
                </div>
                <div className="flex justify-end">
                  <Button type="submit">Save Business Info</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you receive.</CardDescription>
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
                    { key: "newOrder", label: "New Order", description: "When a customer places an order" },
                    { key: "orderStatusChange", label: "Order Status Change", description: "When an order status is updated" },
                    { key: "newReview", label: "New Review", description: "When a customer leaves a review" },
                    { key: "lowStock", label: "Low Stock Alert", description: "When product stock is low" },
                    { key: "goldPriceAlert", label: "Gold Price Alert", description: "When gold price changes significantly" },
                    { key: "settlementUpdate", label: "Settlement Update", description: "When a settlement is processed" },
                    { key: "emailNotifications", label: "Email Notifications", description: "Receive email notifications" },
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
