import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppUrl, CATEGORY_LABELS, formatXof } from '../utils/commerce';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart, settings } = useStore();
  const [quantity, setQuantity] = useState(1);

  const product = products.find((p) => p.id === id || p.slug === id);

  if (!product) {
    return (
      <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-32 pb-20 px-5">
        <div className="max-w-xl mx-auto text-center space-y-5 bg-white border border-black/10 p-10">
          <h1 className="font-display text-3xl font-semibold">Produit introuvable</h1>
          <p className="text-sm text-black/65">
            Cet article n&apos;est plus disponible dans notre catalogue.
          </p>
          <Link
            to="/boutique"
            className="inline-block px-6 py-3 bg-[#0A0A0B] text-white text-sm font-semibold hover:bg-[#8B6B23] transition-colors"
          >
            Retour à la boutique
          </Link>
        </div>
      </main>
    );
  }

  const outOfStock = !product.available || product.stock <= 0;
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 3);

  const whatsappMessage = `Bonjour ${settings.brandName}, je suis intéressé par : ${product.name} (${formatXof(product.priceXof)}) — Quantité : ${quantity}. Pouvez-vous confirmer la disponibilité ?`;
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappMessage);

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-24 pb-20">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-black/55 mb-8">
          <Link to="/boutique" className="inline-flex items-center gap-1.5 hover:text-black">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Boutique</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/boutique/${product.categorySlug}`} className="hover:text-black">
            {CATEGORY_LABELS[product.categorySlug]}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-black/80">{product.name}</span>
        </div>

        {/* Contiguous PDP split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Product Image */}
          <div className="lg:col-span-7 bg-white border border-black/10 aspect-[4/3] overflow-hidden">
            <ProductVisual
              src={product.imageUrl}
              alt={product.name}
              categorySlug={product.categorySlug}
              subcategory={product.subcategory}
              tone={product.categorySlug === 'solaire' ? 'dark' : 'light'}
            />
          </div>

          {/* Right: Sticky Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center gap-2 text-xs text-black/60">
              <span>{CATEGORY_LABELS[product.categorySlug]}</span>
              <span aria-hidden="true">·</span>
              <span>{product.subcategory}</span>
              {product.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Article de démonstration</span>
                </>
              )}
            </div>

            <h1 className="font-display text-[clamp(2rem,3.2vw,3rem)] font-semibold leading-[1.08]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-4 pb-5 border-b border-black/10">
              <span className="text-2xl md:text-3xl font-semibold tabular-nums text-[#111113]">
                {formatXof(product.priceXof)}
              </span>
              <span
                className={`text-xs font-medium ${
                  outOfStock ? 'text-red-700' : 'text-[#1B6B4A]'
                }`}
              >
                {outOfStock
                  ? 'Actuellement en rupture'
                  : `${product.stock} unité${product.stock > 1 ? 's' : ''} en stock`}
              </span>
            </div>

            <p className="text-sm md:text-base text-black/75 leading-relaxed">
              {product.description}
            </p>

            {/* Specifications */}
            {product.specs.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <h2 className="text-xs font-semibold text-black/60">Caractéristiques clés</h2>
                <ul className="space-y-2">
                  {product.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-black/80">
                      <Check
                        className="w-4 h-4 text-[#1B6B4A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity & Actions */}
            <div className="pt-4 space-y-3 border-t border-black/10">
              {!outOfStock && (
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold text-black/70">Quantité</span>
                  <div className="inline-flex items-center bg-white border border-black/20">
                    <button
                      type="button"
                      aria-label="Diminuer la quantité"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 inline-flex items-center justify-center hover:bg-black/5 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Augmenter la quantité"
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 inline-flex items-center justify-center hover:bg-black/5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity)}
                className="w-full py-4 bg-[#0A0A0B] text-[#F7F6F2] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#8B6B23] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-gold"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>
                  {outOfStock
                    ? 'Produit indisponible'
                    : `Ajouter au panier — ${formatXof(product.priceXof * quantity)}`}
                </span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 border border-[#1B6B4A] text-[#1B6B4A] hover:bg-[#1B6B4A] hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors focus-gold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Commander via WhatsApp</span>
              </a>
            </div>

            <div className="pt-3 text-xs text-black/60 leading-relaxed space-y-1">
              <p>
                Livraison à {settings.city} : {formatXof(settings.bamakoDeliveryFeeXof)} (offerte dès{' '}
                {formatXof(settings.freeDeliveryThresholdXof)}).
              </p>
              <p>
                Paiement à la livraison, Orange Money ou Moov Money (confirmation manuelle par notre
                équipe).
              </p>
            </div>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-black/10">
            <h2 className="font-display text-3xl font-semibold mb-8">
              Dans la même collection
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} tone="light" />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
