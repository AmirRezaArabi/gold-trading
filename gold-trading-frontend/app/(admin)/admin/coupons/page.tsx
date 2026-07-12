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
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pagination } from "@/components/common/pagination";
import {
  Search,
  MoreHorizontal,
  Ticket,
  Plus,
  Edit,
  Trash2,
  Copy,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  BarChart3,
  Percent,
  DollarSign,
} from "lucide-react";
import type { ApiResponse } from "@/types/common";

interface Coupon {
  id: string;
  code: string;
  description: string;
  type: "percentage" | "fixed";
  value: number;
  minPurchase: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

const mockCoupons: Coupon[] = [
  {
    id: "1",
    code: "WELCOME10",
    description: "10% off first purchase",
    type: "percentage",
    value: 10,
    minPurchase: 50,
    maxUses: 1000,
    usedCount: 342,
    expiresAt: "2024-12-31T23:59:59Z",
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    code: "GOLD25",
    description: "$25 off orders over $200",
    type: "fixed",
    value: 25,
    minPurchase: 200,
    maxUses: 500,
    usedCount: 189,
    expiresAt: "2024-06-30T23:59:59Z",
    isActive: true,
    createdAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "3",
    code: "HOLIDAY2023",
    description: "15% off holiday sale",
    type: "percentage",
    value: 15,
    minPurchase: 100,
    maxUses: 2000,
    usedCount: 2000,
    expiresAt: "2024-01-01T00:00:00Z",
    isActive: false,
    createdAt: "2023-11-01T00:00:00Z",
  },
  {
    id: "4",
    code: "VIP50",
    description: "$50 off for VIP members",
    type: "fixed",
    value: 50,
    minPurchase: 500,
    maxUses: 100,
    usedCount: 67,
    expiresAt: "2024-12-31T23:59:59Z",
    isActive: true,
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "5",
    code: "SPRING15",
    description: "15% off spring collection",
    type: "percentage",
    value: 15,
    minPurchase: 75,
    maxUses: 300,
    usedCount: 45,
    expiresAt: "2024-06-01T23:59:59Z",
    isActive: true,
    createdAt: "2024-03-01T00:00:00Z",
  },
];

export default function AdminCouponsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("platform");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    type: "percentage" as "percentage" | "fixed",
    value: "",
    minPurchase: "",
    maxUses: "",
    expiresAt: "",
  });

  const filteredCoupons = mockCoupons.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      code: "",
      description: "",
      type: "percentage",
      value: "",
      minPurchase: "",
      maxUses: "",
      expiresAt: "",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Coupon Management</h1>
          <p className="text-muted-foreground">
            Create and manage discount coupons for the platform.
          </p>
        </div>
        <Button onClick={() => { resetForm(); setCreateOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Coupons</p>
                <p className="text-xl font-bold">{mockCoupons.length}</p>
              </div>
              <Ticket className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-xl font-bold text-emerald-600">
                  {mockCoupons.filter((c) => c.isActive).length}
                </p>
              </div>
              <CheckCircle className="h-5 w-5 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Expired</p>
                <p className="text-xl font-bold text-red-600">
                  {
                    mockCoupons.filter(
                      (c) => new Date(c.expiresAt) < new Date()
                    ).length
                  }
                </p>
              </div>
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Used</p>
                <p className="text-xl font-bold">
                  {mockCoupons.reduce((sum, c) => sum + c.usedCount, 0)}
                </p>
              </div>
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="platform">Platform Coupons</TabsTrigger>
          <TabsTrigger value="seller">Seller Coupons</TabsTrigger>
        </TabsList>

        <TabsContent value="platform" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Platform Coupons</CardTitle>
                  <CardDescription>
                    Coupons applicable to all stores
                  </CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search coupons..."
                    className="pl-9 sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Min Purchase</TableHead>
                      <TableHead>Usage</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCoupons.map((coupon) => {
                      const isExpired =
                        new Date(coupon.expiresAt) < new Date();
                      const isMaxed =
                        coupon.usedCount >= coupon.maxUses;
                      return (
                        <TableRow key={coupon.id}>
                          <TableCell>
                            <div>
                              <p className="font-mono text-sm font-bold">
                                {coupon.code}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {coupon.description}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1">
                              {coupon.type === "percentage" ? (
                                <Percent className="h-3 w-3" />
                              ) : (
                                <DollarSign className="h-3 w-3" />
                              )}
                              {coupon.type === "percentage"
                                ? "Percentage"
                                : "Fixed"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {coupon.type === "percentage"
                              ? `${coupon.value}%`
                              : formatPrice(coupon.value)}
                          </TableCell>
                          <TableCell>
                            {formatPrice(coupon.minPurchase)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full bg-primary"
                                  style={{
                                    width: `${Math.min(
                                      (coupon.usedCount / coupon.maxUses) *
                                        100,
                                      100
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {coupon.usedCount}/{coupon.maxUses}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(coupon.expiresAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {isExpired ? (
                              <Badge variant="secondary">Expired</Badge>
                            ) : isMaxed ? (
                              <Badge variant="secondary">Maxed Out</Badge>
                            ) : coupon.isActive ? (
                              <Badge variant="success">Active</Badge>
                            ) : (
                              <Badge variant="outline">Inactive</Badge>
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
                                  onClick={() => {
                                    navigator.clipboard.writeText(coupon.code);
                                    toast({ title: "Coupon code copied" });
                                  }}
                                >
                                  <Copy className="mr-2 h-4 w-4" />
                                  Copy Code
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedCoupon(coupon);
                                    setFormData({
                                      code: coupon.code,
                                      description: coupon.description,
                                      type: coupon.type,
                                      value: String(coupon.value),
                                      minPurchase: String(coupon.minPurchase),
                                      maxUses: String(coupon.maxUses),
                                      expiresAt: coupon.expiresAt.split("T")[0],
                                    });
                                    setEditOpen(true);
                                  }}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {filteredCoupons.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  No coupons found.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seller" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Seller Coupons</CardTitle>
              <CardDescription>
                Overview of coupons created by sellers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="py-12 text-center text-muted-foreground">
                <Ticket className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Seller coupons management coming soon.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Coupon Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Coupon</DialogTitle>
            <DialogDescription>
              Create a new platform-wide discount coupon.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Coupon Code</Label>
              <Input
                placeholder="e.g. SPRING25"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                placeholder="e.g. 25% off spring collection"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) =>
                    setFormData({
                      ...formData,
                      type: v as "percentage" | "fixed",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.value}
                  onChange={(e) =>
                    setFormData({ ...formData, value: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Purchase ($)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.minPurchase}
                  onChange={(e) =>
                    setFormData({ ...formData, minPurchase: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Max Uses</Label>
                <Input
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={formData.maxUses}
                  onChange={(e) =>
                    setFormData({ ...formData, maxUses: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <Input
                type="date"
                value={formData.expiresAt}
                onChange={(e) =>
                  setFormData({ ...formData, expiresAt: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!formData.code || !formData.value) {
                  toast({
                    title: "Please fill in all required fields",
                    variant: "destructive",
                  });
                  return;
                }
                toast({ title: "Coupon created successfully" });
                setCreateOpen(false);
                resetForm();
              }}
            >
              Create Coupon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Coupon Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
            <DialogDescription>
              Edit coupon {selectedCoupon?.code}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Coupon Code</Label>
              <Input
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) =>
                    setFormData({
                      ...formData,
                      type: v as "percentage" | "fixed",
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.value}
                  onChange={(e) =>
                    setFormData({ ...formData, value: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Purchase ($)</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.minPurchase}
                  onChange={(e) =>
                    setFormData({ ...formData, minPurchase: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Max Uses</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.maxUses}
                  onChange={(e) =>
                    setFormData({ ...formData, maxUses: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Expiry Date</Label>
              <Input
                type="date"
                value={formData.expiresAt}
                onChange={(e) =>
                  setFormData({ ...formData, expiresAt: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({ title: "Coupon updated successfully" });
                setEditOpen(false);
                setSelectedCoupon(null);
                resetForm();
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
