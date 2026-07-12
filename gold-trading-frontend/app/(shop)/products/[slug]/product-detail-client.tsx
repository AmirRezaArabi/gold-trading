"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Minus,
  Plus,
  Shield,
  Truck,
  RotateCcw,
  Check,
  Store,
  ChevronRight,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ImageGallery } from "@/components/common/image-gallery";
import { Rating } from "@/components/common/rating";
import { PriceDisplay } from "@/components/common/price-display";
import { GoldWeight } from "@/components/common/gold-weight";
import { ProductGrid } from "@/components/common/product-grid";
import { useAddToCart } from "@/hooks/use-cart";
import { useReviews } from "@/hooks/use-reviews";
import { useProducts } from "@/hooks/use-products";
import { useGoldPrice } from "@/hooks/use-gold";
import { useToast } from "@/hooks/use-toast";
import type { Product, Product as ProductType } from "@/types/product";

interface ProductDetailClientProps {
  product: ProductType;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(
    product.variants?.[0]?.id || null
  );
  const [weightInput, setWeightInput] = useState(
    product.goldWeight > 0 ? product.goldWeight.toString() : "1"
  );
  const addToCart = useAddToCart();
  const { toast } = useToast();
  const { data: goldPriceData } = useGoldPrice();
  const { data: reviewsData } = useReviews(product.id, { page: 1, limit: 10 });
  const { data: relatedData } = useProducts({
    category: product.category?.slug,
    limit: 4,
  });

  const selectedVariantData = product.variants?.find(
    (v) => v.id === selectedVariant
  );

  const goldPricePerGram = goldPriceData?.data?.buyPrice || product.costPerGram;

  const makingFee = product.price - product.goldWeight * goldPricePerGram;
  const profitPercent =
    product.costPerGram > 0
      ? ((product.price - product.goldWeight * goldPricePerGram) /
          (product.goldWeight * goldPricePerGram)) *
        100
      : 0;
  const vat = product.price * 0.15;
  const totalWithVat = product.price + vat;

  const handleAddToCart = () => {
    const qty = product.goldWeight > 0 ? parseFloat(weightInput) : quantity;
    addToCart.mutate(
      {
        productId: product.id,
        quantity: Math.max(1, Math.round(qty)),
      },
      {
        onSuccess: () => {
          toast({
            title: "Added to cart",
            description: `${product.name} has been added to your cart.`,
          });
        },
      }
    );
  };

  const relatedProducts = relatedData?.data?.filter(
    (p) => p.id !== product.id
  ) || [];

  const reviews = reviewsData?.data || [];

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumb
        items={[
          { label: "Products", href: "/products" },
          {
            label: product.category?.name || "Category",
            href: `/categories/${product.category?.slug}`,
          },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <ImageGallery
            images={product.images || []}
            alt={product.name}
          />
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{product.category?.name}</Badge>
              {product.isFeatured && <Badge variant="gold">Featured</Badge>}
              {product.stock === 0 && (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold sm:text-3xl">{product.name}</h1>
            <div className="mt-2 flex items-center gap-4">
              <Rating
                value={product.rating}
                showValue
                reviewCount={product.reviewCount}
                size="md"
              />
              <span className="text-sm text-muted-foreground">
                {product.soldCount} sold
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-4">
            <PriceDisplay price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
            {product.goldWeight > 0 && (
              <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                  <GoldWeight grams={product.goldWeight} purity={product.goldPurity} />
                </span>
                <span>SKU: {product.sku}</span>
              </div>
            )}
          </div>

          {product.goldWeight > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold mb-3">Price Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gold Value</span>
                    <span className="font-medium">
                      ${(product.goldWeight * goldPricePerGram).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Making Fee</span>
                    <span className="font-medium">
                      ${makingFee > 0 ? makingFee.toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      VAT (15%)
                    </span>
                    <span className="font-medium">${vat.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary">
                      ${totalWithVat.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {product.variants && product.variants.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3">
                Variant: {selectedVariantData?.name || "Select"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant.id)}
                    disabled={variant.stock === 0}
                    className={`rounded-lg border-2 px-4 py-2 text-sm font-medium transition-colors ${
                      selectedVariant === variant.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50"
                    } ${variant.stock === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {variant.name}
                    {variant.stock === 0 && (
                      <span className="ml-1 text-xs">(Sold out)</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {product.goldWeight > 0 ? (
              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Weight (grams)
                </label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => {
                      const current = parseFloat(weightInput) || 0;
                      setWeightInput(Math.max(0.1, current - 0.1).toFixed(1));
                    }}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    min="0.1"
                    step="0.1"
                    className="w-24 text-center"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => {
                      const current = parseFloat(weightInput) || 0;
                      setWeightInput((current + 0.1).toFixed(1));
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">grams</span>
                </div>
              </div>
            ) : (
              <div>
                <label className="text-sm font-semibold mb-2 block">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addToCart.isPending}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {product.stock === 0
                ? "Out of Stock"
                : addToCart.isPending
                ? "Adding to Cart..."
                : "Add to Cart"}
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1 rounded-lg border p-3 text-center">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium">Authentic</span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg border p-3 text-center">
              <Truck className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg border p-3 text-center">
              <RotateCcw className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium">Easy Returns</span>
            </div>
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
                  {product.seller?.avatar ? (
                    <Image
                      src={product.seller.avatar}
                      alt={product.seller.storeName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
                      {product.seller?.storeName?.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/stores/${product.seller?.storeSlug}`}
                    className="text-sm font-semibold hover:text-primary transition-colors"
                  >
                    {product.seller?.storeName}
                  </Link>
                  <div className="flex items-center gap-1">
                    <Rating
                      value={product.seller?.rating || 0}
                      size="sm"
                      showValue
                    />
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/stores/${product.seller?.storeSlug}`}>
                    <Store className="mr-1 h-4 w-4" />
                    Visit Store
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">
              Reviews ({product.reviewCount})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <div className="prose max-w-none">
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </TabsContent>
          <TabsContent value="specifications" className="mt-6">
            <div className="rounded-lg border">
              <table className="w-full text-sm">
                <tbody>
                  {product.specifications?.map((spec, index) => (
                    <tr
                      key={spec.key}
                      className={index % 2 === 0 ? "bg-muted/30" : ""}
                    >
                      <td className="px-4 py-3 font-medium">{spec.key}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                  {product.goldWeight > 0 && (
                    <>
                      <tr className={product.specifications?.length % 2 === 0 ? "" : "bg-muted/30"}>
                        <td className="px-4 py-3 font-medium">Gold Weight</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {product.goldWeight}g
                        </td>
                      </tr>
                      <tr className="bg-muted/30">
                        <td className="px-4 py-3 font-medium">Gold Purity</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {product.goldPurity}K
                        </td>
                      </tr>
                    </>
                  )}
                  <tr>
                    <td className="px-4 py-3 font-medium">SKU</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {product.sku}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="mt-6">
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No reviews yet. Be the first to review this product.
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Rating value={review.rating} size="sm" />
                          {review.isVerifiedPurchase && (
                            <Badge variant="success" className="text-[10px]">
                              <Check className="mr-1 h-3 w-3" />
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <h4 className="mt-2 font-medium">{review.title}</h4>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                        <ThumbsUp className="h-3 w-3" />
                        Helpful ({review.helpfulCount})
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Related Products</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/products?category=${product.category?.slug}`}>
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <ProductGrid products={relatedProducts.slice(0, 4)} />
        </div>
      )}
    </div>
  );
}
