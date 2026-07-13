"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, BarChart3, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/stores/wishlist-store";
import { useCompareStore } from "@/stores/compare-store";
import { useAddToCart } from "@/hooks/use-cart";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const { isWishlisted, toggle: toggleWishlist } = useWishlistStore();
  const { add: addToCompare, isComparing, canAdd } = useCompareStore();
  const addToCart = useAddToCart();
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart.mutate({
      productId: product.id,
      quantity: 1,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canAdd() && !isComparing(product.id)) {
      addToCompare(product);
    }
  };

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <Link href={`/products/${product.slug}`} className="group">
      <div className="relative overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-lg hover:border-primary/20">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {!imageError ? (
            <Image
              src={product.images[0] || "/placeholder.png"}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <span className="text-4xl">Au</span>
            </div>
          )}

          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {product.isFeatured && (
              <Badge variant="gold" className="text-[10px]">ویژه</Badge>
            )}
            {discount && (
              <Badge variant="destructive" className="text-[10px]">
                -{discount}%
              </Badge>
            )}
          </div>

          <div className="absolute right-2 top-2 flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full"
              onClick={handleToggleWishlist}
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  wishlisted && "fill-destructive text-destructive"
                )}
              />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-8 w-8 rounded-full"
              onClick={handleCompare}
              disabled={!canAdd() && !isComparing(product.id)}
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-2">
          <div className="flex items-center gap-1">
            {product.rating > 0 && (
              <>
                <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground">
                  ({product.reviewCount})
                </span>
              </>
            )}
            <span className="text-xs text-muted-foreground ml-auto">
              {product.soldCount} فروخته شده
            </span>
          </div>

          <h3 className="line-clamp-2 text-sm font-medium group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-muted-foreground">
            {product.seller.storeName}
          </p>

          <div className="flex items-end justify-between">
            <div>
              <span className="text-lg font-bold text-primary">
                ${product.price.toFixed(2)}
              </span>
              {product.compareAtPrice && (
                <span className="ml-2 text-sm text-muted-foreground line-through">
                  ${product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>
            <Button
              size="icon"
              className="h-8 w-8"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>

          {product.goldWeight > 0 && (
            <p className="text-xs text-gold-dark font-medium">
              {product.goldWeight.toFixed(2)}g · طلای {product.goldPurity} عیار
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
