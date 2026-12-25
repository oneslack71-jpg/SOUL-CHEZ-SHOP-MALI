import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { DEFAULT_STORE_SETTINGS, SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedCatalog';
import type {
  Category,
  CustomerOrder,
  OrderStatus,
  PaymentStatus,
  Product,
  StoreSettings,
} from '../types/store';

export async function fetchPublicCategories(): Promise<Category[]> {
  try {
    const q = query(
      collection(db, 'categories'),
      where('active', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    console.warn('Chargement des catégories Firestore impossible :', err);
    return [];
  }
}

export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('available', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    console.warn('Chargement du catalogue Firestore impossible :', err);
    return [];
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }
}

export async function fetchAllCategoriesAdmin(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (snap.exists()) {
      return { ...DEFAULT_STORE_SETTINGS, ...(snap.data() as Partial<StoreSettings>) };
    }
    return DEFAULT_STORE_SETTINGS;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(settings: Omit<StoreSettings, 'updatedAt'>): Promise<void> {
  const path = 'settings/store';
  try {
    const refDoc = doc(db, 'settings', 'store');
    await setDoc(refDoc, {
      brandName: settings.brandName.trim().slice(0, 80),
      whatsappNumber: settings.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 20),
      phoneDisplay: settings.phoneDisplay.trim().slice(0, 30),
      email: settings.email.trim().slice(0, 120),
      address: settings.address.trim().slice(0, 200),
      city: settings.city.trim().slice(0, 80),
      bamakoDeliveryFeeXof: Math.max(0, Math.round(settings.bamakoDeliveryFeeXof)),
      regionsDeliveryFeeXof: Math.max(0, Math.round(settings.regionsDeliveryFeeXof)),
      freeDeliveryThresholdXof: Math.max(0, Math.round(settings.freeDeliveryThresholdXof)),
      orangeMoneyEnabled: Boolean(settings.orangeMoneyEnabled),
      orangeMoneyInfo: settings.orangeMoneyInfo.trim().slice(0, 240),
      moovMoneyEnabled: Boolean(settings.moovMoneyEnabled),
      moovMoneyInfo: settings.moovMoneyInfo.trim().slice(0, 240),
      instagramUrl: settings.instagramUrl.trim().slice(0, 200),
      facebookUrl: settings.facebookUrl.trim().slice(0, 200),
      tiktokUrl: settings.tiktokUrl.trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function upsertProduct(
  productId: string,
  payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `products/${productId}`;
  try {
    const refDoc = doc(db, 'products', productId);
    const sanitized = {
      slug: payload.slug.slice(0, 100),
      name: payload.name.trim().slice(0, 120),
      description: payload.description.trim().slice(0, 1500),
      priceXof: Math.max(0, Math.round(payload.priceXof)),
      categoryId: payload.categoryId,
      categorySlug: payload.categorySlug,
      subcategory: payload.subcategory.trim().slice(0, 60),
      stock: Math.max(0, Math.round(payload.stock)),
      available: Boolean(payload.available),
      featured: Boolean(payload.featured),
      imageUrl: payload.imageUrl.trim().slice(0, 600),
      specs: payload.specs.map((s) => s.trim()).filter(Boolean).slice(0, 10),
      isDemo: Boolean(payload.isDemo),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(refDoc, { ...sanitized, createdAt: serverTimestamp() });
    } else {
      await updateDoc(refDoc, sanitized);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function upsertCategory(
  categoryId: string,
  payload: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    const refDoc = doc(db, 'categories', categoryId);
    const sanitized = {
      slug: payload.slug.slice(0, 40),
      name: payload.name.trim().slice(0, 80),
      description: payload.description.trim().slice(0, 300),
      sortOrder: Math.max(0, Math.round(payload.sortOrder)),
      active: Boolean(payload.active),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(refDoc, { ...sanitized, createdAt: serverTimestamp() });
    } else {
      await updateDoc(refDoc, sanitized);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function createCustomerOrder(
  order: Omit<CustomerOrder, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const orderId = order.orderNumber;
  const path = `orders/${orderId}`;
  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber: order.orderNumber,
      customerName: order.customerName.trim().slice(0, 100),
      phone: order.phone.trim().slice(0, 30),
      whatsapp: order.whatsapp.trim().slice(0, 30),
      address: order.address.trim().slice(0, 240),
      city: order.city.trim().slice(0, 80),
      fulfillment: order.fulfillment,
      paymentMethod: order.paymentMethod,
      paymentStatus: 'unverified' as PaymentStatus,
      status: 'pending' as OrderStatus,
      items: order.items.slice(0, 30).map((it) => ({
        productId: it.productId,
        name: it.name.slice(0, 140),
        priceXof: Math.max(0, Math.round(it.priceXof)),
        quantity: Math.min(99, Math.max(1, Math.round(it.quantity))),
        ...(it.imageUrl ? { imageUrl: it.imageUrl.slice(0, 600) } : {}),
        ...(it.categorySlug ? { categorySlug: it.categorySlug } : {}),
      })),
      subtotalXof: Math.max(0, Math.round(order.subtotalXof)),
      deliveryFeeXof: Math.max(0, Math.round(order.deliveryFeeXof)),
      totalXof: Math.max(0, Math.round(order.subtotalXof)) + Math.max(0, Math.round(order.deliveryFeeXof)),
      notes: order.notes.trim().slice(0, 500),
      adminNote: '',
      isDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchOrdersAdmin(): Promise<CustomerOrder[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerOrder, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function updateOrderAdmin(
  orderId: string,
  updates: { status: OrderStatus; paymentStatus: PaymentStatus; adminNote: string }
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      adminNote: updates.adminNote.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteOrderAdmin(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Seeds the initial demo categories, demo products, and default store settings
 * strictly when invoked explicitly by an authenticated administrator.
 */
export async function seedDemoCatalogAdmin(): Promise<number> {
  try {
    const batch = writeBatch(db);
    for (const cat of SEED_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
        active: cat.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of SEED_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        slug: prod.slug,
        name: prod.name,
        description: prod.description,
        priceXof: prod.priceXof,
        categoryId: prod.categoryId,
        categorySlug: prod.categorySlug,
        subcategory: prod.subcategory,
        stock: prod.stock,
        available: prod.available,
        featured: prod.featured,
        imageUrl: prod.imageUrl,
        specs: prod.specs,
        isDemo: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return SEED_PRODUCTS.length;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
}

/**
 * Uploads a product image file to Firebase Storage and returns its public download URL.
 */
export async function uploadProductImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storageRef = ref(storage, `products/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type || 'image/jpeg' });
  return getDownloadURL(storageRef);
}
