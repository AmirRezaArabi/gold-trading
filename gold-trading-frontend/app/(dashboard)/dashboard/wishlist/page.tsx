"use client";

import { useQuery } from "@tanstack/react-query";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useAddToCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { PriceDisplay } from "@/components/common/price-display";
import { GoldWeight } from "@/components/common/gold-weight";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/types/product";
import type { ApiResponse } from "@/types/common";

export default function WishlistPage() {
  const { items, remove } = useWishlistStore();
  const addToCart = useAddToCart();
  const { toast } = useToast();

  const { data: products, isLoading } = useQuery({
    queryKey: ["wishlist", "products", items],
    queryFn: async () => {
      if (items.length === 0) return [] as Product[];
      const results = await Promise.all(
        items.map((id) =>
          apiClient.get<ApiResponse<Product>>(`/products/${id}`)
        )
      );
      return results.map((r) => r.data);
    },
    enabled: items.length > 0,
  });

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart.mutateAsync({ productId, quantity: 1 });
      toast({ title: "به سبد خرید اضافه شد" });
    } catch (err) {
      toast({
        title: "خطا در افزودن به سبد خرید",
        description: err instanceof Error ? err.message : "لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    }
  };

  const handleRemove = (productId: string) => {
    remove(productId);
    toast({ title: "از لیست علاقه‌مندی‌ها حذف شد" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">علاقه‌مندی‌ها</h1>
        <p className="text-muted-foreground">
          آیتم‌های ذخیره شده ({items.length})
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border bg-card overflow-hidden">
              <Skeleton className="aspect-square" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-20" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 w-9" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 || !products || products.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-12 w-12" />}
          title="لیست علاقه‌مندی‌های شما خالی است"
          description="محصولات مورد علاقه خود را برای بعد ذخیره کنید."
          action={{ label: "مشاهده محصولات", href: "/" }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <Link href={`/products/${product.slug}`}>
                <div className="aspect-square overflow-hidden bg-muted">
                  <img
                    src={product.images[0] || "/placeholder.png"}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform hover:scale-105"
                  />
                </div>
              </Link>
              <CardContent className="p-4 space-y-3">
                <Link
                  href={`/products/${product.slug}`}
                  className="block truncate text-sm font-medium hover:text-primary transition-colors"
                >
                  {product.name}
                </Link>
                {product.goldWeight > 0 && (
                  <GoldWeight grams={product.goldWeight} purity={product.goldPurity} />
                )}
                <PriceDisplay price={product.price} compareAtPrice={product.compareAtPrice} size="md" />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addToCart.isPending || product.stock === 0}
                  >
                    <ShoppingCart className="mr-1 h-4 w-4" />
                    {product.stock === 0 ? "ناموجود" : "افزودن به سبد"}
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => handleRemove(product.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
