"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { ApiResponse, PaginatedResponse, PaginationParams } from "@/types/common";
import type { Product } from "@/types/product";
import type { Order, OrderStatus } from "@/types/order";
import type { Review } from "@/types/review";
import type { SellerProfile } from "@/types/seller";

export interface SellerDashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  averageRating: number;
  revenueChange: number;
  ordersChange: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface SellerCustomer {
  id: string;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minPurchase: number;
  usageLimit: number;
  usageCount: number;
  perUserLimit: number;
  isActive: boolean;
  startsAt: string;
  expiresAt: string;
  applicableProducts: string[];
  applicableCategories: string[];
}

export interface ShippingZone {
  id: string;
  name: string;
  methods: ShippingMethod[];
}

export interface ShippingMethod {
  id: string;
  name: string;
  price: number;
  estimatedDays: number;
  isActive: boolean;
}

export interface Settlement {
  id: string;
  amount: number;
  status: "pending" | "processing" | "completed" | "failed";
  bankAccount: string;
  createdAt: string;
  completedAt?: string;
}

export interface GoldInventory {
  totalGrams: number;
  availableGrams: number;
  reservedGrams: number;
  history: GoldInventoryEntry[];
}

export interface GoldInventoryEntry {
  id: string;
  type: "add" | "reserve" | "release" | "sold";
  grams: number;
  orderId?: string;
  note: string;
  createdAt: string;
}

export interface AnalyticsData {
  revenueByDay: RevenueDataPoint[];
  orderCountByDay: { date: string; count: number }[];
  topProducts: { productId: string; name: string; revenue: number; quantity: number; image: string }[];
  goldSalesByGram: number;
  conversionRate: number;
  totalVisitors: number;
}

export interface SellerNotificationPreferences {
  newOrder: boolean;
  orderStatusChange: boolean;
  newReview: boolean;
  lowStock: boolean;
  goldPriceAlert: boolean;
  settlementUpdate: boolean;
  emailNotifications: boolean;
}

const sellerApi = {
  dashboardStats: () =>
    apiClient.get<ApiResponse<SellerDashboardStats>>("/seller/dashboard/stats"),

  revenueChart: (period: string) =>
    apiClient.get<ApiResponse<RevenueDataPoint[]>>(`/seller/dashboard/revenue`, { period }),

  recentOrders: (limit: number) =>
    apiClient.get<PaginatedResponse<Order>>("/seller/orders", { limit, sort: "createdAt", order: "desc" }),

  sellerProfile: () =>
    apiClient.get<ApiResponse<SellerProfile>>("/seller/profile"),

  updateProfile: (data: Partial<SellerProfile>) =>
    apiClient.put<ApiResponse<SellerProfile>>("/seller/profile", data),

  products: (params?: Record<string, string | number | boolean | undefined>) =>
    apiClient.get<PaginatedResponse<Product>>("/seller/products", params),

  createProduct: (data: unknown) =>
    apiClient.post<ApiResponse<Product>>("/seller/products", data),

  updateProduct: (id: string, data: unknown) =>
    apiClient.put<ApiResponse<Product>>(`/seller/products/${id}`, data),

  deleteProduct: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`/seller/products/${id}`),

  updateProductStatus: (id: string, isActive: boolean) =>
    apiClient.patch<ApiResponse<Product>>(`/seller/products/${id}/status`, { isActive }),

  sellerOrders: (params?: Record<string, string | number | boolean | undefined>) =>
    apiClient.get<PaginatedResponse<Order>>("/seller/orders", params),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    apiClient.patch<ApiResponse<Order>>(`/seller/orders/${id}/status`, { status }),

  customers: (params?: Record<string, string | number | boolean | undefined>) =>
    apiClient.get<PaginatedResponse<SellerCustomer>>("/seller/customers", params),

  sellerReviews: (params?: Record<string, string | number | boolean | undefined>) =>
    apiClient.get<PaginatedResponse<Review>>("/seller/reviews", params),

  replyToReview: (reviewId: string, comment: string) =>
    apiClient.post<ApiResponse<Review>>(`/seller/reviews/${reviewId}/reply`, { comment }),

  updateReviewStatus: (reviewId: string, status: string) =>
    apiClient.patch<ApiResponse<Review>>(`/seller/reviews/${reviewId}/status`, { status }),

  coupons: () =>
    apiClient.get<ApiResponse<Coupon[]>>("/seller/coupons"),

  createCoupon: (data: Omit<Coupon, "id" | "usageCount">) =>
    apiClient.post<ApiResponse<Coupon>>("/seller/coupons", data),

  updateCoupon: (id: string, data: Partial<Coupon>) =>
    apiClient.put<ApiResponse<Coupon>>(`/seller/coupons/${id}`, data),

  deleteCoupon: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`/seller/coupons/${id}`),

  shippingZones: () =>
    apiClient.get<ApiResponse<ShippingZone[]>>("/seller/shipping/zones"),

  updateShippingZones: (zones: ShippingZone[]) =>
    apiClient.put<ApiResponse<ShippingZone[]>>("/seller/shipping/zones", { zones }),

  analytics: (period: string) =>
    apiClient.get<ApiResponse<AnalyticsData>>(`/seller/analytics`, { period }),

  goldInventory: () =>
    apiClient.get<ApiResponse<GoldInventory>>("/seller/gold-inventory"),

  addGoldInventory: (data: { grams: number; note: string }) =>
    apiClient.post<ApiResponse<GoldInventoryEntry>>("/seller/gold-inventory/add", data),

  reserveGold: (data: { grams: number; orderId: string; note: string }) =>
    apiClient.post<ApiResponse<GoldInventoryEntry>>("/seller/gold-inventory/reserve", data),

  releaseGold: (data: { grams: number; orderId: string; note: string }) =>
    apiClient.post<ApiResponse<GoldInventoryEntry>>("/seller/gold-inventory/release", data),

  settlements: (params?: PaginationParams) =>
    apiClient.get<PaginatedResponse<Settlement>>("/seller/settlements", params as Record<string, string | number | boolean | undefined>),

  requestSettlement: (data: { amount: number; bankAccountId: string }) =>
    apiClient.post<ApiResponse<Settlement>>("/seller/settlements", data),

  notificationPreferences: () =>
    apiClient.get<ApiResponse<SellerNotificationPreferences>>("/seller/notification-preferences"),

  updateNotificationPreferences: (data: SellerNotificationPreferences) =>
    apiClient.put<ApiResponse<SellerNotificationPreferences>>("/seller/notification-preferences", data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post<ApiResponse<null>>("/seller/change-password", data),
};

