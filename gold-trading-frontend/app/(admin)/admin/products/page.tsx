"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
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
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/common/pagination";
import {
  Search,
  MoreHorizontal,
  Package,
  Star,
  Eye,
  CheckCircle,
  XCircle,
  StarOff,
  Star as StarIcon,
  Download,
  Filter,
  Trash2,
  X,
  ExternalLink,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { Product } from "@/types/product";

interface ProductsResponse {
  data: Product[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export default function AdminProductsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["admin", "products", page, search, statusFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 10,
      };
      if (search) params.q = search;
      if (statusFilter === "active") params.active = true;
      if (statusFilter === "inactive") params.active = false;
      if (statusFilter === "featured") params.featured = true;
      const response = await apiClient.get<ProductsResponse>(
        "/admin/products",
        params
      );
      return response;
    },
  });

  const toggleFeatured = useMutation({
    mutationFn: async (productId: string) => {
      return apiClient.post<ApiResponse<Product>>(
        `/admin/products/${productId}/feature`
      );
    },
    onSuccess: () => {
      toast({ title: "وضعیت ویژه محصول بروزرسانی شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
    onError: () => {
      toast({ title: "خطا در بروزرسانی محصول", variant: "destructive" });
    },
  });

  const approveProduct = useMutation({
    mutationFn: async (productId: string) => {
      return apiClient.post<ApiResponse<Product>>(
        `/admin/products/${productId}/approve`
      );
    },
    onSuccess: () => {
      toast({ title: "محصول تایید شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
    onError: () => {
      toast({ title: "خطا در تایید محصول", variant: "destructive" });
    },
  });

  const rejectProduct = useMutation({
    mutationFn: async (productId: string) => {
      return apiClient.post<ApiResponse<Product>>(
        `/admin/products/${productId}/reject`
      );
    },
    onSuccess: () => {
      toast({ title: "محصول رد شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
    onError: () => {
      toast({ title: "خطا در رد محصول", variant: "destructive" });
    },
  });

  const products = productsData?.data || [];
  const meta = productsData?.meta || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت محصولات</h1>
          <p className="text-muted-foreground">
            مدیریت تمام محصولات پلتفرم.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          خروجی محصولات
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">تعداد محصولات</p>
                <p className="text-2xl font-bold">{meta.totalItems}</p>
              </div>
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">فعال</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {products.filter((p) => p.isActive).length}
                </p>
              </div>
              <CheckCircle className="h-5 w-5 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">غیرفعال</p>
                <p className="text-2xl font-bold text-red-600">
                  {products.filter((p) => !p.isActive).length}
                </p>
              </div>
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">ویژه</p>
                <p className="text-2xl font-bold text-amber-600">
                  {products.filter((p) => p.isFeatured).length}
                </p>
              </div>
              <StarIcon className="h-5 w-5 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>محصولات</CardTitle>
              <CardDescription>
                مدیریت لیست محصولات در تمام فروشگاه‌ها
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجوی محصولات..."
                  className="pl-9 sm:w-64"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه محصولات</SelectItem>
                  <SelectItem value="active">فعال</SelectItem>
                  <SelectItem value="inactive">غیرفعال</SelectItem>
                  <SelectItem value="featured">ویژه</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              محصولی یافت نشد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>محصول</TableHead>
                    <TableHead>فروشگاه</TableHead>
                    <TableHead>دسته‌بندی</TableHead>
                    <TableHead>قیمت</TableHead>
                    <TableHead>موجودی</TableHead>
                    <TableHead>وضعیت</TableHead>
                    <TableHead className="text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-muted">
                            {product.images[0] ? (
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package className="h-5 w-5 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium line-clamp-1">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                            کد کالا: {product.sku}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {product.seller.storeName}
                      </TableCell>
                      <TableCell className="text-sm">
                        {product.category.name}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {formatPrice(product.price)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            product.stock > 10
                              ? "success"
                              : product.stock > 0
                              ? "warning"
                              : "destructive"
                          }
                        >
                          {product.stock} عدد
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {product.isFeatured && (
                            <Badge variant="gold" className="text-[10px]">
                              <Star className="mr-0.5 h-2.5 w-2.5" />
                              ویژه
                            </Badge>
                          )}
                          <Badge
                            variant={product.isActive ? "success" : "secondary"}
                          >
                            {product.isActive ? "فعال" : "غیرفعال"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => setSelectedProduct(product)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              مشاهده جزئیات
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                toggleFeatured.mutate(product.id)
                              }
                            >
                              {product.isFeatured ? (
                                <>
                                   <StarOff className="mr-2 h-4 w-4" />
                                   حذف از ویژه
                                </>
                              ) : (
                                <>
                                   <Star className="mr-2 h-4 w-4" />
                                   ویژه کردن
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                approveProduct.mutate(product.id)
                              }
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              تایید
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() =>
                                rejectProduct.mutate(product.id)
                              }
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              رد / غیرفعال کردن
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination
                currentPage={meta.currentPage}
                totalPages={meta.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Detail Dialog */}
      <Dialog
        open={!!selectedProduct}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>جزئیات محصول</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <div className="space-y-4">
              <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
                {selectedProduct.images[0] ? (
                  <Image
                    src={selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {selectedProduct.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedProduct.shortDescription}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">قیمت</p>
                  <p className="text-lg font-bold">
                    {formatPrice(selectedProduct.price)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">موجودی</p>
                  <p className="text-lg font-bold">
                    {selectedProduct.stock} عدد
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">وزن طلا</p>
                  <p className="text-sm">
                    {selectedProduct.goldWeight}g ({selectedProduct.goldPurity}K)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">امتیاز</p>
                  <p className="text-sm flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {selectedProduct.rating.toFixed(1)} (
                    {selectedProduct.reviewCount} نظر)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">فروشگاه</p>
                  <p className="text-sm">{selectedProduct.seller.storeName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">دسته‌بندی</p>
                  <p className="text-sm">{selectedProduct.category.name}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    toggleFeatured.mutate(selectedProduct.id);
                    setSelectedProduct(null);
                  }}
                >
                  {selectedProduct.isFeatured ? (
                    <StarOff className="mr-2 h-4 w-4" />
                  ) : (
                    <Star className="mr-2 h-4 w-4" />
                  )}
                  {selectedProduct.isFeatured ? "حذف از ویژه" : "ویژه کردن"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    approveProduct.mutate(selectedProduct.id);
                    setSelectedProduct(null);
                  }}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  تایید
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
