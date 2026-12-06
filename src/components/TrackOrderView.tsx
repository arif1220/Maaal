import { useState } from 'react';
import { PackageSearch, Printer } from 'lucide-react';
import { api } from '../api/client';
import type { Language, Order } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR } from '../utils/commerce';
import { InvoiceModal } from './InvoiceModal';

interface TrackOrderViewProps {
  lang: Language;
}

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered'];

export function TrackOrderView({ lang }: TrackOrderViewProps) {
  const t = TRANSLATIONS[lang];
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(orderNumber.trim(), phone.trim());
      setOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = order ? STATUS_STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="border border-stone-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1C33]">
          Live Fulfillment Tracker
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#1F1A17]">{t.trackOrderTitle}</h1>
        <p className="mt-2 text-sm text-stone-600">
          Enter your Mall of Qadirabad order number (e.g. MQ-20261127-1042) and phone number (e.g. 0300-4455667).
        </p>

        <form onSubmit={handleTrack} className="mt-6 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="track-order-no" className="block text-xs font-semibold text-stone-600">Order Number</label>
            <input
              id="track-order-no"
              required
              placeholder="MQ-YYYYMMDD-XXXX"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm uppercase outline-none focus:border-[#7A1C33]"
            />
          </div>
          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-stone-600">Phone Number</label>
            <input
              id="track-phone"
              required
              placeholder="03XX-XXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#7A1C33]"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#7A1C33] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]"
            >
              <PackageSearch className="h-4 w-4 text-[#F5ECD7]" />
              {loading ? 'Checking...' : 'Track Order'}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="mt-5 border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-8 border-t border-stone-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono-tabular text-lg font-bold text-[#7A1C33]">{order.orderNumber}</p>
                <p className="text-xs text-stone-600">
                  {order.customerName} · {order.city} · {order.paymentMethod} ({order.paymentStatus})
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-base font-bold">{formatPKR(order.totalAmount)}</span>
                <button
                  type="button"
                  onClick={() => setShowInvoice(true)}
                  className="inline-flex items-center gap-1.5 border border-[#7A1C33] px-3 py-1.5 text-xs font-semibold text-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" /> Invoice
                </button>
              </div>
            </div>

            {order.orderStatus === 'Cancelled' || order.orderStatus === 'Returned' ? (
              <div className="mt-5 border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-800">
                Current Order Status: {order.orderStatus}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-5 gap-2">
                {STATUS_STEPS.map((step, i) => {
                  const done = i <= activeIdx;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`mx-auto h-2 w-full ${
                          done ? 'bg-[#7A1C33]' : 'bg-stone-200'
                        }`}
                      />
                      <p className={`mt-2 text-[11px] font-semibold ${done ? 'text-[#7A1C33]' : 'text-stone-400'}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {showInvoice && order && <InvoiceModal order={order} onClose={() => setShowInvoice(false)} />}
    </div>
  );
}
