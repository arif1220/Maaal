import { useState } from 'react';
import { ArrowLeft, Check, Heart, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import type { Language, Product } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR, getDiscountPercent, getEffectivePrice } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  lang: Language;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onAddToCart: (product: Product, size: string, color: string, qty: number) => void;
  onBuyNow: (product: Product, size: string, color: string, qty: number) => void;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  lang,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onBuyNow,
  onBack,
  onSelectProduct,
}: ProductDetailViewProps) {
  const t = TRANSLATIONS[lang];
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? 'Standard');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? 'Default');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const effective = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const outOfStock = !product.isAvailable || product.stockQty <= 0;
  const title = lang === 'ur' && product.nameUr ? product.nameUr : product.name;
  const desc = lang === 'ur' && product.descriptionUr ? product.descriptionUr : product.description;

  const handleAdd = () => {
    onAddToCart(product, selectedSize, selectedColor, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A1C33] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Collection
      </button>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6">
          <Tilt3DCard maxTilt={3}>
            <div className="luxury-3d-shadow aspect-square overflow-hidden border border-[#E6DFD3] bg-[#FAF8F4] p-3">
              <ResilientImage
                src={product.images[selectedImageIdx]}
                alt={product.name}
                title={title}
                subtitle={`${product.brand} · ${product.sku}`}
                storeType={product.storeType}
                className="h-full w-full object-contain"
              />
            </div>
          </Tilt3DCard>
          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square overflow-hidden border bg-[#FAF8F4] p-1 ${
                    selectedImageIdx === idx ? 'border-[#7A1C33] ring-1 ring-[#7A1C33]' : 'border-[#E4E2DC]'
                  }`}
                >
                  <ResilientImage src={img} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6">
          <div className="border border-[#E6DFD3] bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#645A52]">
              {product.brand} · {product.category} · {product.subcategory}
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#1F1A17] sm:text-4xl">
              {title}
            </h1>
            <p className="font-mono-tabular mt-1 text-xs text-[#645A52]">
              SKU: {product.sku} · Article #: {product.articleNumber}
            </p>

            <div className="mt-5 flex items-baseline gap-3 border-y border-[#E6DFD3] py-4">
              <span className="font-mono-tabular text-3xl font-bold text-[#7A1C33]">
                {formatPKR(effective)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="font-mono-tabular text-base text-stone-400 line-through">
                    {formatPKR(product.sellingPrice)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">Save {discountPct}%</span>
                </>
              )}
              <span className="ml-auto text-xs font-semibold text-[#4A423C]">
                {outOfStock ? t.outOfStock : `${t.inStock} (${product.stockQty} left)`}
              </span>
            </div>

            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#4A423C]">{desc}</p>

            {/* Size Selector */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#645A52]">
                Size / Pack: <span className="text-[#1F1A17]">{selectedSize}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedSize === size
                        ? 'border-[#7A1C33] bg-[#7A1C33] text-white'
                        : 'border-[#D8CEBE] bg-[#FAF8F4] text-[#1F1A17] hover:border-[#7A1C33]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector */}
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#645A52]">
                Colour: <span className="text-[#1F1A17]">{selectedColor}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedColor === color
                        ? 'border-[#7A1C33] bg-[#FBF4F6] text-[#7A1C33] ring-1 ring-[#7A1C33]'
                        : 'border-[#D8CEBE] bg-[#FAF8F4] text-[#1F1A17] hover:border-[#B88B38]'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center border border-[#D5D1C8] bg-[#FAF8F4]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-full px-4 text-base font-semibold hover:bg-stone-200"
                >
                  -
                </button>
                <span className="font-mono-tabular w-10 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQty), q + 1))}
                  aria-label="Increase quantity"
                  className="h-full px-4 text-base font-semibold hover:bg-stone-200"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap bg-[#7A1C33] px-6 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#92243F] disabled:bg-stone-300 disabled:text-stone-500"
              >
                {addedFeedback ? <Check className="h-4 w-4 text-[#F5ECD7]" /> : <ShoppingBag className="h-4 w-4 text-[#F5ECD7]" />}
                <span>{addedFeedback ? 'Added to Bag' : t.addToBag}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label="Save to favorites"
                className={`flex h-12 w-12 items-center justify-center border transition ${
                  isFavorite ? 'border-[#7A1C33] bg-[#7A1C33] text-white' : 'border-[#D8CEBE] text-[#4A423C] hover:border-[#7A1C33]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onBuyNow(product, selectedSize, selectedColor, qty)}
              className="mt-3 h-11 w-full border border-[#B88B38] bg-[#F3EFE7] text-xs font-bold uppercase tracking-wider text-[#1F1A17] transition hover:bg-[#EADFC9] disabled:opacity-40"
            >
              {t.buyNow}
            </button>

            <div className="mt-6 grid gap-3 border-t border-[#E6DFD3] pt-5 text-xs text-[#645A52] sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#7A1C33]" />
                <span>Free nationwide shipping over Rs. 5,000</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#7A1C33]" />
                <span>Cash on Delivery, JazzCash, Easypaisa & Bank</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-[#E6DFD3] pt-10">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">Complementary Pieces</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((rp) => (
              <button
                key={rp.id}
                type="button"
                onClick={() => onSelectProduct(rp)}
                className="border border-[#E6DFD3] bg-white p-3 text-left transition hover:border-[#B88B38]"
              >
                <div className="aspect-square overflow-hidden bg-[#FAF8F4] p-1">
                  <ResilientImage
                    src={rp.images[0]}
                    alt={rp.name}
                    title={rp.name}
                    storeType={rp.storeType}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2 truncate font-display text-lg font-semibold text-[#1F1A17]">{rp.name}</p>
                <p className="font-mono-tabular text-xs font-bold text-[#7A1C33]">{formatPKR(getEffectivePrice(rp))}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
