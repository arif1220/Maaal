import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  lang: Language;
  onClose: () => void;
  onUpdateQty: (idx: number, qty: number) => void;
  onRemoveItem: (idx: number) => void;
  onNavigate: (route: PageRoute) => void;
}

export function CartDrawer({
  open,
  items,
  lang,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}: CartDrawerProps) {
  if (!open) return null;
  const t = TRANSLATIONS[lang];
  const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] text-[#111114] shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#4A0E17]" />
            <h2 className="font-display text-2xl font-bold">{t.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="border border-stone-300 p-2 text-stone-600 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-stone-600">{t.emptyBag}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('shop-all');
                }}
                className="mt-4 bg-[#4A0E17] px-5 py-2.5 text-xs font-semibold text-white"
              >
                {t.shopNow}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3 border border-stone-200 bg-white p-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#F2EDE4]">
                    <ResilientImage src={item.image} alt={item.name} title={item.name} storeType={item.storeType} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-semibold text-[#111114]">
                      {lang === 'ur' && item.nameUr ? item.nameUr : item.name}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-stone-500">
                      {item.size} · {item.color}
                    </p>
                    <p className="font-mono-tabular mt-1 text-sm font-bold text-[#4A0E17]">
                      {formatPKR(item.unitPrice * item.quantity)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center border border-stone-300">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, item.quantity - 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="p-1.5 hover:bg-stone-100"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-tabular px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="p-1.5 hover:bg-stone-100"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="text-stone-400 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">{t.subtotal}</span>
              <span className="font-mono-tabular text-lg font-bold text-[#4A0E17]">{formatPKR(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              {subtotal >= 5000 ? t.freeShipping : 'Add Rs. ' + (5000 - subtotal).toLocaleString('en-PK') + ' more for free shipping'}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('cart');
                }}
                className="h-11 border border-[#0B0B0E] text-xs font-semibold uppercase tracking-wider text-[#111114] hover:bg-stone-100"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('checkout');
                }}
                className="h-11 bg-[#4A0E17] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420]"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
