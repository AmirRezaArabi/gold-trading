"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { useGoldPrice } from "@/hooks/use-gold";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, formatGoldWeight } from "@/lib/utils";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/common/pagination";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Download,
  Activity,
  ShoppingCart,
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  Edit,
} from "lucide-react";
import type { ApiResponse, PaginatedResponse } from "@/types/common";
import type { GoldPrice, GoldWalletTransaction } from "@/types/gold";

interface PriceHistoryResponse {
  data: GoldWalletTransaction[];
  meta: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

interface InventoryItem {
  sellerId: string;
  sellerName: string;
  totalWeight: number;
  totalValue: number;
  productCount: number;
}

const mockInventory: InventoryItem[] = [
  { sellerId: "1", sellerName: "Gold Heaven", totalWeight: 245.8, totalValue: 16834, productCount: 34 },
  { sellerId: "2", sellerName: "Royal Gold Store", totalWeight: 189.2, totalValue: 12962, productCount: 28 },
  { sellerId: "3", sellerName: "Bullion Direct", totalWeight: 567.1, totalValue: 38827, productCount: 45 },
  { sellerId: "4", sellerName: "City Gold Dealers", totalWeight: 123.5, totalValue: 8462, productCount: 18 },
  { sellerId: "5", sellerName: "Precious Metals Co", totalWeight: 312.7, totalValue: 21422, productCount: 31 },
];

function PriceChangeDisplay({
  value,
  percent,
}: {
  value: number;
  percent: number;
}) {
  const isUp = value >= 0;
  return (
    <div
      className={`flex items-center gap-1.5 text-sm font-medium ${
        isUp ? "text-emerald-600" : "text-red-600"
      }`}
    >
      {isUp ? (
        <TrendingUp className="h-4 w-4" />
      ) : (
        <TrendingDown className="h-4 w-4" />
      )}
      <span>
        {isUp ? "+" : ""}
        {formatPrice(Math.abs(value))}
      </span>
      <span className="text-xs">
        ({isUp ? "+" : ""}
        {percent.toFixed(2)}%)
      </span>
    </div>
  );
}

export default function AdminGoldPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: goldPriceResponse, isLoading: priceLoading } = useGoldPrice();
  const goldPrice = goldPriceResponse?.data;
  const [updateOpen, setUpdateOpen] = useState(false);
  const [newBuyPrice, setNewBuyPrice] = useState("");
  const [newSellPrice, setNewSellPrice] = useState("");
  const [priceSource, setPriceSource] = useState("admin");
  const [priceNotes, setPriceNotes] = useState("");
  const [historyPage, setHistoryPage] = useState(1);

  const { data: priceHistory, isLoading: historyLoading } = useQuery({
    queryKey: ["admin", "gold", "history", historyPage],
    queryFn: async () => {
      const response = await apiClient.get<PriceHistoryResponse>(
        "/admin/gold/history",
        { page: historyPage, limit: 10 }
      );
      return response;
    },
  });

  const updatePrice = useMutation({
    mutationFn: async (data: {
      buyPrice: number;
      sellPrice: number;
      source: string;
      notes: string;
    }) => {
      return apiClient.post<ApiResponse<GoldPrice>>(
        "/admin/gold/price",
        data
      );
    },
    onSuccess: () => {
      toast({ title: "Gold price updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["gold", "price"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "gold", "history"] });
      setUpdateOpen(false);
      setNewBuyPrice("");
      setNewSellPrice("");
      setPriceNotes("");
    },
    onError: () => {
      toast({ title: "Failed to update gold price", variant: "destructive" });
    },
  });

  const currentBuy = goldPrice?.buyPrice || 68.5;
  const currentSell = goldPrice?.sellPrice || 67.2;
  const change24h = goldPrice?.change24h || 0;
  const changePercent = goldPrice?.changePercent24h || 0;
  const high24h = goldPrice?.high24h || 69.2;
  const low24h = goldPrice?.low24h || 67.8;
  const totalInventory = mockInventory.reduce((sum, i) => sum + i.totalWeight, 0);
  const totalValue = mockInventory.reduce((sum, i) => sum + i.totalValue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Gold Price Management</h1>
          <p className="text-muted-foreground">
            Monitor and manage gold prices across the platform.
          </p>
        </div>
        <Button onClick={() => {
          setNewBuyPrice(String(currentBuy));
          setNewSellPrice(String(currentSell));
          setUpdateOpen(true);
        }}>
          <Edit className="mr-2 h-4 w-4" />
          Update Price
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-gold" />
              Current Gold Price
            </CardTitle>
            <CardDescription>Real-time gold price display</CardDescription>
          </CardHeader>
          <CardContent>
            {priceLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-20 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-gold/10 p-6">
                  <p className="text-sm text-muted-foreground">
                    Buy Price (per gram)
                  </p>
                  <p className="mt-1 text-4xl font-bold text-gold-dark">
                    {formatPrice(currentBuy)}
                  </p>
                  <PriceChangeDisplay value={change24h} percent={changePercent} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">
                      Sell Price
                    </p>
                    <p className="text-lg font-semibold">
                      {formatPrice(currentSell)}
                    </p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">24h High</p>
                    <p className="text-lg font-semibold text-emerald-600">
                      {formatPrice(high24h)}
                    </p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-xs text-muted-foreground">24h Low</p>
                    <p className="text-lg font-semibold text-red-600">
                      {formatPrice(low24h)}
                    </p>
                  </div>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    Spread (Buy - Sell)
                  </p>
                  <p className="text-sm font-medium">
                    {formatPrice(currentBuy - currentSell)} (
                    {((currentBuy - currentSell) / currentBuy * 100).toFixed(2)}
                    %)
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4" />
                Trading Volume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">
                    Total Inventory
                  </p>
                  <p className="text-xl font-bold">
                    {formatGoldWeight(totalInventory)}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">Total Value</p>
                  <p className="text-xl font-bold">
                    {formatPrice(totalValue)}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground">
                    Active Sellers
                  </p>
                  <p className="text-xl font-bold">{mockInventory.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "Gold Bought Today", value: "12.5g", trend: "up" },
                  { label: "Gold Sold Today", value: "8.3g", trend: "down" },
                  { label: "Pending Trades", value: "4", trend: "neutral" },
                  { label: "Last Updated", value: "2 min ago", trend: "neutral" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {item.label}
                    </span>
                    <span className="text-sm font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Gold Inventory by Seller</CardTitle>
                <CardDescription>
                  Gold distribution across all sellers
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Seller</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockInventory.map((item) => (
                    <TableRow key={item.sellerId}>
                      <TableCell className="font-medium">
                        {item.sellerName}
                      </TableCell>
                      <TableCell>{item.productCount}</TableCell>
                      <TableCell>{formatGoldWeight(item.totalWeight)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatPrice(item.totalValue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Price History</CardTitle>
                <CardDescription>Recent gold price changes</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { time: "10:30 AM", buy: 68.5, sell: 67.2, change: 0.3, source: "API" },
                  { time: "09:15 AM", buy: 68.2, sell: 66.9, change: -0.1, source: "Admin" },
                  { time: "Yesterday", buy: 68.3, sell: 67.0, change: 0.5, source: "API" },
                  { time: "Yesterday", buy: 67.8, sell: 66.5, change: 0.2, source: "API" },
                  { time: "2 days ago", buy: 67.6, sell: 66.3, change: -0.3, source: "Admin" },
                ].map((entry, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {entry.time}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {entry.source}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium mt-1">
                        Buy: {formatPrice(entry.buy)} / Sell:{" "}
                        {formatPrice(entry.sell)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        entry.change >= 0 ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {entry.change >= 0 ? "+" : ""}
                      {formatPrice(entry.change)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Update Price Dialog */}
      <Dialog open={updateOpen} onOpenChange={setUpdateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Gold Price</DialogTitle>
            <DialogDescription>
              Set new gold prices. Changes take effect immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-lg bg-gold/10 p-4">
              <p className="text-xs text-muted-foreground">Current Price</p>
              <p className="text-lg font-bold">
                Buy: {formatPrice(currentBuy)} / Sell: {formatPrice(currentSell)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>New Buy Price (per gram)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newBuyPrice}
                  onChange={(e) => setNewBuyPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label>New Sell Price (per gram)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newSellPrice}
                  onChange={(e) => setNewSellPrice(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Source</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={priceSource === "admin" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriceSource("admin")}
                >
                  Manual
                </Button>
                <Button
                  type="button"
                  variant={priceSource === "api" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPriceSource("api")}
                >
                  API Feed
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Reason for price change..."
                value={priceNotes}
                onChange={(e) => setPriceNotes(e.target.value)}
                rows={2}
              />
            </div>
            {newBuyPrice && newSellPrice && (
              <div className="rounded-lg bg-muted p-3">
                <p className="text-xs text-muted-foreground mb-1">Preview</p>
                <p className="text-sm">
                  New spread:{" "}
                  {formatPrice(Number(newBuyPrice) - Number(newSellPrice))}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Change:{" "}
                  <span
                    className={
                      Number(newBuyPrice) >= currentBuy
                        ? "text-emerald-600"
                        : "text-red-600"
                    }
                  >
                    {Number(newBuyPrice) >= currentBuy ? "+" : ""}
                    {formatPrice(Number(newBuyPrice) - currentBuy)} (
                    {(
                      ((Number(newBuyPrice) - currentBuy) / currentBuy) *
                      100
                    ).toFixed(2)}
                    %)
                  </span>
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpdateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (newBuyPrice && newSellPrice) {
                  updatePrice.mutate({
                    buyPrice: Number(newBuyPrice),
                    sellPrice: Number(newSellPrice),
                    source: priceSource,
                    notes: priceNotes,
                  });
                }
              }}
              disabled={
                !newBuyPrice ||
                !newSellPrice ||
                Number(newBuyPrice) <= 0 ||
                Number(newSellPrice) <= 0 ||
                updatePrice.isPending
              }
            >
              {updatePrice.isPending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Price"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
