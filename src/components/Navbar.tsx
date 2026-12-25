import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'Mode', to: '/boutique/mode' },
  { label: 'Solaire', to: '/boutique/solaire' },
  { label: 'Électroménager', to: '/boutique/electromenager' },
  { label: 'Boutique', to: '/boutique' },
];

export function Navbar() {
  const { cartCount, setCartOpen } = useStore();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const headerBg =
    !isHome || scrolled || mobileOpen
      ? 'bg-[#0A0A0B]/95 backdrop-blur-md border-b border-white/10'
      : 'bg-gradient-to-b from-black/75 via-black/35 to-transparent border-b border-transparent';

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${headerBg}`}>
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <Link
          to="/"
          className="font-display text-xl md:text-2xl font-semibold tracking-[0.06em] text-[#F7F6F2] hover:text-[#E2C882] transition-colors whitespace-nowrap shrink-0 focus-gold"
        >
          SOUL CHEZ SHOP
        </Link>

        {/* Zone 2: 5 single-line navigation links */}
        <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active =
              link.to === '/'
                ? location.pathname === '/'
                : location.pathname === link.to ||
                  (link.to === '/boutique' && location.pathname.startsWith('/produit/'));
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors focus-gold ${
                  active
                    ? 'text-[#E2C882] border-[#C9A24D]'
                    : 'text-white/85 border-transparent hover:text-white hover:border-white/40'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Panier) + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide bg-[#C9A24D] text-[#0A0A0B] hover:bg-[#E2C882] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-gold min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Panier{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-white hover:text-[#E2C882] transition-colors cursor-pointer focus-gold"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu mobile"
          className="lg:hidden bg-[#0A0A0B] border-b border-white/10 px-5 py-4 flex flex-col gap-1 animate-scs-in"
        >
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`py-3 text-base font-medium border-b border-white/5 last:border-b-0 ${
                  active ? 'text-[#E2C882]' : 'text-white/90 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            to="/panier"
            className="py-3 text-base font-medium text-white/90 hover:text-white border-t border-white/10 mt-1"
          >
            Voir le panier complet
          </Link>
        </nav>
      )}
    </header>
  );
}
