"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { cn, formatPrice } from "@/lib/utils";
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
import { getInitials } from "@/lib/utils";
import {
  Search,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  UserCheck,
  UserX,
  Download,
  Filter,
  ChevronDown,
  Edit,
  Mail,
  Ban,
  CheckCircle,
  Eye,
  X,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { User } from "@/types/user";

interface UsersResponse {
  data: User[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editRoleOpen, setEditRoleOpen] = useState(false);
  const [newRole, setNewRole] = useState<string>("");

  const { data: usersData, isLoading } = useQuery({
    queryKey: ["admin", "users", page, search, roleFilter, verifiedFilter],
    queryFn: async () => {
      const params: Record<string, string | number | boolean | undefined> = {
        page,
        limit: 10,
      };
      if (search) params.search = search;
      if (roleFilter !== "all") params.role = roleFilter;
      if (verifiedFilter !== "all") params.verified = verifiedFilter === "true";
      const response = await apiClient.get<UsersResponse>("/admin/users", params);
      return response;
    },
  });

  const updateUserRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      return apiClient.put<ApiResponse<User>>(`/admin/users/${userId}/role`, {
        role,
      });
    },
    onSuccess: () => {
      toast({ title: "نقش کاربر با موفقیت بروزرسانی شد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      setEditRoleOpen(false);
      setSelectedUser(null);
    },
    onError: () => {
      toast({ title: "خطا در بروزرسانی نقش کاربر", variant: "destructive" });
    },
  });

  const toggleUserVerification = useMutation({
    mutationFn: async (userId: string) => {
      return apiClient.post<ApiResponse<User>>(
        `/admin/users/${userId}/verify`
      );
    },
    onSuccess: () => {
      toast({ title: "وضعیت تایید کاربر تغییر کرد" });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: () => {
      toast({ title: "خطا در تغییر وضعیت تایید", variant: "destructive" });
    },
  });

  const users = usersData?.data || [];
  const meta = usersData?.meta || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
          <p className="text-muted-foreground">
            مدیریت کاربران، نقش‌ها و وضعیت تایید.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          خروجی کاربران
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>کاربران</CardTitle>
              <CardDescription>
                {meta.totalItems} کاربر ثبت نام شده
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="جستجوی کاربران..."
                  className="pl-9 sm:w-64"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <Select
                value={roleFilter}
                onValueChange={(value) => {
                  setRoleFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-32">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="نقش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه نقش‌ها</SelectItem>
                  <SelectItem value="customer">مشتری</SelectItem>
                  <SelectItem value="seller">فروشنده</SelectItem>
                  <SelectItem value="admin">مدیر</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={verifiedFilter}
                onValueChange={(value) => {
                  setVerifiedFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-36">
                  <SelectValue placeholder="تایید شده" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="true">تایید شده</SelectItem>
                  <SelectItem value="false">تایید نشده</SelectItem>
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
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              کاربری مطابق معیارهای شما یافت نشد.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>کاربر</TableHead>
                    <TableHead>نقش</TableHead>
                    <TableHead>تایید شده</TableHead>
                    <TableHead>تاریخ عضویت</TableHead>
                    <TableHead className="text-right">عملیات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar || undefined} />
                            <AvatarFallback className="text-xs">
                              {getInitials(`${user.firstName} ${user.lastName}`)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            user.role === "admin"
                              ? "destructive"
                              : user.role === "seller"
                              ? "gold"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {user.role === "admin" && (
                            <Shield className="mr-1 h-3 w-3" />
                          )}
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.isVerified ? (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle className="h-3 w-3" />
                            تایید شده
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1">
                            <X className="h-3 w-3" />
                            تایید نشده
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => setSelectedUser(user)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              مشاهده جزئیات
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedUser(user);
                                setNewRole(user.role);
                                setEditRoleOpen(true);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              ویرایش نقش
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                toggleUserVerification.mutate(user.id)
                              }
                            >
                              <ShieldCheck className="mr-2 h-4 w-4" />
                              {user.isVerified
                                ? "لغو تایید"
                                : "تایید"}{" "}
                              کاربر
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Ban className="mr-2 h-4 w-4" />
                              غیرفعال کردن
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

      {/* User Detail Dialog */}
      <Dialog
        open={!!selectedUser && !editRoleOpen}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>جزئیات کاربر</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedUser.avatar || undefined} />
                  <AvatarFallback className="text-lg">
                    {getInitials(
                      `${selectedUser.firstName} ${selectedUser.lastName}`
                    )}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-semibold">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">تلفن</p>
                  <p className="text-sm">{selectedUser.phone || "نامشخص"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">نقش</p>
                  <Badge variant="secondary" className="capitalize">
                    {selectedUser.role}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تایید شده</p>
                  <Badge
                    variant={selectedUser.isVerified ? "success" : "outline"}
                  >
                    {selectedUser.isVerified ? "بله" : "خیر"}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">تاریخ عضویت</p>
                  <p className="text-sm">
                    {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setEditRoleOpen(true)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  ویرایش نقش
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    toggleUserVerification.mutate(selectedUser.id)
                  }
                >
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  {selectedUser.isVerified ? "لغو تایید" : "تایید"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog
        open={editRoleOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditRoleOpen(false);
            setSelectedUser(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>ویرایش نقش کاربر</DialogTitle>
            <DialogDescription>
              تغییر نقش برای {selectedUser?.firstName}{" "}
              {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>نقش</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger>
                  <SelectValue placeholder="انتخاب نقش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">مشتری</SelectItem>
                  <SelectItem value="seller">فروشنده</SelectItem>
                  <SelectItem value="admin">مدیر</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditRoleOpen(false);
                setSelectedUser(null);
              }}
            >
              لغو
            </Button>
            <Button
              onClick={() => {
                if (selectedUser && newRole) {
                  updateUserRole.mutate({
                    userId: selectedUser.id,
                    role: newRole,
                  });
                }
              }}
              disabled={updateUserRole.isPending}
            >
              {updateUserRole.isPending ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
