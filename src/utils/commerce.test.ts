import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatXof,
  generateOrderNumber,
  calculateCartTotals,
  filterAndSortProducts,
  validateCheckoutForm,
  buildWhatsAppOrderMessage,
  computeSalesStats,
  slugify,
} from './commerce';
import type { Product, CustomerOrder } from '../types/store';

test('formatXof formats numbers with French space separators and FCFA suffix', () => {
  assert.equal(formatXof(0), '0 FCFA');
  assert.equal(formatXof(45000), '45 000 FCFA');
  assert.equal(formatXof(1250000), '1 250 000 FCFA');
});

test('generateOrderNumber matches strict SCS-XXXXXXXX Firestore regex', () => {
  const orderNum = generateOrderNumber(new Date('2026-12-25T00:00:00Z'), () => 0.1);
  assert.match(orderNum, /^SCS-[A-Z0-9]{6,12}$/);
  assert.equal(orderNum.startsWith('SCS-26'), true);
});

test('slugify removes French accents and special chars', () => {
  assert.equal(slugify('Énergie Solaire & Lithium 48V!'), 'energie-solaire-lithium-48v');
});

test('calculateCartTotals computes Bamako fee, region fee, pickup free, and free threshold', () => {
  const settings = {
    bamakoDeliveryFeeXof: 2500,
    regionsDeliveryFeeXof: 6000,
    freeDeliveryThresholdXof: 250000,
  };
  const smallItems = [{ priceXof: 45000, quantity: 2 }];
  assert.deepEqual(calculateCartTotals(smallItems, settings, 'delivery', 'Bamako'), {
    subtotalXof: 90000,
    deliveryFeeXof: 2500,
    totalXof: 92500,
    qualifiesForFreeDelivery: false,
  });
  assert.deepEqual(calculateCartTotals(smallItems, settings, 'delivery', 'Sikasso'), {
    subtotalXof: 90000,
    deliveryFeeXof: 6000,
    totalXof: 96000,
    qualifiesForFreeDelivery: false,
  });
  assert.deepEqual(calculateCartTotals(smallItems, settings, 'pickup', 'Bamako'), {
    subtotalXof: 90000,
    deliveryFeeXof: 0,
    totalXof: 90000,
    qualifiesForFreeDelivery: false,
  });
  const bigItems = [{ priceXof: 300000, quantity: 1 }];
  assert.deepEqual(calculateCartTotals(bigItems, settings, 'delivery', 'Bamako'), {
    subtotalXof: 300000,
    deliveryFeeXof: 0,
    totalXof: 300000,
    qualifiesForFreeDelivery: true,
  });
});

test('filterAndSortProducts handles category, search, stock, and price sorting', () => {
  const sample: Product[] = [
    {
      id: 'p1',
      slug: 'a',
      name: 'Sneakers Noir Or',
      description: 'Cuir premium',
      priceXof: 65000,
      categoryId: 'mode',
      categorySlug: 'mode',
      subcategory: 'Chaussures',
      stock: 5,
      available: true,
      featured: true,
      imageUrl: '',
      specs: [],
      isDemo: true,
    },
    {
      id: 'p2',
      slug: 'b',
      name: 'Batterie Lithium 5kWh',
      description: 'LiFePO4 haute durée',
      priceXof: 780000,
      categoryId: 'solaire',
      categorySlug: 'solaire',
      subcategory: 'Batteries Lithium',
      stock: 0,
      available: true,
      featured: false,
      imageUrl: '',
      specs: [],
      isDemo: true,
    },
    {
      id: 'p3',
      slug: 'c',
      name: 'Parfum Oud Royal',
      description: 'Eau de parfum intense',
      priceXof: 48000,
      categoryId: 'mode',
      categorySlug: 'mode',
      subcategory: 'Parfums',
      stock: 8,
      available: true,
      featured: false,
      imageUrl: '',
      specs: [],
      isDemo: true,
    },
  ];
  assert.equal(filterAndSortProducts(sample, { search: 'lithium' }).length, 1);
  assert.equal(filterAndSortProducts(sample, { inStockOnly: true }).length, 2);
  assert.deepEqual(
    filterAndSortProducts(sample, { categorySlug: 'mode', sortBy: 'price_asc' }).map((p) => p.id),
    ['p3', 'p1']
  );
});

