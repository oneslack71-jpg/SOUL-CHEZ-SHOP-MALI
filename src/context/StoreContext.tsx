import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  testConnection,
} from '../firebase/config';
import {
  fetchPublicCategories,
  fetchPublicProducts,
  fetchStoreSettings,
} from '../firebase/storeService';
import { DEFAULT_STORE_SETTINGS, SEED_CATEGORIES, SEED_PRODUCTS } from '../data/seedCatalog';
import type { CartItem, Category, Product, StoreSettings } from '../types/store';

const CART_STORAGE_KEY = 'soul_chez_shop_cart_v1';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  catalogSource: 'firestore' | 'demo_fallback';
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotalXof: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it): it is CartItem =>
        typeof it?.productId === 'string' &&
        typeof it?.name === 'string' &&
        typeof it?.priceXof === 'number' &&
        typeof it?.quantity === 'number' &&
        it.quantity > 0
    );
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [catalogSource, setCatalogSource] = useState<'firestore' | 'demo_fallback'>('demo_fallback');
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Persist cart locally across navigation and reloads
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Verify Firestore connectivity once on boot
  useEffect(() => {
    void testConnection();
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [dbProducts, dbCategories, dbSettings] = await Promise.all([
        fetchPublicProducts(),
        fetchPublicCategories(),
        fetchStoreSettings(),
      ]);
      setSettings(dbSettings);
      if (dbCategories.length > 0) {
        setCategories(dbCategories);
      } else {
        setCategories(SEED_CATEGORIES);
      }
      if (dbProducts.length > 0) {
        setProducts(dbProducts);
        setCatalogSource('firestore');
      } else {
        setProducts(SEED_PRODUCTS);
        setCatalogSource('demo_fallback');
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Auth listener & admin privilege check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      if (
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
      ) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminSnap.exists() && currentUser.emailVerified);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (!product.available || product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: nextQty, maxStock: product.stock } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          priceXof: product.priceXof,
          quantity: Math.min(product.stock, Math.max(1, quantity)),
          imageUrl: product.imageUrl,
          categorySlug: product.categorySlug,
          maxStock: product.stock,
        },
      ];
    });
    setCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(i.maxStock || 99, quantity) } : i
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, it) => sum + it.quantity, 0),
    [cart]
  );

  const cartSubtotalXof = useMemo(
    () => cart.reduce((sum, it) => sum + it.priceXof * it.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      settings,
      catalogSource,
      catalogLoading,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotalXof,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      user,
      authReady,
      isAdmin,
      signInAdmin,
      signOutAdmin,
    }),
    [
      products,
      categories,
      settings,
      catalogSource,
      catalogLoading,
      refreshCatalog,
      cart,
      cartCount,
      cartSubtotalXof,
      cartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      user,
      authReady,
      isAdmin,
      signInAdmin,
      signOutAdmin,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore doit être utilisé à l’intérieur de StoreProvider.');
  return ctx;
}
