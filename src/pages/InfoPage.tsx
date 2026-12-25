import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatXof } from '../utils/commerce';

interface InfoPageProps {
  section: 'about' | 'delivery' | 'terms' | 'privacy' | 'contact';
}

export function InfoPage({ section }: InfoPageProps) {
  const { settings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Bonjour ${settings.brandName}, j’ai une question.`
  );

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-28 pb-20">
      <div className="max-w-3xl mx-auto px-5 md:px-10">
        <div className="bg-white border border-black/10 p-8 md:p-12 space-y-6">
          {section === 'about' && (
            <>
              <p className="text-xs font-semibold text-[#8B6B23]">À propos</p>
              <h1 className="font-display text-4xl font-semibold">
                {settings.brandName} — L&apos;exigence au service de votre quotidien
              </h1>
              <p className="text-sm md:text-base text-black/75 leading-relaxed">
                Basée à {settings.city}, {settings.brandName} réunit sous une même signature trois
                univers essentiels : la mode et les accessoires soignés, les solutions d&apos;énergie
                solaire lithium de nouvelle génération et l&apos;électroménager pensé pour durer.
              </p>
              <p className="text-sm md:text-base text-black/75 leading-relaxed">
                Notre ambition est d&apos;offrir aux clients du Mali et d&apos;Afrique francophone
                une expérience d&apos;achat claire, moderne et transparente en FCFA (XOF), avec un
                accompagnement humain direct via WhatsApp.
              </p>
            </>
          )}

          {section === 'delivery' && (
            <>
              <p className="text-xs font-semibold text-[#8B6B23]">Livraison &amp; Paiement</p>
              <h1 className="font-display text-4xl font-semibold">
                Expédition rapide et paiements adaptés au Mali
              </h1>
              <div className="space-y-4 text-sm md:text-base text-black/75 leading-relaxed">
                <div>
                  <h2 className="font-semibold text-[#111113] mb-1">Livraison &amp; retrait</h2>
                  <p>
                    Livraison à {settings.city} : {formatXof(settings.bamakoDeliveryFeeXof)}.
                    Livraison en régions du Mali et villes desservies :{' '}
                    {formatXof(settings.regionsDeliveryFeeXof)}. La livraison est offerte dès{' '}
                    {formatXof(settings.freeDeliveryThresholdXof)} d&apos;achat. Retrait gratuit en
                    boutique à {settings.address}, {settings.city}.
                  </p>
                </div>
                <div>
                  <h2 className="font-semibold text-[#111113] mb-1">Modes de paiement</h2>
                  <p>
                    Nous proposons le paiement à la livraison ainsi que les options Mobile Money
                    (Orange Money et Moov Money). Aucun paiement Mobile Money n&apos;est débité ni
                    marqué comme payé automatiquement : notre équipe vérifie chaque règlement
                    manuellement avant expédition.
                  </p>
                </div>
              </div>
            </>
          )}

          {section === 'terms' && (
            <>
              <p className="text-xs font-semibold text-[#8B6B23]">Conditions générales</p>
              <h1 className="font-display text-4xl font-semibold">Conditions générales de vente</h1>
              <div className="space-y-3 text-sm text-black/75 leading-relaxed">
                <p>
                  Les prix affichés sur {settings.brandName} sont indiqués en francs CFA (XOF). La
                  disponibilité des articles et les délais d&apos;acheminement sont confirmés par
                  notre équipe lors de la validation de chaque commande.
                </p>
                <p>
                  Les équipements solaires et électroménagers bénéficient de la garantie
                  constructeur précisée sur leur fiche produit. Tout retour ou échange doit être
                  signalé sous 48 heures après réception.
                </p>
              </div>
            </>
          )}

          {section === 'privacy' && (
            <>
              <p className="text-xs font-semibold text-[#8B6B23]">Confidentialité</p>
              <h1 className="font-display text-4xl font-semibold">
                Politique de confidentialité
              </h1>
              <div className="space-y-3 text-sm text-black/75 leading-relaxed">
                <p>
                  Les informations saisies lors d&apos;une commande (nom, téléphone, WhatsApp,
                  adresse, ville) sont utilisées exclusivement pour traiter et livrer votre achat.
                </p>
                <p>
                  Elles ne sont jamais publiées ni accessibles aux autres visiteurs de la boutique ;
                  seule l&apos;équipe administratrice authentifiée de {settings.brandName} peut les
                  consulter.
                </p>
              </div>
            </>
          )}

          {section === 'contact' && (
            <>
              <p className="text-xs font-semibold text-[#8B6B23]">Contact</p>
              <h1 className="font-display text-4xl font-semibold">Nous contacter</h1>
              <div className="space-y-2 text-sm md:text-base text-black/75">
                <p>
                  <strong>Adresse :</strong> {settings.address}, {settings.city}
                </p>
                <p>
                  <strong>Téléphone :</strong>{' '}
                  <span className="tabular-nums">{settings.phoneDisplay}</span>
                </p>
                <p>
                  <strong>E-mail :</strong> {settings.email}
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#23825B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Écrire sur WhatsApp</span>
              </a>
            </>
          )}

          <div className="pt-6 border-t border-black/10">
            <Link
              to="/boutique"
              className="text-sm font-semibold text-[#8B6B23] hover:text-[#111113] underline underline-offset-4"
            >
              Retour à la boutique
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
