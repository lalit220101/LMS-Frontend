// Wallet Types
export interface Wallet {
  id: number;
  customerId: number;
  balance: number;
  coins: number;
  currency: string;
  updatedAt: string;
}

export type TransactionType =
  | 'credit'
  | 'debit'
  | 'refund'
  | 'cashback'
  | 'referral'
  | 'coins_earned'
  | 'coins_used';

export interface WalletTransaction {
  id: number;
  walletId: number;
  type: TransactionType;
  amount: number;
  balance: number;
  description: string;
  referenceId?: string;
  referenceType?: string;
  createdAt: string;
}

export interface Referral {
  id: number;
  referrerId: number;
  referredId: number;
  referredName: string;
  referredEmail: string;
  status: 'pending' | 'completed' | 'expired';
  rewardAmount: number;
  rewardedAt?: string;
  createdAt: string;
}

export interface ReferralStats {
  customerReferralCode: string | null;
  referredBy: string | null;
  hasAppliedReferral: boolean;
  canApplyReferral: boolean;
  // Optional for now as backend doesn't return them yet
  totalReferred?: number;
  successfulReferrals?: number;
  pendingReferrals?: number;
  totalEarnings?: number;
  referralLink?: string;
}