test('validateCheckoutForm rejects empty fields and accepts valid pickup or delivery', () => {
  const invalid = validateCheckoutForm({
    customerName: '',
    phone: '123',
    whatsapp: '',
    address: '',
    city: 'Bamako',
    fulfillment: 'delivery',
    paymentMethod: 'cod',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);

  const validPickup = validateCheckoutForm({
    customerName: 'Amadou Diallo',
    phone: '+223 76 11 22 33',
    whatsapp: '',
    address: '',
    city: 'Bamako',
    fulfillment: 'pickup',
    paymentMethod: 'orange_money',
    notes: '',
  });
  assert.equal(validPickup.valid, true);
});

test('buildWhatsAppOrderMessage includes order number, FCFA total, and honest payment note', () => {
  const msg = buildWhatsAppOrderMessage(
    {
      orderNumber: 'SCS-26AB12CD',
      customerName: 'Fatoumata Traoré',
      phone: '+22370001122',
      city: 'Bamako',
      address: 'ACI 2000',
      fulfillment: 'delivery',
      paymentMethod: 'orange_money',
      items: [{ productId: 'p1', name: 'Parfum Oud', priceXof: 48000, quantity: 2 }],
      subtotalXof: 96000,
      deliveryFeeXof: 2500,
      totalXof: 98500,
      notes: 'Appeler avant livraison',
    },
    'SOUL CHEZ SHOP'
  );
  assert.match(msg, /SCS-26AB12CD/);
  assert.match(msg, /98 500 FCFA/);
  assert.match(msg, /Orange Money \(à confirmer\)/);
});

test('computeSalesStats separates real orders from demo orders and ignores cancelled', () => {
  const orders: CustomerOrder[] = [
    {
      id: 'o1',
      orderNumber: 'SCS-26AAAAAA',
      customerName: 'A',
      phone: '12345678',
      whatsapp: '',
      address: 'ACI',
      city: 'Bamako',
      fulfillment: 'delivery',
      paymentMethod: 'cod',
      paymentStatus: 'unverified',
      status: 'confirmed',
      items: [],
      subtotalXof: 50000,
      deliveryFeeXof: 2500,
      totalXof: 52500,
      notes: '',
      adminNote: '',
      isDemo: false,
    },
    {
      id: 'o2',
      orderNumber: 'SCS-26BBBBBB',
      customerName: 'B',
      phone: '12345678',
      whatsapp: '',
      address: 'ACI',
      city: 'Bamako',
      fulfillment: 'delivery',
      paymentMethod: 'cod',
      paymentStatus: 'unverified',
      status: 'cancelled',
      items: [],
      subtotalXof: 80000,
      deliveryFeeXof: 0,
      totalXof: 80000,
      notes: '',
      adminNote: '',
      isDemo: false,
    },
    {
      id: 'o3',
      orderNumber: 'SCS-26CCCCCC',
      customerName: 'Demo',
      phone: '12345678',
      whatsapp: '',
      address: 'Demo',
      city: 'Bamako',
      fulfillment: 'delivery',
      paymentMethod: 'orange_money',
      paymentStatus: 'unverified',
      status: 'pending',
      items: [],
      subtotalXof: 100000,
      deliveryFeeXof: 2500,
      totalXof: 102500,
      notes: '',
      adminNote: '',
      isDemo: true,
    },
  ];
  const stats = computeSalesStats(orders);
  assert.equal(stats.realOrderCount, 2);
  assert.equal(stats.demoOrderCount, 1);
  assert.equal(stats.realRevenueXof, 52500);
  assert.equal(stats.demoRevenueXof, 102500);
});
