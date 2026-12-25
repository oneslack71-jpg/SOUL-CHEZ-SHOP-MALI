import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppCartMessage, buildWhatsAppUrl, formatXof } from '../utils/commerce';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotalXof,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useStore();

  if (!cartOpen) return null;

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildWhatsAppCartMessage(cart, cartSubtotalXof, settings.brandName)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Panier d’achat"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Fermer le panier"
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#0E0E10] text-[#F7F6F2] h-full border-l border-white/15 flex flex-col animate-scs-in">
        <div className="px-6 h-16 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#E2C882]">Votre panier</h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Fermer le tiroir du panier"
            className="w-10 h-10 inline-flex items-center justify-center text-white/80 hover:text-white cursor-pointer focus-gold"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-white/70">Votre panier est actuellement vide.</p>
              <Link
                to="/boutique"
                onClick={() => setCartOpen(false)}
                className="inline-block px-5 py-2.5 bg-[#C9A24D] text-[#0A0A0B] text-xs font-semibold hover:bg-[#E2C882] transition-colors"
              >
                Explorer la boutique
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 pb-5 border-b border-white/10 last:border-b-0"
              >
                <div className="w-20 h-20 shrink-0 overflow-hidden bg-[#17171B] border border-white/10">
                  <ProductVisual
                    src={item.imageUrl}
                    alt={item.name}
                    categorySlug={item.categorySlug}
                    tone="dark"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/produit/${item.productId}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-white hover:text-[#E2C882] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Retirer ${item.name} du panier`}
                        className="text-white/50 hover:text-red-300 p-1 cursor-pointer focus-gold"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#E2C882] tabular-nums mt-0.5">
                      {formatXof(item.priceXof)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-white/20">
                      <button
                        type="button"
                        aria-label={`Diminuer la quantité de ${item.name}`}
                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 inline-flex items-center justify-center hover:bg-white/10 cursor-pointer focus-gold"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Augmenter la quantité de ${item.name}`}
                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-8 inline-flex items-center justify-center hover:bg-white/10 cursor-pointer focus-gold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-white">
                      {formatXof(item.priceXof * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#0A0A0B] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/70">Sous-total</span>
              <span className="text-lg font-semibold tabular-nums text-[#E2C882]">
                {formatXof(cartSubtotalXof)}
              </span>
            </div>
            <p className="text-xs text-white/55">
              Livraison calculée à l’étape suivante selon votre ville.
            </p>
            <Link
              to="/commande"
              onClick={() => setCartOpen(false)}
              className="block w-full py-3.5 text-center bg-[#C9A24D] text-[#0A0A0B] text-sm font-semibold hover:bg-[#E2C882] transition-colors focus-gold"
            >
              Passer la commande
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 border border-[#2A8C62]/70 text-[#73C4A0] hover:bg-[#1B6B4A] hover:text-white text-sm font-medium transition-colors focus-gold"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Commander sur WhatsApp</span>
            </a>
            <Link
              to="/panier"
              onClick={() => setCartOpen(false)}
              className="block text-center text-xs text-white/65 hover:text-white underline underline-offset-4 pt-1"
            >
              Voir le panier détaillé
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
