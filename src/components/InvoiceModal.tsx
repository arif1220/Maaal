import { Printer, X } from 'lucide-react';
import type { Order } from '../types';
import { formatPKR } from '../utils/commerce';

interface InvoiceModalProps {
  order: Order;
  onClose: () => void;
}

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C8A24E]/40 bg-white p-6 text-[#111114] shadow-2xl md:p-8">
        <div className="no-print mb-6 flex items-center justify-between border-b border-stone-200 pb-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#4A0E17]">
            Official Tax & Sales Receipt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-[#4A0E17] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#631420]"
            >
              <Printer className="h-4 w-4" />
              Print Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="border border-stone-300 p-2 text-stone-700 hover:bg-stone-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#4A0E17] pb-5">
          <div className="flex items-start gap-3">
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-14 w-14 shrink-0 rounded-full border border-[#C8A24E]/60 bg-[#0B0B0E] object-contain"
            />
            <div>
              <h2 className="font-display text-3xl font-bold text-[#4A0E17]">Mall of Qadirabad by Riwaj</h2>
              <p className="text-xs text-stone-600">Fashion Beyond Trends</p>
              <p className="mt-1 text-xs text-stone-600">Main Lari Adda, Qadirabad, Pakistan</p>
              <p className="text-xs text-stone-600">Phone: 0310-6123531 · qadirabadmall@gmail.com</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-stone-500">Order Invoice</p>
            <p className="font-mono-tabular text-lg font-bold text-[#111114]">{order.orderNumber}</p>
            <p className="text-xs text-stone-500">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <div className="my-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Billed & Shipped To</p>
            <p className="mt-1 font-semibold">{order.customerName}</p>
            <p className="text-sm text-stone-700">{order.customerPhone}</p>
            {order.customerEmail && <p className="text-sm text-stone-700">{order.customerEmail}</p>}
            <p className="text-sm text-stone-700">
              {order.shippingAddress}, {order.city} {order.postalCode}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Payment & Fulfillment</p>
            <p className="mt-1 text-sm">
              Method: <span className="font-semibold">{order.paymentMethod}</span>
            </p>
            <p className="text-sm">
              Payment Status: <span className="font-semibold">{order.paymentStatus}</span>
            </p>
            <p className="text-sm">
              Order Status: <span className="font-semibold text-[#4A0E17]">{order.orderStatus}</span>
            </p>
          </div>
        </div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-stone-300 bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-600">
              <th className="py-2.5 px-2">Item & Variant</th>
              <th className="py-2.5 px-2 text-right">Qty</th>
              <th className="py-2.5 px-2 text-right">Unit Price</th>
              <th className="py-2.5 px-2 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx} className="border-b border-stone-200">
                <td className="py-2.5 px-2">
                  <p className="font-medium">{item.productName}</p>
                  <p className="font-mono-tabular text-xs text-stone-500">
                    {item.sku} · {item.size} · {item.color}
                  </p>
                </td>
                <td className="font-mono-tabular py-2.5 px-2 text-right">{item.quantity}</td>
                <td className="font-mono-tabular py-2.5 px-2 text-right">{formatPKR(item.unitPrice)}</td>
                <td className="font-mono-tabular py-2.5 px-2 text-right font-semibold">{formatPKR(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 flex justify-end">
          <div className="w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-600">Subtotal</span>
              <span className="font-mono-tabular">{formatPKR(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-mono-tabular">-{formatPKR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-600">Delivery</span>
              <span className="font-mono-tabular">
                {order.deliveryCharge === 0 ? 'Complimentary' : formatPKR(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-300 pt-2 text-base font-bold text-[#4A0E17]">
              <span>Total Amount</span>
              <span className="font-mono-tabular">{formatPKR(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <p className="mt-8 border-t border-stone-200 pt-4 text-center text-xs text-stone-500">
          Thank you for shopping at Mall of Qadirabad by Riwaj · Managed by Ch. Moazzam Shahzad
        </p>
      </div>
    </div>
  );
}
