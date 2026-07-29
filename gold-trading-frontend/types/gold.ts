export interface GoldPrice {
  id: string;
  price_per_gram: number;
  currency: string;
  source: string;
  is_active: boolean;
  buy_price: number;
  sell_price: number;
  change_24h: number;
  change_percent_24h: number;
  high_24h: number;
  low_24h: number;
  updated_by: string | null;
  updated_by_email: string | null;
  created_at: string;
  updated_at: string;

  // Legacy camelCase aliases for backward compatibility
  buyPrice: number;
  sellPrice: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
}

export interface GoldWallet {
  id: string;
  user: string;
  user_email: string;
  balance_grams: number;
  is_frozen: boolean;
  frozen_at: string | null;
  frozen_by: string | null;
  created_at: string;
  updated_at: string;

  // Legacy camelCase aliases for backward compatibility
  balance: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  totalInvested: number;
  averageBuyPrice: number;
}

export interface GoldWalletTransaction {
  id: string;
  wallet: string;
  wallet_id: string;
  amount_grams: number;
  transaction_type: string;
  balance_after: number;
  reference_id: string | null;
  description: string;
  created_at: string;

  // Legacy camelCase aliases for backward compatibility
  type: string;
  grams: number;
  pricePerGram: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface GoldTrade {
  id: string;
  user: string;
  user_email: string;
  trade_type: "buy" | "sell";
  grams: number;
  price_per_gram: number;
  total_amount: number;
  platform_fee: number;
  platform_spread: number;
  tax: number;
  net_amount: number;
  cash_wallet_before: number;
  cash_wallet_after: number;
  gold_wallet_before: number;
  gold_wallet_after: number;
  reference_id: string;
  status: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface GoldExchange {
  id: string;
  user: string;
  user_email: string;
  direction: "cash_to_gold" | "gold_to_cash";
  source_amount: number;
  source_currency: string;
  target_amount: number;
  target_unit: string;
  exchange_rate: number;
  platform_fee: number;
  platform_spread: number;
  reference_id: string;
  status: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface ExchangeRate {
  buy_price: number;
  sell_price: number;
  currency: string;
  spread: number;
  spread_percent: number;
  platform_fee_percent: number;
  updated_at: string;
}

export interface BuyPreview {
  method: "money" | "grams";
  input_amount?: number;
  input_grams?: number;
  gross_grams?: number;
  gross_amount?: number;
  price_per_gram: number;
  platform_fee: number;
  platform_spread: number;
  net_grams?: number;
  net_amount: number;
  currency: string;
}

export interface SellPreview {
  grams: number;
  price_per_gram: number;
  gross_amount: number;
  platform_fee: number;
  platform_spread: number;
  net_amount: number;
  fee_percentage: number;
  currency: string;
}

export interface GoldAdminDashboard {
  total_inventory: number;
  total_customers: number;
  total_gold_held: number;
  total_sellers: number;
  frozen_wallets: number;
}

export interface GoldInventoryItem {
  id: string;
  seller: string;
  seller_email: string;
  total_grams: number;
  available_grams: number;
  reserved_grams: number;
  is_platform: boolean;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

export interface BuyGoldWithCashRequest {
  amount_irr?: number;
  grams?: number;
}

export interface SellGoldForCashRequest {
  grams: number;
  keep_minimum_balance?: boolean;
}

export interface BuyGoldCalculateRequest {
  amount_irr?: number;
  grams?: number;
}

export interface SellGoldCalculateRequest {
  grams: number;
}

export interface BuyGoldResult {
  grams: string;
  total_cost: string;
  price_per_gram: string;
  platform_fee: string;
  cash_balance: string;
  gold_balance: string;
  reference_id: string;
}

export interface SellGoldResult {
  grams: string;
  cash_amount: string;
  platform_fee: string;
  platform_spread: string;
  fee_percentage: string;
  price_per_gram: string;
  cash_balance: string;
  gold_balance: string;
  reference_id: string;
}

export interface AdjustmentLog {
  id: string;
  user: string;
  user_email: string;
  adjustment_type: string;
  amount: number;
  currency: string;
  balance_before: number;
  balance_after: number;
  reason: string;
  approved_by: string | null;
  approved_by_email: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}
