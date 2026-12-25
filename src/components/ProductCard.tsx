import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import { useStore } from '../context/StoreContext';
import { formatXof } from '../utils/commerce';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  tone?: 'light' | 'dark';
}

export function ProductCard({ product, tone = 'light' }: ProductCardProps) {
  const { addToCart } = useStore();
  const isDark = tone === 'dark';
  const outOfStock = !product.available || product.stock <= 0;
  const stockLabel = outOfStock
    ? 'Rupture'
    : product.stock <= 3
    ? `Stock limité (${product.stock})`
    : 'En stock';

  return (
    <article
      className={`group flex flex-col h-full transition-transform duration-200 hover:-translate-y-0.5 ${
        isDark
          ? 'bg-[#121413] border border-white/10 hover:border-[#C9A24D]/50'
          : 'bg-white border border-black/8 hover:border-black/25'
      }`}
    >
      <Link
        to={`/produit/${product.id}`}
        className="block relative aspect-[4/3] w-full overflow-hidden focus-gold"
      >
        <ProductVisual
          src={product.imageUrl}
          alt={product.name}
          categorySlug={product.categorySlug}
          subcategory={product.subcategory}
          tone={tone}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 flex flex-col flex-1">
        {/* Clean unboxed metadata (zero-pill discipline) */}
        <div
          className={`flex items-center gap-2 text-xs mb-2 ${
            isDark ? 'text-white/60' : 'text-black/55'
          }`}
        >
          <span>{product.subcategory}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              outOfStock
                ? isDark
                  ? 'text-red-300'
                  : 'text-red-700'
                : isDark
                ? 'text-[#73C4A0]'
                : 'text-[#1B6B4A]'
            }
          >
            {stockLabel}
          </span>
        </div>

        <Link
          to={`/produit/${product.id}`}
          className={`text-base font-semibold leading-snug mb-1.5 hover:underline focus-gold ${
            isDark ? 'text-[#F7F6F2]' : 'text-[#111113]'
          }`}
        >
          {product.name}
        </Link>

        <p
          className={`text-sm leading-relaxed line-clamp-2 mb-5 ${
            isDark ? 'text-white/65' : 'text-black/65'
          }`}
        >
          {product.description}
        </p>

        <div
          className={`mt-auto pt-3.5 border-t flex items-center justify-between gap-3 ${
            isDark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <span
            className={`text-base font-semibold tabular-nums whitespace-nowrap ${
              isDark ? 'text-[#E2C882]' : 'text-[#111113]'
            }`}
          >
            {formatXof(product.priceXof)}
          </span>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            aria-label={`Ajouter ${product.name} au panier`}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-gold min-h-[38px] ${
              isDark
                ? 'bg-[#C9A24D] text-[#0A0A0B] hover:bg-[#E2C882]'
                : 'bg-[#0A0A0B] text-[#F7F6F2] hover:bg-[#8B6B23]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{outOfStock ? 'Indisponible' : 'Ajouter'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
