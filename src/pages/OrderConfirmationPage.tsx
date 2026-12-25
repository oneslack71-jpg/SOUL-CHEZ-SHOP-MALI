import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatXof,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
} from '../utils/commerce';
import type { CustomerOrder } from '../types/store';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { settings } = useStore();
  const [order, setOrder] = useState<Omit<CustomerOrder, 'id'> | null>(
    (location.state as { order?: Omit<CustomerOrder, 'id'> } | null)?.order ?? null
  );

  useEffect(() => {
    if (!order && orderNumber) {
      try {
        const raw = window.sessionStorage.getItem(`scs_receipt_${orderNumber}`);
        if (raw) {
          setOrder(JSON.parse(raw) as Omit<CustomerOrder, 'id'>);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [order, orderNumber]);

  const whatsappUrl = order
    ? buildWhatsAppUrl(settings.whatsappNumber, buildWhatsAppOrderMessage(order, settings.brandName))
    : buildWhatsAppUrl(
        settings.whatsappNumber,
        `Bonjour ${settings.brandName}, je souhaite confirmer ma commande ${orderNumber ?? ''}.`
      );

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#111113] pt-28 pb-20 px-5">
      <div className="max-w-2xl mx-auto bg-white border border-black/10 p-8 md:p-10 space-y-6">
        <div className="flex items-start gap-3 pb-5 border-b border-black/10">
          <CheckCircle2 className="w-7 h-7 text-[#1B6B4A] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-semibold">Commande enregistrée</h1>
            <p className="text-sm text-black/70">
              Référence :{' '}
              <span className="font-mono font-medium text-[#111113]">{orderNumber}</span>
            </p>
          </div>
        </div>

        <p className="text-sm text-black/75 leading-relaxed">
          Merci pour votre commande chez <strong>{settings.brandName}</strong>. Elle est
          actuellement <strong>en attente de confirmation</strong>. Pour accélérer le traitement et
          la livraison, transmettez le récapitulatif directement sur WhatsApp.
        </p>

        {order && (
          <div className="space-y-4 bg-[#F8F7F3] p-5 border border-black/8 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-black/55 block">Client</span>
                <span className="font-semibold text-black/90">{order.customerName}</span>
              </div>
              <div>
                <span className="text-black/55 block">Téléphone</span>
                <span className="font-semibold text-black/90 tabular-nums">{order.phone}</span>
              </div>
              <div>
                <span className="text-black/55 block">Mode &amp; ville</span>
                <span className="font-semibold text-black/90">
                  {order.fulfillment === 'pickup' ? 'Retrait en boutique' : 'Livraison'} · {order.city}
                </span>
              </div>
              <div>
                <span className="text-black/55 block">Paiement choisi</span>
                <span className="font-semibold text-black/90">
                  {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#8B6B23] pt-2 border-t border-black/8">
              Statut du paiement : {PAYMENT_STATUS_LABELS[order.paymentStatus]}.
            </p>

            <ul className="space-y-2 pt-2 border-t border-black/8">
              {order.items.map((it) => (
                <li key={it.productId} className="flex justify-between gap-3">
                  <span>
                    {it.quantity}× {it.name}
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatXof(it.priceXof * it.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex justify-between pt-3 border-t border-black/15 font-semibold text-base">
              <span>Total</span>
              <span className="tabular-nums">{formatXof(order.totalXof)}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3.5 px-5 bg-[#1B6B4A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#23825B] transition-colors focus-gold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Envoyer ma commande sur WhatsApp</span>
          </a>
          <Link
            to="/boutique"
            className="py-3.5 px-6 border border-black/20 text-sm font-semibold text-center hover:border-black transition-colors focus-gold"
          >
            Continuer mes achats
          </Link>
        </div>
      </div>
    </main>
  );
}
