// Cart and Payment Types
export type CartItemType = 'course' | 'batch' | 'workshop';

export interface CartItem {
  id: string;
  itemId: number;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  type: CartItemType;
  imageUrl?: string;
  quantity: number;
}

export interface Cart {
  id: string;
  customerId: number;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  couponCode?: string;
  coinsApplied: number;
  createdAt: string;
  updatedAt: string;
}

export interface CouponCode {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  validUntil: string;
  isValid: boolean;
}

export interface CheckoutData {
  cartId: string;
  couponCode?: string;
  coinsToUse?: number;
  paymentMethod: 'razorpay' | 'wallet' | 'emi';
}

export interface PaymentResult {
  orderId: string;
  paymentId?: string;
  status: 'pending' | 'success' | 'failed';
  amount: number;
  currency: string;
  razorpayOrderId?: string;
}

export interface EMIPlan {
  id: number;
  tenure: number;
  interestRate: number;
  emiAmount: number;
  totalAmount: number;
  processingFee: number;
}
