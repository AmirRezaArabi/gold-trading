"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import {
  useSellerCoupons,
  useCreateCoupon,
  useUpdateCoupon,
  useDeleteCoupon,
} from "@/hooks/use-seller-dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { Ticket, Plus, MoreHorizontal, Pencil, Trash2, Percent, DollarSign, Copy } from "lucide-react";

const couponFormSchema = z.object({
  code: z.string().min(1, "Code is required").max(20, "Code must be at most 20 characters"),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().min(0.01, "Value must be greater than 0"),
  minPurchase: z.number().min(0).optional(),
  usageLimit: z.number().min(1, "Usage limit must be at least 1"),
  perUserLimit: z.number().min(1, "Per user limit must be at least 1"),
  startsAt: z.string().min(1, "Start date is required"),
  expiresAt: z.string().min(1, "End date is required"),
});

type CouponFormValues = output<typeof couponFormSchema>;

export default function SellerCouponsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useSellerCoupons();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const { toast } = useToast();

  const coupons = data?.data || [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: "",
      type: "percentage",
      value: 10,
      minPurchase: 0,
      usageLimit: 100,
      perUserLimit: 1,
      startsAt: new Date().toISOString().split("T")[0],
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    },
  });

  const openCreate = () => {
    reset({
      code: "",
      type: "percentage",
      value: 10,
      minPurchase: 0,
      usageLimit: 100,
      perUserLimit: 1,
      startsAt: new Date().toISOString().split("T")[0],
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (coupon: typeof coupons[0]) => {
    reset({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minPurchase: coupon.minPurchase,
      usageLimit: coupon.usageLimit,
      perUserLimit: coupon.perUserLimit,
      startsAt: coupon.startsAt.split("T")[0],
      expiresAt: coupon.expiresAt.split("T")[0],
    });
    setEditingId(coupon.id);
    setDialogOpen(true);
  };

  const onSubmit = async (data: CouponFormValues) => {
    try {
      const payload = {
        code: data.code,
        type: data.type as "percentage" | "fixed",
        value: data.value,
        minPurchase: data.minPurchase || 0,
        usageLimit: data.usageLimit,
        perUserLimit: data.perUserLimit,
        startsAt: data.startsAt,
        expiresAt: data.expiresAt,
        isActive: true,
        applicableProducts: [] as string[],
        applicableCategories: [] as string[],
      };
      if (editingId) {
        await updateCoupon.mutateAsync({ id: editingId, data: payload });
        toast({ title: "Coupon updated" });
      } else {
        await createCoupon.mutateAsync(payload);
        toast({ title: "Coupon created" });
      }
      setDialogOpen(false);
    } catch {
      toast({ title: "Failed to save coupon", variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCoupon.mutateAsync(deleteId);
      toast({ title: "Coupon deleted" });
      setDeleteDialogOpen(false);
      setDeleteId(null);
    } catch {
      toast({ title: "Failed to delete coupon", variant: "destructive" });
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Coupon code copied" });
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Coupons" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="text-muted-foreground">Create and manage discount coupons.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-12 w-12" />}
          title="No coupons yet"
          description="Create your first coupon to offer discounts to customers."
          action={{ label: "Create Coupon", onClick: openCreate }}
        />
      ) : (
        <div className="rounded-xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-left font-medium">Code</th>
                <th className="p-3 text-left font-medium">Type</th>
                <th className="p-3 text-left font-medium">Value</th>
                <th className="hidden p-3 text-left font-medium sm:table-cell">Min Purchase</th>
                <th className="hidden p-3 text-left font-medium md:table-cell">Usage</th>
                <th className="hidden p-3 text-left font-medium md:table-cell">Expires</th>
                <th className="p-3 text-left font-medium">Status</th>
                <th className="p-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-bold">{coupon.code}</code>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleCopyCode(coupon.code)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                  <td className="p-3">
                    <Badge variant="secondary" className="text-xs">
                      {coupon.type === "percentage" ? <Percent className="mr-1 h-3 w-3" /> : <DollarSign className="mr-1 h-3 w-3" />}
                      {coupon.type}
                    </Badge>
                  </td>
                  <td className="p-3 font-semibold">
                    {coupon.type === "percentage" ? `${coupon.value}%` : formatPrice(coupon.value)}
                  </td>
                  <td className="hidden p-3 text-muted-foreground sm:table-cell">
                    {coupon.minPurchase > 0 ? formatPrice(coupon.minPurchase) : "-"}
                  </td>
                  <td className="hidden p-3 md:table-cell">
                    {coupon.usageCount}/{coupon.usageLimit}
                  </td>
                  <td className="hidden p-3 text-muted-foreground md:table-cell">
                    {new Date(coupon.expiresAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="p-3">
                    <Badge variant={coupon.isActive ? "success" : "secondary"}>
                      {coupon.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(coupon)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => { setDeleteId(coupon.id); setDeleteDialogOpen(true); }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Coupon" : "Create Coupon"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update the coupon details." : "Create a new discount coupon."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Code *</Label>
              <Input placeholder="e.g. SUMMER20" {...register("code")} error={errors.code?.message} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type *</Label>
                <Select value={watch("type")} onValueChange={(v: "percentage" | "fixed") => setValue("type", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value *</Label>
                <Input type="number" step="0.01" min={0.01} {...register("value", { valueAsNumber: true })} error={errors.value?.message} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Purchase</Label>
                <Input type="number" step="0.01" min={0} {...register("minPurchase", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>Usage Limit *</Label>
                <Input type="number" min={1} {...register("usageLimit", { valueAsNumber: true })} error={errors.usageLimit?.message} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Per User Limit *</Label>
                <Input type="number" min={1} {...register("perUserLimit", { valueAsNumber: true })} error={errors.perUserLimit?.message} />
              </div>
              <div className="space-y-2" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Input type="date" {...register("startsAt")} error={errors.startsAt?.message} />
              </div>
              <div className="space-y-2">
                <Label>End Date *</Label>
                <Input type="date" {...register("expiresAt")} error={errors.expiresAt?.message} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createCoupon.isPending || updateCoupon.isPending}>
                {editingId ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Coupon</DialogTitle>
            <DialogDescription>Are you sure you want to delete this coupon?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteCoupon.isPending}>
              {deleteCoupon.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
