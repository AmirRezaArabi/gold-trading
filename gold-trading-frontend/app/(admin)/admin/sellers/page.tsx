"use client";

import { useState } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  Store,
  Star,
  ShieldCheck,
  Eye,
  Edit,
  Ban,
  CheckCircle,
  Package,
  DollarSign,
  Download,
  Filter,
  Users,
  X,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { Store as StoreType } from "@/types/seller";

interface SellersResponse {
  data: StoreType[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export default function AdminSellersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedStore, setSelectedStore] = useState<StoreType | null>(null);
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [commissionRate, setCommissionRate] = useState("10");

  const { data: sellersData, isLoading } = useQuery({
    queryKey: ["admin", "sellers", page, search, statusFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 10,
      };
      if (search) params.search = search;
      if (statusFilter !== "all") params.verified = statusFilter === "verified";
      const response = await apiClient.get<SellersResponse>(
        "/admin/sellers",
        params
      );
      return response;
    },
  });

  const verifySeller = useMutation({
    mutationFn: async (storeId: string) => {
      return apiClient.post<ApiResponse<StoreType>>(
        `/admin/sellers/${storeId}/verify`
      );
    },
    onSuccess: () => {
      toast({ title: "Seller verification updated" });
      queryClient.invalidateQueries({ queryKey: ["admin", "sellers"] });
    },
    onError: () => {
      toast({ title: "Failed to update seller", variant: "destructive" });
    },
  });

  const suspendSeller = useMutation({
    mutationFn: async (storeId: string) => {
      return apiClient.post<ApiResponse<StoreType>>(
        `/admin/sellers/${storeId}/suspend`
      );
    },
    onSuccess: () => {
      toast({ title: "Seller status updated" });
      queryClient.invalidateQueries({ queryKey: ["admin", "sellers"] });
    },
    onError: () => {
      toast({ title: "Failed to update seller", variant: "destructive" });
    },
  });

  const sellers = sellersData?.data || [];
  const meta = sellersData?.meta || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Seller Management</h1>
          <p className="text-muted-foreground">
            Manage sellers, stores, and verification status.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Sellers
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Sellers</p>
                <p className="text-2xl font-bold">{meta.totalItems}</p>
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <Store className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Verified Sellers
                </p>
                <p className="text-2xl font-bold">
                  {sellers.filter((s) => s.isVerified).length}
                </p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Pending Verification
                </p>
                <p className="text-2xl font-bold">
                  {sellers.filter((s) => !s.isVerified).length}
                </p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-3">
                <Users className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Sellers</CardTitle>
              <CardDescription>
                Manage all sellers on the platform
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search sellers..."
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
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="unverified">Unverified</SelectItem>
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
          ) : sellers.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No sellers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Store</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sellers.map((seller) => (
                    <TableRow key={seller.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={seller.logo || undefined} />
                            <AvatarFallback className="text-xs bg-primary/10">
                              {seller.name[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">
                              {seller.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {seller.location || "N/A"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Package className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="text-sm">{seller.productCount}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-sm">
                            {seller.rating > 0 ? seller.rating.toFixed(1) : "N/A"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">
                          {formatPrice(0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {seller.isVerified ? (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="gap-1">
                            <X className="h-3 w-3" />
                            Pending
                          </Badge>
                        )}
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
                              onClick={() => setSelectedStore(seller)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                verifySeller.mutate(seller.id)
                              }
                            >
                              <ShieldCheck className="mr-2 h-4 w-4" />
                              {seller.isVerified
                                ? "Remove Verification"
                                : "Verify Seller"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStore(seller);
                                setCommissionRate("10");
                                setCommissionOpen(true);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Commission Settings
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => suspendSeller.mutate(seller.id)}
                            >
                              <Ban className="mr-2 h-4 w-4" />
                              Suspend Store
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

      {/* Store Detail Dialog */}
      <Dialog
        open={!!selectedStore && !commissionOpen}
        onOpenChange={(open) => {
          if (!open) setSelectedStore(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Store Details</DialogTitle>
          </DialogHeader>
          {selectedStore && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={selectedStore.logo || undefined} />
                  <AvatarFallback className="text-lg">
                    {selectedStore.name[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold">
                    {selectedStore.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedStore.location || "Location not set"}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Products</p>
                  <p className="text-lg font-semibold">
                    {selectedStore.productCount}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Rating</p>
                  <p className="text-lg font-semibold flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {selectedStore.rating > 0
                      ? selectedStore.rating.toFixed(1)
                      : "N/A"}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Reviews</p>
                  <p className="text-lg font-semibold">
                    {selectedStore.reviewCount}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge
                    variant={selectedStore.isVerified ? "success" : "warning"}
                  >
                    {selectedStore.isVerified ? "Verified" : "Pending"}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Description</p>
                <p className="text-sm">
                  {selectedStore.description || "No description provided."}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => verifySeller.mutate(selectedStore.id)}
                >
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  {selectedStore.isVerified ? "Unverify" : "Verify"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setCommissionRate("10");
                    setCommissionOpen(true);
                  }}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Commission
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Commission Settings Dialog */}
      <Dialog
        open={commissionOpen}
        onOpenChange={(open) => {
          if (!open) {
            setCommissionOpen(false);
            setSelectedStore(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Commission Settings</DialogTitle>
            <DialogDescription>
              Set the commission rate for {selectedStore?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                min="0"
                max="50"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Platform will take this percentage from each sale.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCommissionOpen(false);
                setSelectedStore(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({ title: "Commission rate updated" });
                setCommissionOpen(false);
                setSelectedStore(null);
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
