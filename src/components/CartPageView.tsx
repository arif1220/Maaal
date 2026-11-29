import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface CartPageViewProps {
  items: CartItem[];
  lang: Language;
  onUpdateQty: (idx: number, qty: number) => void;
  onRemoveItem: (idx: number) => void;
  onNavigate: (route: PageRoute) => void;
}

export function CartPageView({ items, lang, onUpdateQty, onRemoveItem, onNavigate }: CartPageViewProps) {
  const t = TRANSLATIONS[lang];
  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 5000 ? 0 : 250;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#111114]">{t.cartTitle}</h1>

      {items.length === 0 ? (
        <div className="mt-8 border border-stone-200 bg-white p-12 text-center">
          <p className="text-base text-stone-600">{t.emptyBag}</p>
          <button
            type="button"
            onClick={() => onNavigate('shop-all')}
            className="mt-5 bg-[#4A0E17] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"
          >
            {t.shopNow}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item, idx) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="flex flex-wrap items-center gap-4 border border-stone-200 bg-white p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden bg-[#F2EDE4]">
                  <ResilientImage src={item.image} alt={item.name} title={item.name} storeType={item.storeType} />
                </div>
                <div className="min-w-[180px] flex-1">
                  <p className="text-xs uppercase tracking-wider text-stone-500">{item.brand} · {item.sku}</p>
                  <h2 className="font-display text-xl font-semibold text-[#111114]">{item.name}</h2>
                  <p className="text-xs text-stone-600">Size: {item.size} · Colour: {item.color}</p>
                </div>
                <div className="flex items-center border border-stone-300">
                  <button type="button" onClick={() => onUpdateQty(idx, item.quantity - 1)} aria-label="Decrease quantity" className="p-2 hover:bg-stone-100">
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-tabular px-3 text-sm font-semibold">{item.quantity}</span>
                  <button type="button" onClick={() => onUpdateQty(idx, item.quantity + 1)} aria-label="Increase quantity" className="p-2 hover:bg-stone-100">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="w-28 text-right">
                  <p className="font-mono-tabular font-bold text-[#4A0E17]">{formatPKR(item.unitPrice * item.quantity)}</p>
                  <button type="button" onClick={() => onRemoveItem(idx)} className="mt-1 inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700">
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="border border-stone-200 bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-[#111114]">Order Summary</h2>
              <div className="mt-4 space-y-2 border-b border-stone-200 pb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-600">{t.subtotal}</span>
                  <span className="font-mono-tabular font-semibold">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-600">{t.delivery}</span>
                  <span className="font-mono-tabular font-semibold">{delivery === 0 ? t.freeShipping : formatPKR(delivery)}</span>
                </div>
              </div>
              <div className="mt-4 flex justify-between text-base font-bold text-[#4A0E17]">
                <span>{t.total}</span>
                <span className="font-mono-tabular">{formatPKR(subtotal + delivery)}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('checkout')}
                className="mt-6 h-12 w-full bg-[#4A0E17] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420]"
              >
                {t.buyNow}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
