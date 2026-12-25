import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CinematicHero } from '../components/CinematicHero';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export function HomePage() {
  const { products } = useStore();

  const modeProducts = products.filter((p) => p.categorySlug === 'mode').slice(0, 3);
  const solarProducts = products.filter((p) => p.categorySlug === 'solaire').slice(0, 3);
  const applianceProducts = products
    .filter((p) => p.categorySlug === 'electromenager')
    .slice(0, 3);

  return (
    <main>
      {/* SECTION 1 — CINEMATIC VIDEO HERO */}
      <CinematicHero />

      {/* SECTION 2 — MODE ET ACCESSOIRES (Light gallery contrast) */}
      <section id="mode" className="bg-[#F8F7F3] text-[#111113] py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-black/10">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#8B6B23]">
                01 · Mode et accessoires
              </p>
              <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-semibold leading-[1.08]">
                Exprimez votre style.
              </h2>
              <p className="text-base text-black/65 leading-relaxed">
                Chaussures en cuir, parfums signature et sacs à dos pensés pour accompagner chaque
                allure avec distinction.
              </p>
            </div>
            <Link
              to="/boutique/mode"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#111113] border-b border-[#111113] pb-1.5 hover:text-[#8B6B23] hover:border-[#8B6B23] transition-colors whitespace-nowrap shrink-0 focus-gold self-start md:self-auto"
            >
              <span>Explorer la collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {modeProducts.map((product) => (
              <ProductCard key={product.id} product={product} tone="light" />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 — ÉNERGIE SOLAIRE (Deep obsidian + subtle emerald accent) */}
      <section id="solaire" className="bg-[#0B0D0C] text-[#F7F6F2] py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-white/12">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#73C4A0]">
                02 · Énergie solaire &amp; lithium
              </p>
              <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-semibold leading-[1.08]">
                L&apos;énergie du futur commence ici.
              </h2>
              <p className="text-base text-white/70 leading-relaxed">
                Découvrez nos solutions modernes pour une énergie plus intelligente.
              </p>
            </div>
            <Link
              to="/boutique/solaire"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#E2C882] border-b border-[#C9A24D] pb-1.5 hover:text-white hover:border-white transition-colors whitespace-nowrap shrink-0 focus-gold self-start md:self-auto"
            >
              <span>Découvrir les solutions solaires</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {solarProducts.map((product) => (
              <ProductCard key={product.id} product={product} tone="dark" />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — ÉLECTROMÉNAGER (Crisp white architectural contrast) */}
      <section id="electromenager" className="bg-white text-[#111113] py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-black/10">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#8B6B23]">
                03 · Électroménager moderne
              </p>
              <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-semibold leading-[1.08]">
                Le confort au quotidien.
              </h2>
              <p className="text-base text-black/65 leading-relaxed">
                Réfrigérateurs Inverter et congélateurs haute autonomie adaptés aux climats chauds
                et aux installations solaires.
              </p>
            </div>
            <Link
              to="/boutique/electromenager"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#111113] border-b border-[#111113] pb-1.5 hover:text-[#8B6B23] hover:border-[#8B6B23] transition-colors whitespace-nowrap shrink-0 focus-gold self-start md:self-auto"
            >
              <span>Voir les appareils</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {applianceProducts.map((product) => (
              <ProductCard key={product.id} product={product} tone="light" />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — FINAL CALL TO ACTION */}
      <section className="bg-[#0A0A0B] text-[#F7F6F2] py-24 md:py-32 border-t border-white/10">
        <div className="max-w-[960px] mx-auto px-5 md:px-10 text-center space-y-8">
          <div className="w-16 h-[1px] bg-[#C9A24D] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-[1.08]">
            NEXT LEVEL DIGITAL. Achetez mieux. Vivez mieux.
          </h2>
          <p className="text-base md:text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
            Commandez facilement en FCFA depuis Bamako, les régions du Mali et l&apos;Afrique
            francophone avec suivi WhatsApp et paiement adapté à vos habitudes.
          </p>
          <div className="pt-2">
            <Link
              to="/boutique"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C9A24D] text-[#0A0A0B] text-sm font-semibold hover:bg-[#E2C882] transition-colors focus-gold"
            >
              <span>Visiter notre boutique</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
