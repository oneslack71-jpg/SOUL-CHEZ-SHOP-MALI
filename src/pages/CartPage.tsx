import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import { buildWhatsAppCartMessage, buildWhatsAppUrl, formatXof } from '../utils/commerce';

export function CartPage() {
  const { cart, cartSubtotalXof, updateCartQuantity, removeFromCart, clearCart, settings } =
    useStore();

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildWhatsAppCartMessage(cart, cartSubtotalXof, settings.brandName)
  );

  const remainingForFree = Math.max(0, settings.freeDeliveryThresholdXof - cartSubtotalXof);

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-24 pb-20">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-black/10 mb-8">
          <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.25rem)] font-semibold">
            Mon panier
          </h1>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs text-black/60 hover:text-red-700 underline underline-offset-4 cursor-pointer"
            >
              Vider le panier
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-white border border-black/10 py-20 px-6 text-center space-y-5">
            <h2 className="font-display text-2xl font-semibold">Votre panier est vide</h2>
            <p className="text-sm text-black/65">
              Découvrez nos collections mode, solutions solaires lithium et électroménager moderne.
            </p>
            <Link
              to="/boutique"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors"
            >
              <span>Parcourir la boutique</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 bg-white border border-black/10 divide-y divide-black/8">
              {cart.map((item) => (
                <div key={item.productId} className="p-5 md:p-6 flex flex-col sm:flex-row gap-5">
                  <Link
                    to={`/produit/${item.productId}`}
                    className="w-full sm:w-28 aspect-[4/3] sm:aspect-square shrink-0 overflow-hidden bg-[#F1EFEA]"
                  >
                    <ProductVisual
                      src={item.imageUrl}
                      alt={item.name}
                      categorySlug={item.categorySlug}
                      tone={item.categorySlug === 'solaire' ? 'dark' : 'light'}
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/produit/${item.productId}`}
                          className="text-base font-semibold hover:text-[#8B6B23]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-black/60 tabular-nums mt-0.5">
                          Prix unitaire : {formatXof(item.priceXof)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Supprimer ${item.name}`}
                        className="p-1.5 text-black/45 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-black/20">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                          aria-label={`Diminuer ${item.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-black/5 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                          aria-label={`Augmenter ${item.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-black/5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-base font-semibold tabular-nums">
                        {formatXof(item.priceXof * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <aside className="lg:col-span-4 bg-white border border-black/10 p-6 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-display text-2xl font-semibold pb-3 border-b border-black/10">
                Récapitulatif
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-black/65">Sous-total</span>
                  <span className="font-semibold tabular-nums">{formatXof(cartSubtotalXof)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/65">Livraison</span>
                  <span className="text-black/65">Calculée à la commande</span>
                </div>
              </div>
              {settings.freeDeliveryThresholdXof > 0 && (
                <p className="text-xs text-[#1B6B4A] pt-2 border-t border-black/8">
                  {remainingForFree === 0
                    ? 'Votre commande bénéficie de la livraison offerte.'
                    : `Ajoutez ${formatXof(remainingForFree)} pour profiter de la livraison offerte.`}
                </p>
              )}
              <Link
                to="/commande"
                className="block w-full py-3.5 bg-[#0A0A0B] text-white text-center text-sm font-semibold hover:bg-[#8B6B23] transition-colors focus-gold"
              >
                Passer la commande
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 border border-[#1B6B4A] text-[#1B6B4A] hover:bg-[#1B6B4A] hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-gold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Envoyer sur WhatsApp</span>
              </a>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
