import type {
  CartItem,
  CategorySlug,
  CheckoutFormData,
  CustomerOrder,
  FulfillmentMethod,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  StoreSettings,
} from '../types/store';

export const MALI_CITIES = [
  'Bamako',
  'Sikasso',
  'Ségou',
  'Mopti',
  'Kayes',
  'Koutiala',
  'Gao',
  'Tombouctou',
  'Dakar',
  'Abidjan',
  'Ouagadougou',
  'Autre ville',
] as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Paiement à la livraison',
  orange_money: 'Orange Money',
  moov_money: 'Moov Money',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unverified: 'Non vérifié (aucun paiement débité)',
  pending_manual_check: 'En attente de vérification manuelle',
  verified: 'Vérifié par la boutique',
};

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  mode: 'Mode & Accessoires',
  solaire: 'Énergie Solaire',
  electromenager: 'Électroménager',
};

/**
 * Formats an integer amount in West African CFA francs (XOF / FCFA).
 */
export function formatXof(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

/**
 * Generates a unique order reference matching ^SCS-[A-Z0-9]{6,12}$.
 */
export function generateOrderNumber(now: Date = new Date(), rand: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const yearPart = String(now.getUTCFullYear()).slice(-2);
  let randomPart = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(rand() * alphabet.length) % alphabet.length;
    randomPart += alphabet[idx];
  }
  return `SCS-${yearPart}${randomPart}`;
}

/**
 * Creates a Firestore-compatible slug matching ^[a-z0-9-]+$.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

/**
 * Calculates subtotal, delivery fee, and grand total for cart / checkout.
 */
export function calculateCartTotals(
  items: Pick<CartItem, 'priceXof' | 'quantity'>[],
  settings: Pick<
    StoreSettings,
    'bamakoDeliveryFeeXof' | 'regionsDeliveryFeeXof' | 'freeDeliveryThresholdXof'
  >,
  fulfillment: FulfillmentMethod,
  city: string
): { subtotalXof: number; deliveryFeeXof: number; totalXof: number; qualifiesForFreeDelivery: boolean } {
  const subtotalXof = items.reduce((sum, item) => {
    const price = Math.max(0, Math.round(item.priceXof));
    const qty = Math.max(0, Math.round(item.quantity));
    return sum + price * qty;
  }, 0);

  if (subtotalXof === 0 || fulfillment === 'pickup') {
    return {
      subtotalXof,
      deliveryFeeXof: 0,
      totalXof: subtotalXof,
      qualifiesForFreeDelivery: false,
    };
  }

  const threshold = Math.max(0, settings.freeDeliveryThresholdXof);
  const qualifiesForFreeDelivery = threshold > 0 && subtotalXof >= threshold;

  const isBamako = city.trim().toLowerCase() === 'bamako';
  const baseFee = isBamako ? settings.bamakoDeliveryFeeXof : settings.regionsDeliveryFeeXof;
  const deliveryFeeXof = qualifiesForFreeDelivery ? 0 : Math.max(0, Math.round(baseFee));

  return {
    subtotalXof,
    deliveryFeeXof,
    totalXof: subtotalXof + deliveryFeeXof,
    qualifiesForFreeDelivery,
  };
}

export interface ProductFilterOptions {
  search?: string;
  categorySlug?: CategorySlug | 'all';
  inStockOnly?: boolean;
  sortBy?: 'featured' | 'price_asc' | 'price_desc' | 'name_asc';
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const search = (options.search ?? '').trim().toLowerCase();
  const category = options.categorySlug ?? 'all';
  const inStockOnly = Boolean(options.inStockOnly);
  const sortBy = options.sortBy ?? 'featured';

