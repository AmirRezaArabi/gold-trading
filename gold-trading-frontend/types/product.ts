import { type PaginationParams } from "./common";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  images: string[];
  price: number;
  compareAtPrice?: number;
  costPerGram: number;
  goldWeight: number;
  goldPurity: number;
  sku: string;
  barcode?: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  category: Category;
  categoryId: string;
  brand: Brand;
  brandId: string;
  seller: ProductSeller;
  sellerId: string;
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  tags: string[];
  rating: number;
  reviewCount: number;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSeller {
  id: string;
  storeName: string;
  storeSlug: string;
  avatar?: string;
  rating: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  attributes: Record<string, string>;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parentId?: string | null;
  children?: Category[];
  productCount?: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  productCount?: number;
}

export interface ProductSearchParams extends PaginationParams {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  seller?: string;
}
