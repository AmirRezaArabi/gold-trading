"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import { useCategories, useBrands } from "@/hooks/use-products";
import { useGoldPrice } from "@/hooks/use-gold";
import { useSellerProducts, useUpdateSellerProduct } from "@/hooks/use-seller-dashboard";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";
import { Upload, X, Coins } from "lucide-react";
import type { ApiResponse } from "@/types/common";
import type { Product } from "@/types/product";

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  shortDescription: z.string().max(200).optional(),
  categoryId: z.string().min(1, "Category is required"),
  brandId: z.string().min(1, "Brand is required"),
  type: z.enum(["gold_bar", "gold_coin", "jewelry", "custom"]),
  goldWeight: z.number().min(0.01, "Weight must be greater than 0"),
  goldPurity: z.number().min(1, "Purity is required"),
  karat: z.string().min(1, "Karat is required"),
  makingFee: z.number().min(0).optional(),
  profitPercent: z.number().min(0).max(100).optional(),
  stock: z.number().min(0, "Stock must be at least 0"),
  sku: z.string().min(1, "SKU is required"),
  tags: z.string().optional(),
  metaTitle: z.string().max(60).optional(),
  metaDescription: z.string().max(160).optional(),
  metaKeywords: z.string().optional(),
});

type ProductFormValues = output<typeof productSchema>;

