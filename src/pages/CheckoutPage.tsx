import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { createCustomerOrder } from '../firebase/storeService';
import {
  calculateCartTotals,
  formatXof,
  generateOrderNumber,
  MALI_CITIES,
  PAYMENT_METHOD_LABELS,
  validateCheckoutForm,
} from '../utils/commerce';
import type { CheckoutFormData, CustomerOrder, PaymentMethod } from '../types/store';

export function CheckoutPage() {
  const { cart, settings, clearCart } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState<CheckoutFormData>({
    customerName: '',
    phone: '',
    whatsapp: '',
    address: '',
    city: 'Bamako',
    fulfillment: 'delivery',
    paymentMethod: 'cod',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totals = useMemo(
    () => calculateCartTotals(cart, settings, form.fulfillment, form.city),
    [cart, settings, form.fulfillment, form.city]
  );

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-32 pb-20 px-5">
        <div className="max-w-lg mx-auto bg-white border border-black/10 p-10 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold">Aucun article à commander</h1>
          <p className="text-sm text-black/65">
            Ajoutez d&apos;abord des produits à votre panier pour finaliser votre commande.
          </p>
          <Link
            to="/boutique"
            className="inline-block px-6 py-3 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors"
          >
            Visiter la boutique
          </Link>
        </div>
      </main>
    );
  }

  const availablePayments: PaymentMethod[] = ['cod'];
  if (settings.orangeMoneyEnabled) availablePayments.push('orange_money');
  if (settings.moovMoneyEnabled) availablePayments.push('moov_money');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = validateCheckoutForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const orderNumber = generateOrderNumber();
    const orderPayload: Omit<CustomerOrder, 'id' | 'createdAt' | 'updatedAt'> = {
      orderNumber,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim() || form.phone.trim(),
      address: form.fulfillment === 'pickup' ? 'Retrait en boutique' : form.address.trim(),
      city: form.city.trim(),
      fulfillment: form.fulfillment,
      paymentMethod: form.paymentMethod,
      paymentStatus: 'unverified',
      status: 'pending',
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        priceXof: item.priceXof,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        categorySlug: item.categorySlug,
      })),
      subtotalXof: totals.subtotalXof,
      deliveryFeeXof: totals.deliveryFeeXof,
      totalXof: totals.totalXof,
      notes: form.notes.trim(),
      adminNote: '',
      isDemo: false,
    };

    try {
      await createCustomerOrder(orderPayload);
      try {
        window.sessionStorage.setItem(
          `scs_receipt_${orderNumber}`,
          JSON.stringify(orderPayload)
        );
      } catch {
        // Ignore session storage errors
      }
      clearCart();
      navigate(`/commande-confirmee/${orderNumber}`, { state: { order: orderPayload } });
    } catch (err) {
      console.error(err);
      setSubmitError(
        'Nous n’avons pas pu enregistrer votre commande pour le moment. Vérifiez votre connexion et réessayez, ou utilisez WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-24 pb-20">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <Link
          to="/panier"
          className="inline-flex items-center gap-1.5 text-xs text-black/60 hover:text-black mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retour au panier</span>
        </Link>

        <h1 className="font-display text-[clamp(2.2rem,3.6vw,3.2rem)] font-semibold mb-8">
          Finaliser la commande
        </h1>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 bg-white border border-black/10 p-6 md:p-8 space-y-8">
            {submitError && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Coordinates */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold pb-2 border-b border-black/10">
                1. Coordonnées du client
              </h2>
              <div>
                <label htmlFor="customerName" className="block text-xs font-semibold text-black/75 mb-1.5">
                  Nom complet *
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Ex. Amadou Diallo"
                  className="w-full px-3.5 py-2.5 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="text-xs text-red-700 mt-1">{errors.customerName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-black/75 mb-1.5">
                    Téléphone *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+223 76 00 00 00"
                    className="w-full px-3.5 py-2.5 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
                  />
                  {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="whatsapp" className="block text-xs font-semibold text-black/75 mb-1.5">
                    Numéro WhatsApp (si différent)
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="+223 76 00 00 00"
                    className="w-full px-3.5 py-2.5 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
                  />
                  {errors.whatsapp && <p className="text-xs text-red-700 mt-1">{errors.whatsapp}</p>}
                </div>
              </div>
            </section>

            {/* Fulfillment */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold pb-2 border-b border-black/10">
                2. Livraison ou retrait
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, fulfillment: 'delivery' })}
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    form.fulfillment === 'delivery'
                      ? 'border-[#0A0A0B] bg-[#0A0A0B] text-white'
                      : 'border-black/15 hover:border-black/40'
                  }`}
                >
                  <div className="text-sm font-semibold">Livraison à domicile</div>
                  <div className={`text-xs mt-0.5 ${form.fulfillment === 'delivery' ? 'text-white/75' : 'text-black/60'}`}>
                    Bamako et régions du Mali
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, fulfillment: 'pickup' })}
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    form.fulfillment === 'pickup'
                      ? 'border-[#0A0A0B] bg-[#0A0A0B] text-white'
                      : 'border-black/15 hover:border-black/40'
                  }`}
                >
                  <div className="text-sm font-semibold">Retrait en boutique</div>
                  <div className={`text-xs mt-0.5 ${form.fulfillment === 'pickup' ? 'text-white/75' : 'text-black/60'}`}>
                    Gratuit · {settings.address}, {settings.city}
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block text-xs font-semibold text-black/75 mb-1.5">
                    Ville *
                  </label>
                  <select
                    id="city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
                  >
                    {MALI_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {form.fulfillment === 'delivery' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="block text-xs font-semibold text-black/75 mb-1.5">
                      Quartier / Adresse complète *
                    </label>
                    <input
                      id="address"
                      type="text"
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Ex. ACI 2000, près de l’avenue du Mali, porte 12"
                      className="w-full px-3.5 py-2.5 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
                    />
                    {errors.address && <p className="text-xs text-red-700 mt-1">{errors.address}</p>}
                  </div>
                )}
              </div>
            </section>

            {/* Payment Method (Honest Architecture) */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold pb-2 border-b border-black/10">
                3. Mode de paiement souhaité
              </h2>
              <div className="space-y-2.5">
                {availablePayments.map((method) => {
                  const selected = form.paymentMethod === method;
                  return (
                    <label
                      key={method}
                      className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                        selected ? 'border-[#8B6B23] bg-[#FBF9F2]' : 'border-black/15 hover:border-black/35'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        checked={selected}
                        onChange={() => setForm({ ...form, paymentMethod: method })}
                        className="mt-1 accent-[#8B6B23]"
                      />
                      <div className="text-sm">
                        <div className="font-semibold">{PAYMENT_METHOD_LABELS[method]}</div>
                        <p className="text-xs text-black/65 mt-0.5 leading-relaxed">
                          {method === 'cod' && 'Réglez en espèces ou Mobile Money à la réception de votre commande.'}
                          {method === 'orange_money' && settings.orangeMoneyInfo}
                          {method === 'moov_money' && settings.moovMoneyInfo}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
              <p className="flex items-start gap-2 text-xs text-black/60 leading-relaxed pt-1">
                <ShieldCheck className="w-4 h-4 text-[#1B6B4A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Aucun débit bancaire ni paiement Mobile Money n&apos;est validé automatiquement sur
                  ce site. Votre commande reste en attente de confirmation par notre équipe.
                </span>
              </p>
            </section>

            <div>
              <label htmlFor="notes" className="block text-xs font-semibold text-black/75 mb-1.5">
                Remarque pour la livraison (optionnel)
              </label>
              <textarea
                id="notes"
                rows={3}
                maxLength={500}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Horaires préférés, point de repère, pointure souhaitée..."
                className="w-full px-3.5 py-2.5 border border-black/20 text-sm focus:border-[#8B6B23] focus:outline-none"
              />
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-black/10 p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold pb-3 border-b border-black/10">
              Résumé de la commande
            </h2>
            <ul className="space-y-3 text-sm divide-y divide-black/6">
              {cart.map((item) => (
                <li key={item.productId} className="pt-3 first:pt-0 flex justify-between gap-3">
                  <span className="text-black/80">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-semibold tabular-nums whitespace-nowrap">
                    {formatXof(item.priceXof * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-black/10 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-black/65">Sous-total</span>
                <span className="tabular-nums font-medium">{formatXof(totals.subtotalXof)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-black/65">
                  {form.fulfillment === 'pickup' ? 'Retrait en boutique' : `Livraison (${form.city})`}
                </span>
                <span className="tabular-nums font-medium">
                  {totals.deliveryFeeXof === 0 ? 'Gratuit' : formatXof(totals.deliveryFeeXof)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-black/10 text-base font-semibold">
                <span>Total à régler</span>
                <span className="tabular-nums text-[#8B6B23]">{formatXof(totals.totalXof)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer disabled:opacity-55 focus-gold"
            >
              {submitting ? 'Enregistrement en cours...' : 'Confirmer la commande'}
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}
