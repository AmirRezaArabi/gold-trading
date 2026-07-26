export interface GoldPrice {
  id: string;
  buyPrice: number;
  sellPrice: number;
  currency: string;
  unit: string;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  updatedAt: string;
}

export interface GoldWallet {
  id: string;
  balance: number;
  currency: string;
  totalInvested: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  updatedAt: string;
}

export interface GoldWalletTransaction {
  id: string;
  type: "buy" | "sell" | "deposit" | "withdrawal";
  grams: number;
  pricePerGram: number;
  totalAmount: number;
  status: "pending" | "completed" | "failed";
  createdAt: string;
}

export interface GoldBuyRequest {
  grams: number;
}

export interface GoldSellRequest {
  grams: number;
}

export interface BuyGoldWithCashRequest {
  amount_irr?: number;
  grams?: number;
}

export interface SellGoldForCashRequest {
  grams: number;
  keep_minimum_balance?: boolean;
}
