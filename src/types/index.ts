export interface User {
  id: string;
  email: string;
  full_name: string;
  country: string | null;
  phone_number: string | null;
  date_of_birth: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  business_type: string | null;
  is_active: boolean;
  is_kyc_verified: boolean;
  created_at: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: string;
  currency: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  wallet_id: string;
  transaction_type: "credit" | "debit";
  amount: string;
  balance_before: string;
  balance_after: string;
  category: string;
  description: string;
  reference: string;
  status: string;
  created_at: string;
}

export interface VirtualAccount {
  id: string;
  user_id: string;
  account_number: string;
  routing_number: string;
  account_name: string;
  bank_name: string;
  account_type: string;
  currency: string;
  provider: string;
  is_active: boolean;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  amount: string;
  fee: string;
  amount_after_fee: string;
  currency: string;
  provider: string;
  method: string;
  estimated_delivery: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  destination_country: string;
  destination_currency: string;
  reference: string;
  status: string;
  status_message: string | null;
  created_at: string;
}

export interface FXQuote {
  from_currency: string;
  from_amount: string;
  to_currency: string;
  to_amount: string;
  interbank_rate: string;
  platform_rate: string;
  spread_percent: string;
  fee_usd: string;
  currency_symbol: string;
  currency_name: string;
  rate_note: string;
}

export interface RouteResult {
  provider: string;
  method: string;
  estimated_fee: string;
  fee_currency: string;
  estimated_delivery: string;
  delivery_note: string;
  reason: string;
  is_recommended: boolean;
  provider_logo: string;
}

export interface Insight {
  type: "info" | "warning" | "opportunity" | "tip" | "action";
  title: string;
  message: string;
}

export interface InsightsData {
  balance: string;
  total_money_in: string;
  total_money_out: string;
  total_fees_paid: string;
  total_withdrawals: number;
  most_used_provider: string;
  current_ngn_rate: string;
  insights: Insight[];
}