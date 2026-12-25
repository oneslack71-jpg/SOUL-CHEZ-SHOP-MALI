import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { CATEGORY_LABELS, filterAndSortProducts } from '../utils/commerce';
import type { CategorySlug } from '../types/store';

const VALID_SLUGS: CategorySlug[] = ['mode', 'solaire', 'electromenager'];

export function ShopPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const { products, catalogSource, catalogLoading } = useStore();

  const activeCategory: CategorySlug | 'all' =
    categorySlug && VALID_SLUGS.includes(categorySlug as CategorySlug)
      ? (categorySlug as CategorySlug)
      : 'all';

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'name_asc'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        categorySlug: activeCategory,
        inStockOnly,
        sortBy,
      }),
    [products, search, activeCategory, inStockOnly, sortBy]
  );

  const pageTitle =
    activeCategory === 'all' ? 'Notre Boutique' : CATEGORY_LABELS[activeCategory];

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-24 pb-20">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="pb-8 border-b border-black/10 space-y-3">
          <div className="flex items-center gap-2 text-xs text-black/55">
            <Link to="/" className="hover:text-black">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <span>{pageTitle}</span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-tight">
            {pageTitle}
          </h1>
          <p className="text-sm md:text-base text-black/65 max-w-2xl">
            Tous les prix sont affichés en FCFA (XOF).{' '}
            {catalogSource === 'demo_fallback' &&
              'Affichage du catalogue de démonstration — importez-le ou ajoutez vos produits depuis l’espace administrateur.'}
          </p>
        </div>

        {/* Category segmented controls + search & sort toolbar */}
        <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-black/10 mb-8">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-black/5 w-fit">
            <Link
              to="/boutique"
              className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-[#0A0A0B] text-[#F7F6F2]'
                  : 'text-black/70 hover:text-black'
              }`}
            >
              Tous
            </Link>
            {VALID_SLUGS.map((slug) => (
              <Link
                key={slug}
                to={`/boutique/${slug}`}
                className={`px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === slug
                    ? 'bg-[#0A0A0B] text-[#F7F6F2]'
                    : 'text-black/70 hover:text-black'
                }`}
              >
                {CATEGORY_LABELS[slug]}
              </Link>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-black/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="shop-search" className="sr-only">
                Rechercher un produit
              </label>
              <input
                id="shop-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un produit..."
                className="w-full sm:w-64 pl-9 pr-8 py-2.5 bg-white border border-black/15 text-sm focus:border-[#8B6B23] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-black/45 hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-black/50 shrink-0" aria-hidden="true" />
              <label htmlFor="shop-sort" className="sr-only">
                Trier les produits
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'featured' | 'price_asc' | 'price_desc' | 'name_asc'
                  )
                }
                className="py-2.5 px-3 bg-white border border-black/15 text-sm focus:border-[#8B6B23] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sélection mise en avant</option>
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option>
                <option value="name_asc">Nom (A–Z)</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-black/75 cursor-pointer whitespace-nowrap px-1">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#1B6B4A] w-4 h-4"
              />
              <span>En stock uniquement</span>
            </label>
          </div>
        </div>

        {/* Results count */}
        <p className="text-xs text-black/60 mb-6 tabular-nums">
          {catalogLoading
            ? 'Chargement du catalogue...'
            : `${visibleProducts.length} article${visibleProducts.length > 1 ? 's' : ''} affiché${visibleProducts.length > 1 ? 's' : ''}`}
        </p>

        {/* Grid */}
        {catalogLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="py-20 text-center bg-white border border-black/10 space-y-4">
            <h2 className="font-display text-2xl font-semibold">Aucun article trouvé</h2>
            <p className="text-sm text-black/65">
              Essayez d&apos;élargir votre recherche ou de changer de catégorie.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setInStockOnly(false);
                setSortBy('featured');
              }}
              className="px-5 py-2.5 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-[#8B6B23] transition-colors cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} tone="light" />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
