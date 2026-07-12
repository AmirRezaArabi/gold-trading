export interface SellerProfile {
  id: string;
  userId: string;
  storeName: string;
  storeSlug: string;
  description: string;
  logo?: string;
  banner?: string;
  rating: number;
  totalSales: number;
  totalReviews: number;
  isVerified: boolean;
  joinedAt: string;
  location: string;
  contactPhone: string;
  contactEmail: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo?: string;
  banner?: string;
  rating: number;
  reviewCount: number;
  productCount: number;
  isVerified: boolean;
  location: string;
  joinedAt: string;
}
