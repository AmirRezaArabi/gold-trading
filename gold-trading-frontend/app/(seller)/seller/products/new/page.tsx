"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z, type output } from "zod";
import { useRouter } from "next/navigation";
import { useCategories, useBrands } from "@/hooks/use-products";
import { useGoldPrice } from "@/hooks/use-gold";
import { useCreateSellerProduct } from "@/hooks/use-seller-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { useToast } from "@/hooks/use-toast";
import { formatPrice, cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Upload,
  X,
  Coins,
} from "lucide-react";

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
  makingFee: z.number().min(0, "Making fee must be at least 0").optional(),
  profitPercent: z.number().min(0, "Profit must be at least 0").max(100, "Profit must be at most 100").optional(),
  stock: z.number().min(0, "Stock must be at least 0"),
  sku: z.string().min(1, "SKU is required"),
  tags: z.string().optional(),
  metaTitle: z.string().max(60).optional(),
  metaDescription: z.string().max(160).optional(),
  metaKeywords: z.string().optional(),
});

type ProductFormValues = output<typeof productSchema>;

const steps = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "Gold Details" },
  { id: 3, title: "Images" },
  { id: 4, title: "SEO" },
  { id: 5, title: "Preview" },
];

export default function NewProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");

  const createProduct = useCreateSellerProduct();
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
    trigger,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      shortDescription: "",
      categoryId: "",
      brandId: "",
      type: "jewelry",
      goldWeight: 0,
      goldPurity: 99.9,
      karat: "24K",
      makingFee: 0,
      profitPercent: 10,
      stock: 0,
      sku: "",
      tags: "",
      metaTitle: "",
      metaDescription: "",
      metaKeywords: "",
    },
  });

  const formValues = watch();

  const calculatedPrice = (() => {
    const basePrice = (goldPrice?.buyPrice || 0) * formValues.goldWeight;
    const makingFee = formValues.makingFee || 0;
    const profitPercent = formValues.profitPercent || 0;
    const subtotal = basePrice + makingFee;
    const profit = subtotal * (profitPercent / 100);
    return subtotal + profit;
  })();

  const validateStep = async () => {
    let fieldsToValidate: (keyof ProductFormValues)[] = [];
    switch (currentStep) {
      case 1:
        fieldsToValidate = ["name", "description", "categoryId", "brandId", "type", "stock", "sku"];
        break;
      case 2:
        fieldsToValidate = ["goldWeight", "goldPurity", "karat"];
        break;
      case 4:
        fieldsToValidate = ["metaTitle"];
        break;
    }
    return await trigger(fieldsToValidate);
  };

  const handleNext = async () => {
    const valid = await validateStep();
    if (valid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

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
      await createProduct.mutateAsync(productData as never);
      toast({ title: "Product created successfully" });
      router.push("/seller/products");
    } catch {
      toast({ title: "Failed to create product", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Seller", href: "/seller" },
          { label: "Products", href: "/seller/products" },
          { label: "New Product" },
        ]}
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>
        <p className="text-muted-foreground">
          Create a new product listing for your store.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => step.id < currentStep && setCurrentStep(step.id)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                currentStep === step.id
                  ? "bg-primary text-primary-foreground"
                  : currentStep > step.id
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {currentStep > step.id ? (
                <Check className="h-4 w-4" />
              ) : (
                step.id
              )}
            </button>
            <span
              className={cn(
                "ml-2 text-sm font-medium hidden sm:inline",
                currentStep === step.id ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {step.title}
            </span>
            {index < steps.length - 1 && (
              <Separator orientation="vertical" className="mx-3 h-6" />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {currentStep === 1 && (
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
                  placeholder="Brief description (max 200 chars)"
                  rows={2}
                  error={errors.shortDescription?.message}
                  {...register("shortDescription")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select
                    value={formValues.categoryId}
                    onValueChange={(v) => setValue("categoryId", v)}
                  >
                    <SelectTrigger error={errors.categoryId?.message}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Brand *</Label>
                  <Select
                    value={formValues.brandId}
                    onValueChange={(v) => setValue("brandId", v)}
                  >
                    <SelectTrigger error={errors.brandId?.message}>
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Product Type *</Label>
                  <Select
                    value={formValues.type}
                    onValueChange={(v: "gold_bar" | "gold_coin" | "jewelry" | "custom") =>
                      setValue("type", v)
                    }
                  >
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
                  <Input
                    id="sku"
                    placeholder="e.g. GR-24K-001"
                    error={errors.sku?.message}
                    {...register("sku")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock">Stock *</Label>
                  <Input
                    id="stock"
                    type="number"
                    min={0}
                    placeholder="0"
                    error={errors.stock?.message}
                    {...register("stock", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  placeholder="e.g. gold, ring, 24k, jewelry"
                  {...register("tags")}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 2 && (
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
                  <Input
                    id="goldWeight"
                    type="number"
                    step="0.01"
                    min={0.01}
                    placeholder="0.00"
                    error={errors.goldWeight?.message}
                    {...register("goldWeight", { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goldPurity">Gold Purity (%) *</Label>
                  <Input
                    id="goldPurity"
                    type="number"
                    step="0.1"
                    min={1}
                    max={100}
                    placeholder="99.9"
                    error={errors.goldPurity?.message}
                    {...register("goldPurity", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Karat *</Label>
                  <Select
                    value={formValues.karat}
                    onValueChange={(v) => setValue("karat", v)}
                  >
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
                  <Input
                    id="makingFee"
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="0.00"
                    error={errors.makingFee?.message}
                    {...register("makingFee", { valueAsNumber: true })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profitPercent">Profit Margin (%)</Label>
                  <Input
                    id="profitPercent"
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    placeholder="10"
                    error={errors.profitPercent?.message}
                    {...register("profitPercent", { valueAsNumber: true })}
                  />
                </div>
              </div>

              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">Price Calculation</p>
                <div className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Gold base price:</span>
                    <span>{formatPrice((goldPrice?.buyPrice || 0) * formValues.goldWeight)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Making fee:</span>
                    <span>{formatPrice(formValues.makingFee || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Profit ({formValues.profitPercent || 0}%):</span>
                    <span>
                      {formatPrice(
                        ((goldPrice?.buyPrice || 0) * formValues.goldWeight + (formValues.makingFee || 0)) *
                          ((formValues.profitPercent || 0) / 100)
                      )}
                    </span>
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
        )}

        {currentStep === 3 && (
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
                  <Upload className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Enter image URLs and click Add. The first image will be the primary image.
              </p>

              {images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {images.map((url, index) => (
                    <div key={index} className="group relative">
                      <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
                        <img
                          src={url}
                          alt={`Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "";
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      {index === 0 && (
                        <Badge variant="default" className="absolute left-1 top-1 text-xs">
                          Primary
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    No images added yet. Paste image URLs above.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {currentStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Title</Label>
                <Input
                  id="metaTitle"
                  placeholder="SEO title (max 60 characters)"
                  maxLength={60}
                  error={errors.metaTitle?.message}
                  {...register("metaTitle")}
                />
                <p className="text-xs text-muted-foreground">
                  {(formValues.metaTitle || "").length}/60 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea
                  id="metaDescription"
                  placeholder="SEO description (max 160 characters)"
                  maxLength={160}
                  rows={3}
                  error={errors.metaDescription?.message}
                  {...register("metaDescription")}
                />
                <p className="text-xs text-muted-foreground">
                  {(formValues.metaDescription || "").length}/160 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaKeywords">Keywords (comma separated)</Label>
                <Input
                  id="metaKeywords"
                  placeholder="e.g. gold ring, 24k gold, jewelry"
                  {...register("metaKeywords")}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 5 && (
          <Card>
            <CardHeader>
              <CardTitle>Product Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-4">
                  {images[0] ? (
                    <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
                      <img
                        src={images[0]}
                        alt={formValues.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-square items-center justify-center rounded-lg border bg-muted">
                      <span className="text-sm text-muted-foreground">No image</span>
                    </div>
                  )}
                  {images.length > 1 && (
                    <div className="flex gap-2">
                      {images.slice(0, 4).map((url, i) => (
                        <div key={i} className="h-16 w-16 overflow-hidden rounded border">
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        </div>
                      ))}
                      {images.length > 4 && (
                        <div className="flex h-16 w-16 items-center justify-center rounded border bg-muted text-xs">
                          +{images.length - 4}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold">{formValues.name || "Untitled Product"}</h3>
                    <p className="mt-1 text-2xl font-bold text-primary">
                      {formatPrice(calculatedPrice)}
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <span>
                        {categories.find((c) => c.id === formValues.categoryId)?.name || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Brand</span>
                      <span>
                        {brands.find((b) => b.id === formValues.brandId)?.name || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <span>{formValues.type?.replace("_", " ")                    .replace(/\b\w/g, (l: string) => l.toUpperCase())}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gold Weight</span>
                      <span>{formValues.goldWeight}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Purity</span>
                      <span>{formValues.goldPurity}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Karat</span>
                      <span>{formValues.karat}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stock</span>
                      <span>{formValues.stock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SKU</span>
                      <span>{formValues.sku}</span>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm font-medium">Description</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formValues.description || "No description"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button type="button" onClick={handleNext}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={createProduct.isPending}>
              {createProduct.isPending ? "Creating..." : "Create Product"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
