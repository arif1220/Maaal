import { useState } from 'react';
import { CheckCircle2, Printer, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import type { CartItem, CmsContent, Coupon, Language, Order, PageRoute, PaymentMethod, UserSession } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { calculateCartTotals, formatPKR } from '../utils/commerce';
import { InvoiceModal } from './InvoiceModal';

interface CheckoutViewProps {
  items: CartItem[];
  user: UserSession | null;
  cms: CmsContent;
  lang: Language;
  onOrderSuccess: (order: Order) => void;
  onNavigate: (route: PageRoute) => void;
}

export function CheckoutView({ items, user, cms, lang, onOrderSuccess, onNavigate }: CheckoutViewProps) {
  const t = TRANSLATIONS[lang];
  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '');
  const [shippingAddress, setShippingAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city || 'Qadirabad');
  const [postalCode, setPostalCode] = useState('50490');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const totals = calculateCartTotals(
    items,
    appliedCoupon,
    cms.freeShippingThreshold,
    cms.standardDeliveryFee,
  );

  const handleApplyCoupon = async () => {
    setCouponMessage(null);
    if (!couponInput.trim()) return;
    try {
      const res = await api.validateCoupon(couponInput.trim(), totals.subtotal);
      setAppliedCoupon(res.coupon);
      setCouponMessage(`Coupon ${res.coupon.code} applied (-${formatPKR(res.discountAmount)})`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMessage(err instanceof Error ? err.message : 'Invalid coupon');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError('Your bag is empty.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        postalCode,
        paymentMethod,
        couponCode: appliedCoupon?.code ?? null,
        notes,
        items: items.map((it) => ({
          productId: it.productId,
          size: it.size,
          color: it.color,
          quantity: it.quantity,
        })),
      });
      setPlacedOrder(res.order);
      onOrderSuccess(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="border border-[#C8A24E] bg-white p-8 shadow-lg">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest">Order Confirmed</p>
              <h1 className="font-display text-3xl font-bold text-[#111114]">
                Thank you, {placedOrder.customerName}
              </h1>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-y border-stone-200 py-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-stone-500">Order Number</p>
              <p className="font-mono-tabular text-lg font-bold text-[#4A0E17]">{placedOrder.orderNumber}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Payment Method</p>
              <p className="text-sm font-semibold">{placedOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Total Payable</p>
              <p className="font-mono-tabular text-lg font-bold text-[#111114]">{formatPKR(placedOrder.totalAmount)}</p>
            </div>
          </div>

          {placedOrder.paymentMethod !== 'Cash on Delivery' && (
            <div className="mt-4 border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <p className="font-semibold">Payment Instructions ({placedOrder.paymentMethod}):</p>
              <p className="mt-1">
                Transfer {formatPKR(placedOrder.totalAmount)} to Mall of Qadirabad account ({cms.contactPhone} · Ch. Moazzam Shahzad) and quote reference <span className="font-mono-tabular font-bold">{placedOrder.orderNumber}</span>.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-2 bg-[#4A0E17] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420]"
            >
              <Printer className="h-4 w-4" />
              {t.printInvoice}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track-order')}
              className="border border-[#0B0B0E] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#111114] hover:bg-stone-100"
            >
              {t.navTrack}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="border border-stone-300 px-5 py-3 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Continue Shopping
            </button>
          </div>
        </div>

        {showInvoice && <InvoiceModal order={placedOrder} onClose={() => setShowInvoice(false)} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#111114]">{t.checkoutTitle}</h1>

      {items.length === 0 ? (
        <div className="mt-8 border border-stone-200 bg-white p-10 text-center">
          <p className="text-stone-600">{t.emptyBag}</p>
          <button
            type="button"
            onClick={() => onNavigate('shop-all')}
            className="mt-4 bg-[#4A0E17] px-5 py-2.5 text-xs font-semibold text-white"
          >
            {t.shopNow}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="border border-stone-200 bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-[#111114]">1. Delivery Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-semibold text-stone-600">Full Name *</label>
                  <input
                    id="co-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-semibold text-stone-600">Mobile Number *</label>
                  <input
                    id="co-phone"
                    required
                    placeholder="03XX-XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs font-semibold text-stone-600">Email Address</label>
                  <input
                    id="co-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-xs font-semibold text-stone-600">City *</label>
                  <input
                    id="co-city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-address" className="block text-xs font-semibold text-stone-600">Full Street Address *</label>
                  <input
                    id="co-address"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="co-postal" className="block text-xs font-semibold text-stone-600">Postal Code</label>
                  <input
                    id="co-postal"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="co-notes" className="block text-xs font-semibold text-stone-600">Delivery Notes</label>
                  <input
                    id="co-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional instructions"
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
              </div>
            </div>

            <div className="border border-stone-200 bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-[#111114]">2. Payment Method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(['Cash on Delivery', 'JazzCash', 'Easypaisa', 'Bank Transfer'] as PaymentMethod[]).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`border p-4 text-left transition ${
                      paymentMethod === method
                        ? 'border-[#4A0E17] bg-[#4A0E17]/5 ring-1 ring-[#4A0E17]'
                        : 'border-stone-300 hover:border-[#C8A24E]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#111114]">{method}</p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {method === 'Cash on Delivery'
                        ? 'Pay cash upon parcel arrival'
                        : method === 'Bank Transfer'
                        ? 'IBFT / Direct Bank Settlement'
                        : `Instant mobile wallet (${cms.contactPhone})`}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-stone-200 bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-[#111114]">Order Summary</h2>
              <div className="mt-4 divide-y divide-stone-100">
                {items.map((it, idx) => (
                  <div key={idx} className="flex justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium">{it.name}</p>
                      <p className="text-xs text-stone-500">
                        {it.size} · {it.color} × {it.quantity}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-semibold">{formatPKR(it.unitPrice * it.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-stone-200 pt-4">
                <label htmlFor="coupon-input" className="block text-xs font-semibold text-stone-600">
                  Promotional Coupon Code (try RIWAJ10)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="coupon-input"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter code"
                    className="h-10 flex-1 border border-stone-300 px-3 text-xs uppercase outline-none focus:border-[#4A0E17]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="h-10 bg-[#0B0B0E] px-4 text-xs font-semibold text-[#DFC070] hover:bg-[#4A0E17] hover:text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && <p className="mt-1.5 text-xs text-[#4A0E17]">{couponMessage}</p>}
              </div>

              <div className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-600">{t.subtotal}</span>
                  <span className="font-mono-tabular">{formatPKR(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>{t.discount}</span>
                    <span className="font-mono-tabular">-{formatPKR(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-stone-600">{t.delivery}</span>
                  <span className="font-mono-tabular">
                    {totals.deliveryCharge === 0 ? t.freeShipping : formatPKR(totals.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-[#4A0E17]">
                  <span>{t.total}</span>
                  <span className="font-mono-tabular">{formatPKR(totals.totalAmount)}</span>
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-4 border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 bg-[#4A0E17] text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#631420] disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4 text-[#DFC070]" />
                {submitting ? 'Processing Order...' : t.placeOrder}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
