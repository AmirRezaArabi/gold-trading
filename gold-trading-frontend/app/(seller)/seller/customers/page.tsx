"use client";

import { useState } from "react";
import { useSellerCustomers } from "@/hooks/use-seller-dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils";
import { Search, Users, Download } from "lucide-react";

export default function SellerCustomersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const params: Record<string, string | number | boolean | undefined> = {
    page,
    limit: 20,
  };
  if (search) params.q = search;

  const { data, isLoading } = useSellerCustomers(params);
  const customers = data?.data || [];
  const meta = data?.meta;

  const handleExportCSV = () => {
    if (!customers.length) return;
    const headers = ["Name", "Email", "Total Orders", "Total Spent", "Last Order"];
    const rows = customers.map((c) => [
      c.name,
      c.email,
      c.totalOrders.toString(),
      c.totalSpent.toFixed(2),
      new Date(c.lastOrderDate).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Seller" }, { label: "Customers" }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">Customers who purchased from your store.</p>
        </div>
        <Button variant="outline" onClick={handleExportCSV} disabled={customers.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          className="pl-9"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-xl border bg-card p-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-12 w-12" />}
          title="No customers found"
          description="Customers will appear here once they order from your store."
        />
      ) : (
        <>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="p-3 text-left font-medium">Customer</th>
                      <th className="hidden p-3 text-left font-medium sm:table-cell">Email</th>
                      <th className="p-3 text-left font-medium">Orders</th>
                      <th className="p-3 text-left font-medium">Total Spent</th>
                      <th className="hidden p-3 text-left font-medium md:table-cell">Last Order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id} className="border-b last:border-b-0 hover:bg-muted/30">
                        <td className="p-3 font-medium">{customer.name}</td>
                        <td className="hidden p-3 text-muted-foreground sm:table-cell">{customer.email}</td>
                        <td className="p-3">{customer.totalOrders}</td>
                        <td className="p-3 font-semibold">{formatPrice(customer.totalSpent)}</td>
                        <td className="hidden p-3 text-muted-foreground md:table-cell">
                          {new Date(customer.lastOrderDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          {meta && meta.totalPages > 1 && (
            <Pagination currentPage={meta.currentPage} totalPages={meta.totalPages} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
}
