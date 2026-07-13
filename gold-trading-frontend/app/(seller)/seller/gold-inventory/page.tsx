"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import {
  useGoldInventory,
  useAddGoldInventory,
  useReserveGold,
  useReleaseGold,
} from "@/hooks/use-seller-dashboard";
import { useGoldPrice } from "@/hooks/use-gold";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
import {
  Coins,
  Plus,
  Lock,
  Unlock,
  TrendingUp,
  TrendingDown,
  ArrowDown,
  ArrowUp,
  Minus,
} from "lucide-react";

const addGoldSchema = z.object({
  grams: z.number().min(0.1, "Minimum is 0.1 grams"),
  note: z.string().min(1, "Note is required"),
});

const reserveGoldSchema = z.object({
  grams: z.number().min(0.1, "Minimum is 0.1 grams"),
  orderId: z.string().min(1, "Order ID is required"),
  note: z.string().optional(),
});

type AddGoldValues = output<typeof addGoldSchema>;
type ReserveGoldValues = output<typeof reserveGoldSchema>;

export default function GoldInventoryPage() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);

  const { data: inventoryData, isLoading } = useGoldInventory();
  const { data: goldPriceResponse, isLoading: goldPriceLoading } = useGoldPrice();
  const addGold = useAddGoldInventory();
  const reserveGold = useReserveGold();
  const releaseGold = useReleaseGold();
  const { toast } = useToast();

  const inventory = inventoryData?.data;
  const goldPrice = goldPriceResponse?.data;

  const addForm = useForm<AddGoldValues>({
    resolver: zodResolver(addGoldSchema),
    defaultValues: { grams: 0, note: "" },
  });

  const reserveForm = useForm<ReserveGoldValues>({
    resolver: zodResolver(reserveGoldSchema),
    defaultValues: { grams: 0, orderId: "", note: "" },
  });

  const handleAddGold = async (data: AddGoldValues) => {
    try {
      await addGold.mutateAsync(data);
      toast({ title: "موجودی طلا بروزرسانی شد" });
      setAddDialogOpen(false);
      addForm.reset();
    } catch {
      toast({ title: "خطا در افزودن طلا", variant: "destructive" });
    }
  };

  const handleReserveGold = async (data: ReserveGoldValues) => {
    try {
      await reserveGold.mutateAsync({ ...data, note: data.note || "" });
      toast({ title: "طلا برای سفارش رزرو شد" });
      setReserveDialogOpen(false);
      reserveForm.reset();
    } catch {
      toast({ title: "خطا در رزرو طلا", variant: "destructive" });
    }
  };

  const handleReleaseGold = async (grams: number, orderId: string) => {
    try {
      await releaseGold.mutateAsync({ grams, orderId, note: "Released by seller" });
      toast({ title: "طلا آزاد شد" });
    } catch {
      toast({ title: "خطا در آزادسازی طلا", variant: "destructive" });
    }
  };

  const historyTypeIcons: Record<string, React.ReactNode> = {
    add: <ArrowDown className="h-4 w-4 text-emerald-500" />,
    reserve: <Lock className="h-4 w-4 text-amber-500" />,
    release: <Unlock className="h-4 w-4 text-blue-500" />,
    sold: <Minus className="h-4 w-4 text-red-500" />,
  };

  const historyTypeColors: Record<string, string> = {
    add: "text-emerald-500",
    reserve: "text-amber-500",
    release: "text-blue-500",
    sold: "text-red-500",
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "فروشنده" }, { label: "موجودی طلا" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">موجودی طلا</h1>
          <p className="text-muted-foreground">
            مدیریت موجودی و رزروهای طلا.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={reserveDialogOpen} onOpenChange={setReserveDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Lock className="mr-2 h-4 w-4" />
                رزرو
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>رزرو طلا برای سفارش</DialogTitle>
                <DialogDescription>
                  گرم طلا از موجودی قابل دسترس برای یک سفارش رزرو کنید.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={reserveForm.handleSubmit(handleReserveGold)} className="space-y-4">
                <div className="space-y-2">
                  <Label>Grams</Label>
                  <Input type="number" step="0.01" min={0.1} {...reserveForm.register("grams", { valueAsNumber: true })} error={reserveForm.formState.errors.grams?.message} />
                </div>
                <div className="space-y-2">
                  <Label>شناسه سفارش</Label>
                  <Input placeholder="شناسه سفارش" {...reserveForm.register("orderId")} error={reserveForm.formState.errors.orderId?.message} />
                </div>
                <div className="space-y-2">
                  <Label>یادداشت (اختیاری)</Label>
                  <Input placeholder="یادداشت اختیاری" {...reserveForm.register("note")} />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setReserveDialogOpen(false)}>لغو</Button>
                  <Button type="submit" disabled={reserveGold.isPending}>رزرو</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                افزودن طلا
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>افزودن طلا به موجودی</DialogTitle>
                <DialogDescription>
                  گرم به موجودی قابل دسترس اضافه کنید.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={addForm.handleSubmit(handleAddGold)} className="space-y-4">
                <div className="space-y-2">
                  <Label>گرم</Label>
                  <Input type="number" step="0.01" min={0.1} {...addForm.register("grams", { valueAsNumber: true })} error={addForm.formState.errors.grams?.message} />
                </div>
                <div className="space-y-2">
                  <Label>یادداشت</Label>
                  <Textarea placeholder="مثلاً: خرید از تامین‌کننده..." {...addForm.register("note")} error={addForm.formState.errors.note?.message} />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setAddDialogOpen(false)}>لغو</Button>
                  <Button type="submit" disabled={addGold.isPending}>افزودن طلا</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">کل موجودی</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold text-gold-dark">{formatGoldWeight(inventory?.totalGrams ?? 0)}</p>}
              </div>
              <div className="rounded-lg bg-gold/10 p-3"><Coins className="h-5 w-5 text-gold-dark" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">موجود</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold text-emerald-600">{formatGoldWeight(inventory?.availableGrams ?? 0)}</p>}
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-3"><Unlock className="h-5 w-5 text-emerald-500" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">رزرو شده</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-24" /> : <p className="mt-1 text-2xl font-bold text-amber-600">{formatGoldWeight(inventory?.reservedGrams ?? 0)}</p>}
              </div>
              <div className="rounded-lg bg-amber-500/10 p-3"><Lock className="h-5 w-5 text-amber-500" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">قیمت فعلی</p>
                {goldPriceLoading ? (
                  <Skeleton className="mt-2 h-8 w-24" />
                ) : (
                  <div>
                    <p className="mt-1 text-2xl font-bold">{formatPrice(goldPrice?.buyPrice || 0)}/g</p>
                    <div className="flex items-center gap-1 mt-1">
                      {(goldPrice?.changePercent24h ?? 0) >= 0 ? <TrendingUp className="h-3 w-3 text-emerald-500" /> : <TrendingDown className="h-3 w-3 text-red-500" />}
                      <span className={`text-xs font-medium ${(goldPrice?.changePercent24h ?? 0) >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                        {((goldPrice?.changePercent24h ?? 0) >= 0 ? "+" : "") + (goldPrice?.changePercent24h ?? 0).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="history">
        <TabsList>
          <TabsTrigger value="history">تاریخچه موجودی</TabsTrigger>
        </TabsList>
        <TabsContent value="history">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <Skeleton className="h-4 flex-1" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : !inventory?.history?.length ? (
                <div className="flex flex-col items-center py-12">
                  <Coins className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground">هنوز تاریخچه‌ای ثبت نشده.</p>
                </div>
              ) : (
                <div className="divide-y">
                  {inventory.history.map((entry) => (
                    <div key={entry.id} className="flex items-center gap-4 px-6 py-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        {historyTypeIcons[entry.type] || <Minus className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium capitalize">
                          {entry.type === "add" ? "افزودن" : entry.type === "reserve" ? "رزرو" : entry.type === "release" ? "آزادسازی" : entry.type === "sold" ? "فروش" : entry.type} طلا
                        </p>
                        <p className="text-xs text-muted-foreground">{entry.note}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-semibold ${historyTypeColors[entry.type] || ""}`}>
                          {entry.type === "add" ? "+" : "-"}{formatGoldWeight(entry.grams)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {entry.type === "reserve" && entry.orderId && (
                        <Button variant="ghost" size="sm" onClick={() => handleReleaseGold(entry.grams, entry.orderId!)}>
                          <Unlock className="mr-1 h-3 w-3" /> آزادسازی
                        </Button>
                      )}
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
