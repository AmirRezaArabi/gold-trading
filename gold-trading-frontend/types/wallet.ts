export interface Wallet {
  id: string;
  balance: number;
  currency: string;
  pendingBalance: number;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  type: "deposit" | "withdrawal" | "purchase" | "refund" | "earning";
  amount: number;
  balance: number;
  status: "pending" | "completed" | "failed";
  description: string;
  reference?: string;
  createdAt: string;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  total: number;
  couponCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string;
    price: number;
    stock: number;
    sellerId: string;
    goldWeight?: number;
  };
  quantity: number;
  price: number;
  total: number;
}
