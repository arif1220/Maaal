import { Heart, ShoppingBag } from 'lucide-react';
import type { Language, Product } from '../types';
import { formatPKR, getDiscountPercent, getEffectivePrice } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCardProps {
  product: Product;
  lang: Language;
  isFavorite: boolean;
  onToggleFavorite: (productId: number) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  lang,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const title = lang === 'ur' && product.nameUr ? product.nameUr : product.name;
  const outOfStock = !product.isAvailable || product.stockQty <= 0;

  return (
    <Tilt3DCard maxTilt={4} className="h-full">
      <article className="luxury-3d-shadow group flex h-full flex-col border border-[#E6DFD3] bg-white transition-colors hover:border-[#B88B38]">
        {/* Media Frame: square + object-contain keeps product posters completely uncropped */}
        <div className="relative aspect-square overflow-hidden bg-[#FAF8F4] p-2">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="block h-full w-full text-left"
            aria-label={`View details for ${product.name}`}
          >
            <ResilientImage
              src={product.images[0]}
              alt={product.name}
              title={title}
              subtitle={`${product.brand} · ${product.sku}`}
              storeType={product.storeType}
              className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
            />
          </button>

          {(discountPct > 0 || product.isNewArrival) && (
            <span className="pointer-events-none absolute top-3 left-3 border border-[#D8CEBE] bg-white/95 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#7A1C33] shadow-xs">
              {discountPct > 0 ? `Save ${discountPct}%` : 'New Arrival'}
            </span>
          )}

          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
            className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center border transition ${
              isFavorite
                ? 'border-[#7A1C33] bg-[#7A1C33] text-white'
                : 'border-[#E6DFD3] bg-white/95 text-[#1F1A17] hover:border-[#7A1C33] hover:text-[#7A1C33]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Clean Unboxed Metadata */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <p className="font-royal text-[10px] font-semibold uppercase tracking-[0.14em] text-[#645A52]">
              {product.brand} · {product.category}
            </p>
            <h3 className="font-display mt-1.5 text-[1.125rem] font-semibold leading-snug text-[#1F1A17]">
              <button
                type="button"
                onClick={() => onSelect(product)}
                className="text-left hover:text-[#7A1C33]"
              >
                {title}
              </button>
            </h3>
            <p className="font-mono-tabular mt-1 text-xs text-[#645A52]">
              {product.sku} · {product.colors.slice(0, 2).join(', ')}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F3EFE7] pt-3">
            <div>
              <span className="font-mono-tabular text-base font-bold text-[#7A1C33]">
                {formatPKR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="font-mono-tabular ml-2 text-xs text-stone-400 line-through">
                  {formatPKR(product.sellingPrice)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onQuickAdd(product)}
              aria-label={`Add ${product.name} to bag`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#7A1C33] bg-[#FBF4F6] px-3.5 text-xs font-semibold text-[#7A1C33] transition hover:bg-[#7A1C33] hover:text-white disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-200 disabled:text-stone-500"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{outOfStock ? 'Sold Out' : lang === 'ur' ? 'شامل کریں' : 'Add'}</span>
            </button>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}
