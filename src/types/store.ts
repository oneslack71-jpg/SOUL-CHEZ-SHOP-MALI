export type CategorySlug = 'mode' | 'solaire' | 'electromenager';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'orange_money' | 'moov_money';

export type PaymentStatus = 'unverified' | 'pending_manual_check' | 'verified';

export type FulfillmentMethod = 'delivery' | 'pickup';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  active: boolean;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceXof: number;
  categoryId: string;
  categorySlug: CategorySlug;
  subcategory: string;
  stock: number;
  available: boolean;
  featured: boolean;
  imageUrl: string;
  specs: string[];
  isDemo: boolean;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface CartItem {
  productId: string;
  name: string;
  priceXof: number;
  quantity: number;
  imageUrl: string;
  categorySlug: CategorySlug;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  priceXof: number;
  quantity: number;
  imageUrl?: string;
  categorySlug?: CategorySlug;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  fulfillment: FulfillmentMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  items: OrderItem[];
  subtotalXof: number;
  deliveryFeeXof: number;
  totalXof: number;
  notes: string;
  adminNote: string;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  brandName: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  address: string;
  city: string;
  bamakoDeliveryFeeXof: number;
  regionsDeliveryFeeXof: number;
  freeDeliveryThresholdXof: number;
  orangeMoneyEnabled: boolean;
  orangeMoneyInfo: string;
  moovMoneyEnabled: boolean;
  moovMoneyInfo: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  updatedAt?: unknown;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  fulfillment: FulfillmentMethod;
  paymentMethod: PaymentMethod;
  notes: string;
}