export function useSellerDashboardStats() {
  return useQuery({
    queryKey: ["seller", "dashboard", "stats"],
    queryFn: () => sellerApi.dashboardStats(),
  });
}

export function useSellerRevenueChart(period: string) {
  return useQuery({
    queryKey: ["seller", "dashboard", "revenue", period],
    queryFn: () => sellerApi.revenueChart(period),
  });
}

export function useSellerRecentOrders(limit = 5) {
  return useQuery({
    queryKey: ["seller", "dashboard", "recent-orders"],
    queryFn: () => sellerApi.recentOrders(limit),
  });
}

export function useSellerProfile() {
  return useQuery({
    queryKey: ["seller", "profile"],
    queryFn: () => sellerApi.sellerProfile(),
  });
}

export function useUpdateSellerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<SellerProfile>) => sellerApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "profile"] });
    },
  });
}

export function useSellerProducts(params?: Record<string, string | number | boolean | undefined>) {
  return useQuery({
    queryKey: ["seller", "products", params],
    queryFn: () => sellerApi.products(params),
  });
}

export function useCreateSellerProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => sellerApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    },
  });
}

export function useUpdateSellerProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      sellerApi.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    },
  });
}

export function useDeleteSellerProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sellerApi.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    },
  });
}

export function useUpdateSellerProductStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      sellerApi.updateProductStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    },
  });
}

export function useSellerOrders(params?: Record<string, string | number | boolean | undefined>) {
  return useQuery({
    queryKey: ["seller", "orders", params],
    queryFn: () => sellerApi.sellerOrders(params),
  });
}

export function useUpdateSellerOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      sellerApi.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "orders"] });
    },
  });
}

export function useSellerCustomers(params?: Record<string, string | number | boolean | undefined>) {
  return useQuery({
    queryKey: ["seller", "customers", params],
    queryFn: () => sellerApi.customers(params),
  });
}

export function useSellerReviews(params?: Record<string, string | number | boolean | undefined>) {
  return useQuery({
    queryKey: ["seller", "reviews", params],
    queryFn: () => sellerApi.sellerReviews(params),
  });
}

export function useReplyToReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, comment }: { reviewId: string; comment: string }) =>
      sellerApi.replyToReview(reviewId, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "reviews"] });
    },
  });
}

export function useUpdateReviewStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, status }: { reviewId: string; status: string }) =>
      sellerApi.updateReviewStatus(reviewId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "reviews"] });
    },
  });
}

export function useSellerCoupons() {
  return useQuery({
    queryKey: ["seller", "coupons"],
    queryFn: () => sellerApi.coupons(),
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Coupon, "id" | "usageCount">) => sellerApi.createCoupon(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "coupons"] });
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Coupon> }) =>
      sellerApi.updateCoupon(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "coupons"] });
    },
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sellerApi.deleteCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "coupons"] });
    },
  });
}

export function useShippingZones() {
  return useQuery({
    queryKey: ["seller", "shipping", "zones"],
    queryFn: () => sellerApi.shippingZones(),
  });
}

export function useUpdateShippingZones() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (zones: ShippingZone[]) => sellerApi.updateShippingZones(zones),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "shipping"] });
    },
  });
}

export function useSellerAnalytics(period: string) {
  return useQuery({
    queryKey: ["seller", "analytics", period],
    queryFn: () => sellerApi.analytics(period),
  });
}

export function useGoldInventory() {
  return useQuery({
    queryKey: ["seller", "gold-inventory"],
    queryFn: () => sellerApi.goldInventory(),
  });
}

export function useAddGoldInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { grams: number; note: string }) => sellerApi.addGoldInventory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "gold-inventory"] });
    },
  });
}

export function useReserveGold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { grams: number; orderId: string; note: string }) =>
      sellerApi.reserveGold(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "gold-inventory"] });
    },
  });
}

export function useReleaseGold() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { grams: number; orderId: string; note: string }) =>
      sellerApi.releaseGold(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "gold-inventory"] });
    },
  });
}

export function useSettlements(params?: PaginationParams) {
  return useQuery({
    queryKey: ["seller", "settlements", params],
    queryFn: () => sellerApi.settlements(params),
  });
}

export function useRequestSettlement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { amount: number; bankAccountId: string }) =>
      sellerApi.requestSettlement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "settlements"] });
    },
  });
}

export function useSellerNotificationPreferences() {
  return useQuery({
    queryKey: ["seller", "notification-preferences"],
    queryFn: () => sellerApi.notificationPreferences(),
  });
}

export function useUpdateSellerNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SellerNotificationPreferences) =>
      sellerApi.updateNotificationPreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller", "notification-preferences"] });
    },
  });
}

export function useSellerChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      sellerApi.changePassword(data),
  });
}
