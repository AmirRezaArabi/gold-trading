"use client";

import { useState } from "react";
import {
  useSellerOrders,
  useUpdateSellerOrderStatus,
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  MoreHorizontal,
  Eye,
  Truck,
  CheckCircle,
  XCircle,
  Package,
  Printer,
} from "lucide-react";
import type { Order, OrderStatus } from "@/types/order";

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  confirmed: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  processing: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  shipped: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  cancelled: "bg-red-500/15 text-red-700 dark:text-red-400",
  returned: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
  refunded: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
};

const tabFilters: Record<string, string | undefined> = {
  all: undefined,
  new: "pending",
  processing: "processing",
  shipped: "shipped",
  delivered: "delivered",
};

export default function SellerOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    limit: 10,
    sort: "createdAt",
    order: "desc",
  };
  if (tabFilters[tab]) params.status = tabFilters[tab];
  if (search) params.q = search;

  const { data, isLoading } = useSellerOrders(params);
  const updateStatus = useUpdateSellerOrderStatus();
  const { toast } = useToast();

  const orders = data?.data || [];
  const meta = data?.meta;

  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ id: orderId, status });
      toast({ title: `Order status updated to ${status}` });
      setDetailOpen(false);
    } catch {
      toast({ title: "Failed to update status", variant: "destructive" });
    }
  };

  const handlePrintInvoice = (order: Order) => {
    const printContent = `
      <html><head><title>Invoice #${order.orderNumber}</title>
      <style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}</style>
      </head><body>
      <h1>Invoice #${order.orderNumber}</h1>
      <p>Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
      <p>Status: ${order.status}</p>
      <table><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>
      ${order.items.map((item) => `<tr><td>${item.product.name}</td><td>${item.quantity}</td><td>${formatPrice(item.price)}</td><td>${formatPrice(item.total)}</td></tr>`).join("")}
      </tbody></table>
      <p><strong>Subtotal: ${formatPrice(order.subtotal)}</strong></p>
      <p>Shipping: ${formatPrice(order.shippingCost)}</p>
      <p>Tax: ${formatPrice(order.tax)}</p>
      ${order.discount > 0 ? `<p>Discount: -${formatPrice(order.discount)}</p>` : ""}
      <p><strong>Total: ${formatPrice(order.total)}</strong></p>
      <hr/>
      <h3>Shipping Address</h3>
      <p>${order.shippingAddress.firstName} ${order.shippingAddress.lastName}</p>
      <p>${order.shippingAddress.street}</p>
      <p>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</p>
      <p>${order.shippingAddress.country}</p>
      </body></html>
    `;
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(printContent);
      win.document.close();
      win.print();
    }
  };

  const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: "confirmed",
    confirmed: "processing",
    processing: "shipped",
    shipped: "delivered",
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Orders" }]} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground">Manage and fulfill customer orders.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            className="pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="processing">Processing</TabsTrigger>
          <TabsTrigger value="shipped">Shipped</TabsTrigger>
          <TabsTrigger value="delivered">Delivered</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              icon={<Package className="h-12 w-12" />}
              title="No orders found"
              description="There are no orders matching your filters."
            />
          ) : (
            <>
              <div className="rounded-xl border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="p-3 text-left font-medium">Order #</th>
                      <th className="p-3 text-left font-medium">Customer</th>
                      <th className="hidden p-3 text-left font-medium md:table-cell">Items</th>
                      <th className="p-3 text-left font-medium">Total</th>
                      <th className="p-3 text-left font-medium">Status</th>
                      <th className="hidden p-3 text-left font-medium sm:table-cell">Date</th>
                      <th className="p-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-b last:border-b-0 hover:bg-muted/30">
                        <td className="p-3 font-medium">#{order.orderNumber}</td>
                        <td className="p-3">
                          <p className="font-medium">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
                          <p className="text-xs text-muted-foreground">{order.shippingAddress.city}</p>
                        </td>
                        <td className="hidden p-3 md:table-cell">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</td>
                        <td className="p-3 font-semibold">{formatPrice(order.total)}</td>
                        <td className="p-3">
                          <Badge variant="outline" className={cn("text-xs", statusColors[order.status])}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="hidden p-3 text-muted-foreground sm:table-cell">
                          {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </td>
                        <td className="p-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => { setSelectedOrder(order); setDetailOpen(true); }}>
                                <Eye className="mr-2 h-4 w-4" /> View Details
                              </DropdownMenuItem>
                              {nextStatusMap[order.status] && (
                                <DropdownMenuItem onClick={() => handleStatusUpdate(order.id, nextStatusMap[order.status]!)}>
                                  {order.status === "pending" && <CheckCircle className="mr-2 h-4 w-4" />}
                                  {order.status === "processing" && <Truck className="mr-2 h-4 w-4" />}
                                  {order.status === "shipped" && <CheckCircle className="mr-2 h-4 w-4" />}
                                  {order.status === "confirmed" && <Package className="mr-2 h-4 w-4" />}
                                  Mark as {nextStatusMap[order.status]?.charAt(0).toUpperCase()}{nextStatusMap[order.status]?.slice(1)}
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handlePrintInvoice(order)}>
                                <Printer className="mr-2 h-4 w-4" /> Print Invoice
                              </DropdownMenuItem>
                              {order.status !== "cancelled" && order.status !== "delivered" && (
                                <DropdownMenuItem className="text-destructive" onClick={() => handleStatusUpdate(order.id, "cancelled")}>
                                  <XCircle className="mr-2 h-4 w-4" /> Cancel Order
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {meta && meta.totalPages > 1 && (
                <div className="mt-4">
                  <Pagination currentPage={meta.currentPage} totalPages={meta.totalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order #{selectedOrder.orderNumber}</DialogTitle>
                <DialogDescription>
                  Placed on {new Date(selectedOrder.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant="outline" className={cn(statusColors[selectedOrder.status])}>
                    {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                  </Badge>
                </div>

                <div>
                  <h4 className="mb-2 text-sm font-medium">Items</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                          {item.product.image ? (
                            <img src={item.product.image} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center"><Package className="h-4 w-4 text-muted-foreground" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold">{formatPrice(item.total)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{formatPrice(selectedOrder.shippingCost)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatPrice(selectedOrder.tax)}</span></div>
                  {selectedOrder.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatPrice(selectedOrder.discount)}</span></div>}
                  <Separator />
                  <div className="flex justify-between text-base font-bold"><span>Total</span><span>{formatPrice(selectedOrder.total)}</span></div>
                </div>

                <div>
                  <h4 className="mb-1 text-sm font-medium">Shipping Address</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}<br />
                    {selectedOrder.shippingAddress.street}<br />
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}<br />
                    {selectedOrder.shippingAddress.country}
                  </p>
                </div>
              </div>
              <DialogFooter className="flex-row gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => handlePrintInvoice(selectedOrder)}>
                  <Printer className="mr-2 h-4 w-4" /> Print Invoice
                </Button>
                {nextStatusMap[selectedOrder.status] && (
                  <Button onClick={() => handleStatusUpdate(selectedOrder.id, nextStatusMap[selectedOrder.status]!)}>
                    Mark as {nextStatusMap[selectedOrder.status]?.charAt(0).toUpperCase()}{nextStatusMap[selectedOrder.status]?.slice(1)}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