export default function EditProductPage() {
  const params = useParams();
  const productId = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const [images, setImages] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");
  const [loading, setLoading] = useState(true);

  const updateProduct = useUpdateSellerProduct();
  const { data: categoriesData } = useCategories();
  const { data: brandsData } = useBrands();
  const { data: goldPriceResponse } = useGoldPrice();

  const categories = categoriesData?.data || [];
  const brands = brandsData?.data || [];
  const goldPrice = goldPriceResponse?.data;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  const formValues = watch();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await apiClient.get<ApiResponse<Product>>(`/seller/products/${productId}`);
        const product = response.data;
        reset({
          name: product.name,
          description: product.description,
          shortDescription: product.shortDescription,
          categoryId: product.categoryId,
          brandId: product.brandId,
          type: "jewelry",
          goldWeight: product.goldWeight,
          goldPurity: product.goldPurity,
          karat: "24K",
          makingFee: product.costPerGram * product.goldWeight,
          profitPercent: 10,
          stock: product.stock,
          sku: product.sku,
          tags: product.tags?.join(", ") || "",
          metaTitle: "",
          metaDescription: "",
          metaKeywords: "",
        });
        setImages(product.images || []);
      } catch {
        toast({ title: "Failed to load product", variant: "destructive" });
        router.push("/seller/products");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId, reset, router, toast]);

  const calculatedPrice = (() => {
    const basePrice = (goldPrice?.buyPrice || 0) * (formValues.goldWeight || 0);
    const makingFee = formValues.makingFee || 0;
    const profitPercent = formValues.profitPercent || 0;
    const subtotal = basePrice + makingFee;
    const profit = subtotal * (profitPercent / 100);
    return subtotal + profit;
  })();

  const addImage = () => {
    if (imageInput.trim() && !images.includes(imageInput.trim())) {
      setImages([...images, imageInput.trim()]);
      setImageInput("");
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      const productData = {
        ...data,
        images,
        price: calculatedPrice,
      };
      await updateProduct.mutateAsync({ id: productId, data: productData as never });
      toast({ title: "Product updated successfully" });
      router.push("/seller/products");
    } catch {
      toast({ title: "Failed to update product", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Card>
          <CardContent className="p-6 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Seller", href: "/seller" },
          { label: "Products", href: "/seller/products" },
          { label: "Edit Product" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
        <p className="text-muted-foreground">Update your product details.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                placeholder="e.g. 24K Gold Ring"
                error={errors.name?.message}
                {...register("name")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your product..."
                rows={4}
                error={errors.description?.message}
                {...register("description")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shortDescription">Short Description</Label>
              <Textarea
                id="shortDescription"
                placeholder="Brief description"
                rows={2}
                error={errors.shortDescription?.message}
                {...register("shortDescription")}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={formValues.categoryId} onValueChange={(v) => setValue("categoryId", v)}>
                  <SelectTrigger error={errors.categoryId?.message}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Brand *</Label>
                <Select value={formValues.brandId} onValueChange={(v) => setValue("brandId", v)}>
                  <SelectTrigger error={errors.brandId?.message}>
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Product Type *</Label>
                <Select value={formValues.type} onValueChange={(v: "gold_bar" | "gold_coin" | "jewelry" | "custom") => setValue("type", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gold_bar">Gold Bar</SelectItem>
                    <SelectItem value="gold_coin">Gold Coin</SelectItem>
                    <SelectItem value="jewelry">Jewelry</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input id="sku" placeholder="SKU" error={errors.sku?.message} {...register("sku")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock *</Label>
                <Input id="stock" type="number" min={0} error={errors.stock?.message} {...register("stock", { valueAsNumber: true })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input id="tags" placeholder="e.g. gold, ring, 24k" {...register("tags")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-gold-dark" />
              Gold Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="goldWeight">Gold Weight (grams) *</Label>
                <Input id="goldWeight" type="number" step="0.01" min={0.01} error={errors.goldWeight?.message} {...register("goldWeight", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goldPurity">Gold Purity (%) *</Label>
                <Input id="goldPurity" type="number" step="0.1" min={1} max={100} error={errors.goldPurity?.message} {...register("goldPurity", { valueAsNumber: true })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Karat *</Label>
                <Select value={formValues.karat} onValueChange={(v) => setValue("karat", v)}>
                  <SelectTrigger error={errors.karat?.message}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24K">24K (99.9%)</SelectItem>
                    <SelectItem value="22K">22K (91.67%)</SelectItem>
                    <SelectItem value="21K">21K (87.5%)</SelectItem>
                    <SelectItem value="18K">18K (75%)</SelectItem>
                    <SelectItem value="14K">14K (58.3%)</SelectItem>
                    <SelectItem value="10K">10K (41.7%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="makingFee">Making Fee ($)</Label>
                <Input id="makingFee" type="number" step="0.01" min={0} error={errors.makingFee?.message} {...register("makingFee", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profitPercent">Profit Margin (%)</Label>
                <Input id="profitPercent" type="number" step="0.1" min={0} max={100} error={errors.profitPercent?.message} {...register("profitPercent", { valueAsNumber: true })} />
              </div>
            </div>
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground">Price Calculation</p>
              <div className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Gold base price:</span>
                  <span>{formatPrice((goldPrice?.buyPrice || 0) * (formValues.goldWeight || 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Making fee:</span>
                  <span>{formatPrice(formValues.makingFee || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Profit ({formValues.profitPercent || 0}%):</span>
                  <span>{formatPrice(((goldPrice?.buyPrice || 0) * (formValues.goldWeight || 0) + (formValues.makingFee || 0)) * ((formValues.profitPercent || 0) / 100))}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-base font-bold">
                  <span>Final Price:</span>
                  <span>{formatPrice(calculatedPrice)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Paste image URL and press Add"
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
              />
              <Button type="button" onClick={addImage} variant="outline">
                <Upload className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {images.map((url, index) => (
                  <div key={index} className="group relative">
                    <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
                      <img src={url} alt={`Image ${index + 1}`} className="h-full w-full object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 group-hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">Primary</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
                <Upload className="h-10 w-10 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">No images</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SEO Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="metaTitle">Meta Title</Label>
              <Input id="metaTitle" placeholder="SEO title (max 60 chars)" maxLength={60} {...register("metaTitle")} />
              <p className="text-xs text-muted-foreground">{(formValues.metaTitle || "").length}/60</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaDescription">Meta Description</Label>
              <Textarea id="metaDescription" placeholder="SEO description (max 160 chars)" maxLength={160} rows={3} {...register("metaDescription")} />
              <p className="text-xs text-muted-foreground">{(formValues.metaDescription || "").length}/160</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="metaKeywords">Keywords (comma separated)</Label>
              <Input id="metaKeywords" placeholder="e.g. gold ring, 24k gold" {...register("metaKeywords")} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/seller/products")}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateProduct.isPending}>
            {updateProduct.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
