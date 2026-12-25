import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/commerce';

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Bonjour ${settings.brandName}, je souhaite obtenir des renseignements sur vos produits.`
  );

  return (
    <footer className="bg-[#08080A] text-[#F7F6F2] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand column */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold tracking-[0.06em] text-[#E2C882]">
              {settings.brandName}
            </h2>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">
              Destination premium au Mali et en Afrique francophone réunissant mode contemporaine,
              énergie solaire lithium et électroménager moderne.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#1B6B4A] text-white hover:bg-[#23825B] transition-colors focus-gold"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Contacter sur WhatsApp</span>
            </a>
          </div>

          {/* Catalogue */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Boutique</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link to="/boutique" className="hover:text-[#E2C882] transition-colors">
                  Tous les produits
                </Link>
              </li>
              <li>
                <Link to="/boutique/mode" className="hover:text-[#E2C882] transition-colors">
                  Mode &amp; Accessoires
                </Link>
              </li>
              <li>
                <Link to="/boutique/solaire" className="hover:text-[#E2C882] transition-colors">
                  Énergie Solaire &amp; Lithium
                </Link>
              </li>
              <li>
                <Link to="/boutique/electromenager" className="hover:text-[#E2C882] transition-colors">
                  Électroménager
                </Link>
              </li>
              <li>
                <Link to="/panier" className="hover:text-[#E2C882] transition-colors">
                  Mon panier
                </Link>
              </li>
            </ul>
          </div>

          {/* Informations */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Informations</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link to="/a-propos" className="hover:text-[#E2C882] transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/livraison-paiement" className="hover:text-[#E2C882] transition-colors">
                  Livraison &amp; Paiement
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E2C882] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/conditions" className="hover:text-[#E2C882] transition-colors">
                  Conditions générales
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="hover:text-[#E2C882] transition-colors">
                  Politique de confidentialité
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Paiements */}
          <div className="space-y-3 text-sm text-white/70">
            <h3 className="text-sm font-semibold text-white mb-4">Contact &amp; Paiements</h3>
            <p>{settings.address}, {settings.city}</p>
            <p className="tabular-nums">{settings.phoneDisplay}</p>
            <p>{settings.email}</p>
            <p className="pt-2 text-xs text-white/55 leading-relaxed">
              Devise : FCFA (XOF). Options acceptées : paiement à la livraison, Orange Money et
              Moov Money (vérification manuelle par notre équipe).
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-white/75">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C882] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C882] transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C882] transition-colors"
              >
                TikTok
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} {settings.brandName}. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <span>Bamako, Mali &amp; Afrique francophone</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <Link to="/admin" className="hover:text-[#E2C882] transition-colors">
              Espace administrateur
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
