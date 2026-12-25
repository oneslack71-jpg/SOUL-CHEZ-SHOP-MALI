import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  deleteOrderAdmin,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  fetchOrdersAdmin,
  removeProduct,
  saveStoreSettings,
  seedDemoCatalogAdmin,
  updateOrderAdmin,
  upsertCategory,
  upsertProduct,
} from '../../firebase/storeService';
import {
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  computeSalesStats,
  formatXof,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../../utils/commerce';
import { AdminProductForm } from './AdminProductForm';
import type {
  Category,
  CustomerOrder,
  OrderStatus,
  PaymentStatus,
  Product,
  StoreSettings,
} from '../../types/store';

type AdminTab = 'overview' | 'products' | 'orders' | 'categories' | 'settings';

export function AdminPage() {
  const { user, authReady, isAdmin, signInAdmin, signOutAdmin, settings, refreshCatalog } =
    useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [prods, cats, ords] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllCategoriesAdmin(),
        fetchOrdersAdmin(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
    } catch (err) {
      console.error(err);
      setErrorMsg('Impossible de charger les données Firestore. Vérifiez les règles de sécurité.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleSeedDemo = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const count = await seedDemoCatalogAdmin();
      await loadAdminData();
      await refreshCatalog();
      notify(`${count} produits de démonstration et 3 catégories ont été enregistrés dans Firestore.`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Échec de l’initialisation du catalogue de démonstration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (
    id: string,
    payload: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => {
    await upsertProduct(id, payload, isNew);
    setEditingProduct(undefined);
    await loadAdminData();
    await refreshCatalog();
    notify(isNew ? 'Produit ajouté au catalogue.' : 'Produit mis à jour.');
  };

  const handleDeleteProduct = async (product: Product) => {
    setErrorMsg(null);
    try {
      await removeProduct(product.id);
      await loadAdminData();
      await refreshCatalog();
      notify(`« ${product.name} » supprimé.`);
    } catch {
      setErrorMsg('Impossible de supprimer ce produit.');
    }
  };

  const handleOrderUpdate = async (
    order: CustomerOrder,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    adminNote: string
  ) => {
    try {
      await updateOrderAdmin(order.id, { status, paymentStatus, adminNote });
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status, paymentStatus, adminNote } : o))
      );
      notify(`Commande ${order.orderNumber} mise à jour.`);
    } catch {
      setErrorMsg('Impossible de mettre à jour cette commande.');
    }
  };

  const handleDeleteOrder = async (order: CustomerOrder) => {
    try {
      await deleteOrderAdmin(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      notify(`Commande ${order.orderNumber} supprimée.`);
    } catch {
      setErrorMsg('Impossible de supprimer cette commande.');
    }
  };

  const handleCategoryUpdate = async (cat: Category, name: string, description: string, active: boolean) => {
    try {
      await upsertCategory(
        cat.id,
        {
          slug: cat.slug,
          name,
          description,
          sortOrder: cat.sortOrder,
          active,
        },
        false
      );
      await loadAdminData();
      await refreshCatalog();
      notify(`Catégorie « ${name} » mise à jour.`);
    } catch {
      setErrorMsg('Erreur lors de la mise à jour de la catégorie.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMsg(null);
    try {
      await saveStoreSettings(settingsDraft);
      await refreshCatalog();
      notify('Paramètres de la boutique enregistrés.');
    } catch {
      setErrorMsg('Impossible d’enregistrer les paramètres.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Auth loading gate
  if (!authReady) {
    return (
      <main className="min-h-screen bg-[#0A0A0B] text-white pt-32 flex justify-center">
        <p className="text-sm text-white/65">Vérification de la session administrateur...</p>
      </main>
    );
  }

  // Protected login screen (zero hardcoded credentials)
  if (!user) {
    return (
      <main className="min-h-screen bg-[#0A0A0B] text-[#F7F6F2] pt-32 pb-20 px-5 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#131316] border border-white/12 p-8 md:p-10 space-y-6 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#E2C882]">
            Administration
          </h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Connectez-vous avec votre compte Google administrateur autorisé pour gérer les produits,
            les stocks, les commandes clients et les paramètres de SOUL CHEZ SHOP.
          </p>
          <button
            type="button"
            onClick={() => void signInAdmin()}
            className="w-full py-3.5 px-6 bg-[#C9A24D] text-[#0A0A0B] text-sm font-semibold hover:bg-[#E2C882] transition-colors cursor-pointer focus-gold"
          >
            Se connecter avec Google
          </button>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-[#0A0A0B] text-[#F7F6F2] pt-32 pb-20 px-5 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#131316] border border-red-400/30 p-8 space-y-5 text-center">
          <ShieldAlert className="w-8 h-8 text-red-300 mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold">Accès non autorisé</h1>
          <p className="text-sm text-white/70 leading-relaxed">
            Le compte <span className="text-white font-medium">{user.email}</span> ne dispose pas
            des droits d&apos;administration sur cette boutique.
          </p>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="px-5 py-2.5 border border-white/25 text-sm font-medium hover:border-white cursor-pointer"
          >
            Se déconnecter
          </button>
        </div>
      </main>
    );
  }

  const stats = computeSalesStats(orders);
  const lowStockProducts = products.filter((p) => p.stock <= 5);

  return (
    <main className="min-h-screen bg-[#F5F4F0] text-[#111113] pt-24 pb-20">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 space-y-8">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-black/10">
          <div>
            <p className="text-xs font-semibold text-[#8B6B23] mb-1">
              Espace propriétaire · {user.email}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold">
              Tableau de bord administrateur
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAdminData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-black/15 text-xs font-semibold hover:border-black cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-black/15 text-xs font-semibold text-black/75 hover:text-red-700 hover:border-red-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Feedback / Error banners */}
        {feedback && (
          <div className="p-3.5 bg-[#EDF5F1] border border-[#1B6B4A]/30 text-[#134D35] text-sm">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Navigation tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-black/5 w-fit">
          {(
            [
              ['overview', 'Vue d’ensemble'],
              ['products', `Produits (${products.length})`],
              ['orders', `Commandes (${orders.length})`],
              ['categories', `Catégories (${categories.length})`],
              ['settings', 'Paramètres'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === key ? 'bg-[#0A0A0B] text-white' : 'text-black/70 hover:text-black'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-black/10 p-5 space-y-1">
                <p className="text-xs text-black/55">CA commandes réelles</p>
                <p className="text-2xl font-semibold tabular-nums text-[#111113]">
                  {formatXof(stats.realRevenueXof)}
                </p>
                <p className="text-xs text-black/55">Hors commandes annulées / démo</p>
              </div>
              <div className="bg-white border border-black/10 p-5 space-y-1">
                <p className="text-xs text-black/55">Commandes réelles</p>
                <p className="text-2xl font-semibold tabular-nums">{stats.realOrderCount}</p>
                <p className="text-xs text-[#8B6B23]">
                  {stats.pendingRealCount} en attente de confirmation
                </p>
              </div>
              <div className="bg-white border border-black/10 p-5 space-y-1">
                <p className="text-xs text-black/55">Produits enregistrés</p>
                <p className="text-2xl font-semibold tabular-nums">{products.length}</p>
                <p className="text-xs text-black/55">
                  {products.filter((p) => p.isDemo).length} marqués démo
                </p>
              </div>
              <div className="bg-white border border-black/10 p-5 space-y-1">
                <p className="text-xs text-black/55">Alertes stock bas (≤ 5)</p>
                <p className="text-2xl font-semibold tabular-nums">{lowStockProducts.length}</p>
                <p className="text-xs text-black/55">
                  {stats.demoOrderCount > 0
                    ? `${stats.demoOrderCount} commande(s) démo isolée(s)`
                    : 'Aucune commande démo'}
                </p>
              </div>
            </div>

            {products.length === 0 && (
              <div className="bg-white border border-[#8B6B23]/40 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-semibold text-base">
                    Base de données Firestore prête à être initialisée
                  </h2>
                  <p className="text-sm text-black/65">
                    Importez les 9 produits de démonstration et les 3 catégories pour commencer
                    immédiatement, puis modifiez ou supprimez-les selon votre inventaire réel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSeedDemo()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-[#8B6B23] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Database className="w-4 h-4" />
                  <span>Importer le catalogue de démo</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-black/65">
                Ajoutez, modifiez ou retirez des articles de la boutique. Les articles de
                démonstration sont clairement identifiés.
              </p>
              <div className="flex gap-2">
                {products.length === 0 && (
                  <button
                    type="button"
                    onClick={() => void handleSeedDemo()}
                    className="px-4 py-2.5 border border-black/20 bg-white text-xs font-semibold hover:border-black cursor-pointer"
                  >
                    Importer démo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un produit</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-black/10 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-black/10 bg-[#FBFBF9] text-xs text-black/60">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Produit</th>
                    <th className="py-3 px-4 font-semibold">Catégorie</th>
                    <th className="py-3 px-4 font-semibold">Prix (FCFA)</th>
                    <th className="py-3 px-4 font-semibold">Stock</th>
                    <th className="py-3 px-4 font-semibold">Origine</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-black/55">
                        Aucun produit enregistré dans Firestore.
                      </td>
                    </tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p.id} className="hover:bg-black/[0.015]">
                        <td className="py-3 px-4 font-medium">{p.name}</td>
                        <td className="py-3 px-4 text-black/65">
                          {CATEGORY_LABELS[p.categorySlug]} · {p.subcategory}
                        </td>
                        <td className="py-3 px-4 tabular-nums font-medium">
                          {formatXof(p.priceXof)}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          {p.stock} {!p.available && '· Masqué'}
                        </td>
                        <td className="py-3 px-4 text-xs text-black/60">
                          {p.isDemo ? 'Démo' : 'Réel'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            aria-label={`Modifier ${p.name}`}
                            className="p-1.5 text-black/70 hover:text-[#8B6B23] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p)}
                            aria-label={`Supprimer ${p.name}`}
                            className="p-1.5 text-black/55 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white border border-black/10 p-12 text-center text-sm text-black/60">
                Aucune commande client enregistrée pour le moment.
              </div>
            ) : (
              orders.map((ord) => (
                <article
                  key={ord.id}
                  className="bg-white border border-black/10 p-5 md:p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-black/8">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs text-black/55">
                        <span className="font-mono font-semibold text-black">
                          {ord.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ord.isDemo ? 'Commande démo' : 'Commande réelle'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{PAYMENT_METHOD_LABELS[ord.paymentMethod]}</span>
                      </div>
                      <p className="text-sm font-semibold">
                        {ord.customerName} —{' '}
                        <span className="tabular-nums font-normal text-black/70">{ord.phone}</span>{' '}
                        ({ord.city})
                      </p>
                      <p className="text-xs text-black/60">{ord.address}</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-lg font-semibold tabular-nums text-[#8B6B23]">
                        {formatXof(ord.totalXof)}
                      </p>
                      <p className="text-xs text-black/60">
                        {ord.fulfillment === 'pickup' ? 'Retrait en boutique' : 'Livraison'}
                      </p>
                    </div>
                  </div>

                  <ul className="text-xs text-black/75 space-y-1">
                    {ord.items.map((it) => (
                      <li key={it.productId}>
                        {it.quantity}× {it.name} ({formatXof(it.priceXof * it.quantity)})
                      </li>
                    ))}
                  </ul>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-semibold text-black/60 mb-1">
                        Statut commande
                      </label>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void handleOrderUpdate(
                            ord,
                            e.target.value as OrderStatus,
                            ord.paymentStatus,
                            ord.adminNote
                          )
                        }
                        className="w-full px-3 py-2 bg-white border border-black/20 text-xs"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-black/60 mb-1">
                        Vérification paiement
                      </label>
                      <select
                        value={ord.paymentStatus}
                        onChange={(e) =>
                          void handleOrderUpdate(
                            ord,
                            ord.status,
                            e.target.value as PaymentStatus,
                            ord.adminNote
                          )
                        }
                        className="w-full px-3 py-2 bg-white border border-black/20 text-xs"
                      >
                        {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((ps) => (
                          <option key={ps} value={ps}>
                            {PAYMENT_STATUS_LABELS[ps]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end gap-2">
                      <a
                        href={buildWhatsAppUrl(
                          ord.whatsapp || ord.phone,
                          `Bonjour ${ord.customerName}, concernant votre commande ${ord.orderNumber} chez ${settings.brandName} : `
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1B6B4A] text-white text-xs font-semibold hover:bg-[#23825B]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp client</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDeleteOrder(ord)}
                        aria-label={`Supprimer la commande ${ord.orderNumber}`}
                        className="p-2 border border-black/15 text-black/55 hover:text-red-700 hover:border-red-300 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <CategoryEditorCard key={cat.id} category={cat} onSave={handleCategoryUpdate} />
            ))}
          </div>
        )}

        {/* TAB: SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-black/10 p-6 md:p-8 max-w-3xl space-y-6"
          >
            <h2 className="font-display text-2xl font-semibold pb-3 border-b border-black/10">
              Paramètres de la boutique
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="set-brand" className="block text-xs font-semibold text-black/70 mb-1">
                  Nom de la boutique
                </label>
                <input
                  id="set-brand"
                  type="text"
                  value={settingsDraft.brandName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                  className="w-full px-3 py-2 border border-black/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-wa" className="block text-xs font-semibold text-black/70 mb-1">
                  Numéro WhatsApp Business (avec indicatif)
                </label>
                <input
                  id="set-wa"
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  placeholder="+22370000000"
                  className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-phone" className="block text-xs font-semibold text-black/70 mb-1">
                  Téléphone affiché
                </label>
                <input
                  id="set-phone"
                  type="text"
                  value={settingsDraft.phoneDisplay}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, phoneDisplay: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-black/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-email" className="block text-xs font-semibold text-black/70 mb-1">
                  E-mail contact
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className="w-full px-3 py-2 border border-black/20 text-sm"
                />
              </div>
              <div>
                <label htmlFor="set-bamako" className="block text-xs font-semibold text-black/70 mb-1">
                  Frais livraison Bamako (FCFA)
                </label>
                <input
                  id="set-bamako"
                  type="number"
                  min={0}
                  value={settingsDraft.bamakoDeliveryFeeXof}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bamakoDeliveryFeeXof: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-regions" className="block text-xs font-semibold text-black/70 mb-1">
                  Frais livraison régions (FCFA)
                </label>
                <input
                  id="set-regions"
                  type="number"
                  min={0}
                  value={settingsDraft.regionsDeliveryFeeXof}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      regionsDeliveryFeeXof: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-free" className="block text-xs font-semibold text-black/70 mb-1">
                  Seuil livraison offerte (FCFA)
                </label>
                <input
                  id="set-free"
                  type="number"
                  min={0}
                  value={settingsDraft.freeDeliveryThresholdXof}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      freeDeliveryThresholdXof: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-black/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="set-address" className="block text-xs font-semibold text-black/70 mb-1">
                  Adresse boutique
                </label>
                <input
                  id="set-address"
                  type="text"
                  value={settingsDraft.address}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                  className="w-full px-3 py-2 border border-black/20 text-sm"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-black/10">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.orangeMoneyEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, orangeMoneyEnabled: e.target.checked })
                  }
                  className="accent-[#8B6B23]"
                />
                <span>Activer l&apos;option Orange Money (vérification manuelle)</span>
              </label>
              <input
                type="text"
                maxLength={240}
                value={settingsDraft.orangeMoneyInfo}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, orangeMoneyInfo: e.target.value })
                }
                className="w-full px-3 py-2 border border-black/20 text-xs"
              />

              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.moovMoneyEnabled}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, moovMoneyEnabled: e.target.checked })
                  }
                  className="accent-[#8B6B23]"
                />
                <span>Activer l&apos;option Moov Money (vérification manuelle)</span>
              </label>
              <input
                type="text"
                maxLength={240}
                value={settingsDraft.moovMoneyInfo}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, moovMoneyInfo: e.target.value })
                }
                className="w-full px-3 py-2 border border-black/20 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-3 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'Enregistrement...' : 'Enregistrer les paramètres'}
            </button>
          </form>
        )}
      </div>

      {editingProduct !== undefined && (
        <AdminProductForm
          initial={editingProduct}
          categories={categories}
          onSave={handleSaveProduct}
          onCancel={() => setEditingProduct(undefined)}
        />
      )}
    </main>
  );
}

function CategoryEditorCard({
  category,
  onSave,
}: {
  category: Category;
  onSave: (cat: Category, name: string, description: string, active: boolean) => Promise<void>;
}) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description);
  const [active, setActive] = useState(category.active);

  return (
    <div className="bg-white border border-black/10 p-5 space-y-3">
      <p className="text-xs font-mono text-black/50">{category.slug}</p>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label={`Nom de la catégorie ${category.slug}`}
        className="w-full px-3 py-2 border border-black/20 text-sm font-semibold"
      />
      <textarea
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label={`Description de la catégorie ${category.slug}`}
        className="w-full px-3 py-2 border border-black/20 text-xs"
      />
      <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-[#1B6B4A]"
        />
        <span>Catégorie visible</span>
      </label>
      <button
        type="button"
        onClick={() => void onSave(category, name, description, active)}
        className="w-full py-2 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-[#8B6B23] cursor-pointer"
      >
        Enregistrer
      </button>
    </div>
  );
}