  const filtered = products.filter((p) => {
    if (category !== 'all' && p.categorySlug !== category) return false;
    if (inStockOnly && (!p.available || p.stock <= 0)) return false;
    if (search.length > 0) {
      const hay = `${p.name} ${p.description} ${p.subcategory} ${CATEGORY_LABELS[p.categorySlug]}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'price_asc') return a.priceXof - b.priceXof;
    if (sortBy === 'price_desc') return b.priceXof - a.priceXof;
    if (sortBy === 'name_asc') return a.name.localeCompare(b.name, 'fr');
    // featured default
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.name.localeCompare(b.name, 'fr');
  });

  return sorted;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormData, string>>;
}

export function validateCheckoutForm(data: CheckoutFormData): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};

  if (data.customerName.trim().length < 2) {
    errors.customerName = 'Veuillez saisir votre nom complet (au moins 2 caractères).';
  }
  const phoneDigits = data.phone.replace(/[^\d]/g, '');
  if (phoneDigits.length < 8) {
    errors.phone = 'Veuillez indiquer un numéro de téléphone valide (au moins 8 chiffres).';
  }
  if (data.whatsapp.trim().length > 0 && data.whatsapp.replace(/[^\d]/g, '').length < 8) {
    errors.whatsapp = 'Le numéro WhatsApp semble incomplet (au moins 8 chiffres).';
  }
  if (data.city.trim().length < 2) {
    errors.city = 'Veuillez choisir votre ville.';
  }
  if (data.fulfillment === 'delivery' && data.address.trim().length < 5) {
    errors.address = 'Veuillez préciser votre quartier et adresse de livraison.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Normalizes a phone string to digits only for wa.me links.
 */
export function normalizeWhatsAppDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(businessNumber: string, message: string): string {
  const digits = normalizeWhatsAppDigits(businessNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppCartMessage(
  items: Pick<CartItem, 'name' | 'quantity' | 'priceXof'>[],
  subtotalXof: number,
  brandName: string
): string {
  const lines = [
    `Bonjour ${brandName},`,
    `Je souhaite commander les articles suivants :`,
    '',
    ...items.map(
      (it) => `• ${it.quantity}× ${it.name} — ${formatXof(it.priceXof * it.quantity)}`
    ),
    '',
    `Sous-total estimé : ${formatXof(subtotalXof)}`,
    'Merci de me confirmer la disponibilité et les modalités de livraison.',
  ];
  return lines.join('\n');
}

export function buildWhatsAppOrderMessage(
  order: Pick<
    CustomerOrder,
    | 'orderNumber'
    | 'customerName'
    | 'phone'
    | 'city'
    | 'address'
    | 'fulfillment'
    | 'paymentMethod'
    | 'items'
    | 'subtotalXof'
    | 'deliveryFeeXof'
    | 'totalXof'
    | 'notes'
  >,
  brandName: string
): string {
  const fulfillmentLabel =
    order.fulfillment === 'pickup' ? 'Retrait en boutique' : 'Livraison à domicile';
  const lines = [
    `Bonjour ${brandName},`,
    `Nouvelle commande : *${order.orderNumber}*`,
    `Client : ${order.customerName} (${order.phone})`,
    `Mode : ${fulfillmentLabel} — ${order.city}`,
  ];
  if (order.fulfillment === 'delivery' && order.address.trim()) {
    lines.push(`Adresse : ${order.address.trim()}`);
  }
  lines.push(
    `Paiement choisi : ${PAYMENT_METHOD_LABELS[order.paymentMethod]} (à confirmer)`,
    '',
    'Articles :',
    ...order.items.map(
      (it: OrderItem) => `• ${it.quantity}× ${it.name} — ${formatXof(it.priceXof * it.quantity)}`
    ),
    '',
    `Sous-total : ${formatXof(order.subtotalXof)}`,
    `Livraison : ${order.deliveryFeeXof === 0 ? 'Offerte / Retrait' : formatXof(order.deliveryFeeXof)}`,
    `Total : *${formatXof(order.totalXof)}*`
  );
  if (order.notes.trim()) {
    lines.push('', `Remarque : ${order.notes.trim()}`);
  }
  return lines.join('\n');
}

/**
 * Computes real vs demo revenue statistics for the Admin dashboard.
 */
export function computeSalesStats(orders: CustomerOrder[]) {
  const realOrders = orders.filter((o) => !o.isDemo);
  const demoOrders = orders.filter((o) => o.isDemo);
  const activeRealOrders = realOrders.filter((o) => o.status !== 'cancelled');
  const realRevenueXof = activeRealOrders.reduce((s, o) => s + o.totalXof, 0);
  const pendingRealCount = realOrders.filter((o) => o.status === 'pending').length;
  const demoRevenueXof = demoOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.totalXof, 0);

  return {
    realOrderCount: realOrders.length,
    demoOrderCount: demoOrders.length,
    pendingRealCount,
    realRevenueXof,
    demoRevenueXof,
  };
}
