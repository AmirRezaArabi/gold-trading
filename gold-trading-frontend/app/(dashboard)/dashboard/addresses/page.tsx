"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUpdateProfile } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApiResponse } from "@/types/common";
import type { Address } from "@/types/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  Home,
  Building,
} from "lucide-react";

const defaultAddress: Omit<Address, "id" | "isDefault"> = {
  label: "Home",
  firstName: "",
  lastName: "",
  street: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
  phone: "",
};

export default function AddressesPage() {
  const { data: profileResponse } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: () => apiClient.get<ApiResponse<{ addresses: Address[] }>>("/auth/profile"),
  });
  const addresses = profileResponse?.data?.addresses ?? [];
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Address, "id" | "isDefault">>(defaultAddress);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openAdd = () => {
    setEditingId(null);
    setForm(defaultAddress);
    setDialogOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      firstName: addr.firstName,
      lastName: addr.lastName,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zipCode: addr.zipCode,
      country: addr.country,
      phone: addr.phone,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const updatedAddresses = [...addresses];
    if (editingId) {
      const idx = updatedAddresses.findIndex((a) => a.id === editingId);
      if (idx >= 0) {
        updatedAddresses[idx] = {
          ...updatedAddresses[idx],
          ...form,
        };
      }
    } else {
      const newAddr: Address = {
        ...form,
        id: `addr_${Date.now()}`,
        isDefault: addresses.length === 0,
      };
      updatedAddresses.push(newAddr);
    }
    try {
      await updateProfile.mutateAsync({ addresses: updatedAddresses });
      toast({ title: editingId ? "آدرس بروزرسانی شد" : "آدرس اضافه شد" });
      setDialogOpen(false);
    } catch (err) {
      toast({
        title: "خطا در ذخیره آدرس",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleSetDefault = async (id: string) => {
    const updatedAddresses = addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    try {
      await updateProfile.mutateAsync({ addresses: updatedAddresses });
      toast({ title: "آدرس پیش‌فرض بروزرسانی شد" });
    } catch (err) {
      toast({
        title: "خطا در بروزرسانی آدرس پیش‌فرض",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    const updatedAddresses = addresses.filter((a) => a.id !== deletingId);
    if (addresses.find((a) => a.id === deletingId)?.isDefault && updatedAddresses.length > 0) {
      updatedAddresses[0].isDefault = true;
    }
    try {
      await updateProfile.mutateAsync({ addresses: updatedAddresses });
      toast({ title: "آدرس حذف شد" });
      setDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (err) {
      toast({
        title: "خطا در حذف آدرس",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">آدرس‌ها</h1>
          <p className="text-muted-foreground">
            مدیریت آدرس‌های ارسال.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="mr-2 h-4 w-4" />
          افزودن آدرس
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-12 w-12" />}
          title="آدرسی ذخیره نشده"
          description="آدرس ارسال خود را برای خرید سریع‌تر اضافه کنید."
          action={{ label: "افزودن آدرس", onClick: openAdd }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((addr) => (
            <Card
              key={addr.id}
              className={addr.isDefault ? "border-primary" : ""}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {addr.label === "Home" ? (
                      <Home className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Building className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="text-sm font-semibold">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        پیش‌فرض
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {!addr.isDefault && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="تنظیم به عنوان پیش‌فرض"
                        onClick={() => handleSetDefault(addr.id)}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(addr)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setDeletingId(addr.id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">
                    {addr.firstName} {addr.lastName}
                  </p>
                  <p>{addr.street}</p>
                  <p>
                    {addr.city}, {addr.state} {addr.zipCode}
                  </p>
                  <p>{addr.country}</p>
                  <p>تلفن: {addr.phone}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "ویرایش آدرس" : "افزودن آدرس"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "آدرس ارسال خود را بروزرسانی کنید."
                : "آدرس ارسال جدید اضافه کنید."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="addr-label">برچسب</Label>
              <Input
                id="addr-label"
                placeholder="مثلاً خانه، محل کار"
                value={form.label}
                onChange={(e) => updateField("label", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="addr-firstName">نام</Label>
                <Input
                  id="addr-firstName"
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addr-lastName">نام خانوادگی</Label>
                <Input
                  id="addr-lastName"
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="addr-street">آدرس خیابان</Label>
              <Input
                id="addr-street"
                value={form.street}
                onChange={(e) => updateField("street", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="addr-city">شهر</Label>
                <Input
                  id="addr-city"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addr-state">استان</Label>
                <Input
                  id="addr-state"
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="addr-zipCode">کد پستی</Label>
                <Input
                  id="addr-zipCode"
                  value={form.zipCode}
                  onChange={(e) => updateField("zipCode", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addr-country">کشور</Label>
                <Input
                  id="addr-country"
                  value={form.country}
                  onChange={(e) => updateField("country", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="addr-phone">شماره تلفن</Label>
              <Input
                id="addr-phone"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              لغو
            </Button>
            <Button onClick={handleSave} disabled={updateProfile.isPending}>
              {updateProfile.isPending
                ? "در حال ذخیره..."
                : editingId
                ? "بروزرسانی"
                : "افزودن"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>حذف آدرس</DialogTitle>
            <DialogDescription>
              آیا از حذف این آدرس مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeletingId(null);
              }}
            >
              لغو
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? "در حال حذف..." : "حذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
