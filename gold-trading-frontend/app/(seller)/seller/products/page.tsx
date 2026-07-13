"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  useSellerProducts,
  useDeleteSellerProduct,
  useUpdateSellerProductStatus,
} from "@/hooks/use-seller-dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Rating } from "@/components/common/rating";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Package,
  LayoutGrid,
  List,
  Check,
  X,
} from "lucide-react";

export default function SellerProductsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    limit: 12,
  };
  if (search) params.q = search;
  if (category !== "all") params.category = category;
  if (status === "active") params.inStock = true;

  const { data, isLoading } = useSellerProducts(params);
  const deleteProduct = useDeleteSellerProduct();
  const updateStatus = useUpdateSellerProductStatus();
  const { toast } = useToast();

  const products = data?.data || [];
  const meta = data?.meta;

  const handleDelete = async () => {
    if (!selectedProductId) return;
    try {
      await deleteProduct.mutateAsync(selectedProductId);
      toast({ title: "محصول با موفقیت حذف شد" });
      setDeleteDialogOpen(false);
      setSelectedProductId(null);
    } catch {
      toast({ title: "خطا در حذف محصول", variant: "destructive" });
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateStatus.mutateAsync({ id, isActive: !currentStatus });
      toast({ title: `محصول ${currentStatus ? "غیرفعال" : "فعال"} شد` });
    } catch {
      toast({ title: "خطا در بروزرسانی وضعیت", variant: "destructive" });
    }
  };

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.length === products.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.id));
    }
  }, [selectedIds.length, products]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }, []);

  const handleBulkAction = async (action: "activate" | "deactivate" | "delete") => {
    for (const id of selectedIds) {
      if (action === "delete") {
        await deleteProduct.mutateAsync(id);
      } else {
        await updateStatus.mutateAsync({ id, isActive: action === "activate" });
      }
    }
    toast({ title: `عملیات ${action === "activate" ? "فعال‌سازی" : action === "deactivate" ? "غیرفعال‌سازی" : "حذف"} انجام شد` });
    setSelectedIds([]);
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "فروشنده" }, { label: "محصولات" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">محصولات</h1>
          <p className="text-muted-foreground">
            مدیریت لیست محصولات.
          </p>
        </div>
        <Button asChild>
          <Link href="/seller/products/new">
            <Plus className="mr-2 h-4 w-4" />
            افزودن محصول
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="جستجوی محصولات..."
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="دسته‌بندی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه دسته‌بندی‌ها</SelectItem>
            <SelectItem value="rings">انگشتر</SelectItem>
            <SelectItem value="necklaces">گردنبند</SelectItem>
            <SelectItem value="bracelets">دستبند</SelectItem>
            <SelectItem value="earrings">گوشواره</SelectItem>
            <SelectItem value="coins">سکه</SelectItem>
            <SelectItem value="bars">شمش</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="وضعیت" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>
            <SelectItem value="active">فعال</SelectItem>
            <SelectItem value="inactive">غیرفعال</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-1">
          <Button
            variant={viewMode === "table" ? "default" : "outline"}
            size="icon"
            className="h-9 w-9"
            onClick={() => setViewMode("table")}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="icon"
            className="h-9 w-9"
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="text-sm font-medium">{selectedIds.length} انتخاب شده</span>
          <Separator orientation="vertical" className="h-4" />
          <Button variant="ghost" size="sm" onClick={() => handleBulkAction("activate")}>
            <Eye className="mr-1 h-4 w-4" /> فعال‌سازی
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleBulkAction("deactivate")}>
            <EyeOff className="mr-1 h-4 w-4" /> غیرفعال‌سازی
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleBulkAction("delete")}>
            <Trash2 className="mr-1 h-4 w-4" /> حذف
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
            <X className="mr-1 h-4 w-4" /> پاک کردن
          </Button>
        </div>
      )}

      {isLoading ? (
        viewMode === "table" ? (
          <div className="rounded-xl border">
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card overflow-hidden">
                <Skeleton className="aspect-square" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            ))}
          </div>
        )
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-12 w-12" />}
          title="محصولی یافت نشد"
          description="اولین محصول خود را به فروشگاه اضافه کنید."
          action={{
            label: "افزودن محصول",
            href: "/seller/products/new",
          }}
        />
      ) : viewMode === "table" ? (
        <div className="rounded-xl border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-left">
                  <button
                    onClick={toggleSelectAll}
                    className="flex h-5 w-5 items-center justify-center rounded border"
                  >
                    {selectedIds.length === products.length && products.length > 0 && (
                      <Check className="h-3 w-3" />
                    )}
                  </button>
                </th>
                <th className="p-3 text-left font-medium">محصول</th>
                <th className="hidden p-3 text-left font-medium md:table-cell">دسته‌بندی</th>
                <th className="p-3 text-left font-medium">قیمت</th>
                <th className="hidden p-3 text-left font-medium sm:table-cell">موجودی</th>
                <th className="hidden p-3 text-left font-medium md:table-cell">امتیاز</th>
                <th className="p-3 text-left font-medium">وضعیت</th>
                <th className="p-3 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="p-3">
                    <button
                      onClick={() => toggleSelect(product.id)}
                      className="flex h-5 w-5 items-center justify-center rounded border"
                    >
                      {selectedIds.includes(product.id) && (
                        <Check className="h-3 w-3" />
                      )}
                    </button>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.images[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden p-3 md:table-cell">
                    <span className="text-muted-foreground">{product.category?.name}</span>
                  </td>
                  <td className="p-3">
                    <span className="font-medium">{formatPrice(product.price)}</span>
                  </td>
                  <td className="hidden p-3 sm:table-cell">
                    <span className={cn("font-medium", product.stock <= 0 && "text-destructive")}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="hidden p-3 md:table-cell">
                    <Rating value={product.rating} size="sm" showValue reviewCount={product.reviewCount} />
                  </td>
                  <td className="p-3">
                    <Badge variant={product.isActive ? "success" : "secondary"}>
                      {product.isActive ? "فعال" : "غیرفعال"}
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
                        <DropdownMenuItem asChild>
                          <Link href={`/seller/products/${product.id}/edit`}>
                            <Pencil className="mr-2 h-4 w-4" />
                            ویرایش
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleStatus(product.id, product.isActive)}
                        >
                          {product.isActive ? (
                            <>
                              <EyeOff className="mr-2 h-4 w-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Eye className="mr-2 h-4 w-4" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => {
                            setSelectedProductId(product.id);
                            setDeleteDialogOpen(true);
                          }}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <div className="relative aspect-square bg-muted">
                {product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Package className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                <Badge
                  variant={product.isActive ? "success" : "secondary"}
                  className="absolute left-2 top-2"
                >
                  {product.isActive ? "فعال" : "غیرفعال"}
                </Badge>
              </div>
              <CardContent className="p-4 space-y-2">
                <p className="truncate font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.category?.name}</p>
                <div className="flex items-center justify-between">
                  <span className="font-bold">{formatPrice(product.price)}</span>
                  <Rating value={product.rating} size="sm" />
                </div>
                <p className="text-xs text-muted-foreground">موجودی: {product.stock}</p>
                <div className="flex gap-2 pt-1">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href={`/seller/products/${product.id}/edit`}>
                      <Pencil className="mr-1 h-3 w-3" /> ویرایش
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-destructive"
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <Pagination
          currentPage={meta.currentPage}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>حذف محصول</DialogTitle>
            <DialogDescription>
              آیا از حذف این محصول مطمئن هستید؟ این عمل قابل بازگشت نیست.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              لغو
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteProduct.isPending}>
              {deleteProduct.isPending ? "در حال حذف..." : "حذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
