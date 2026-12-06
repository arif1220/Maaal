import { useMemo, useState } from 'react';
import { Search, ShoppingBag } from 'lucide-react';
import type { Language, Product } from '../types';
import { filterAndSortProducts } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface PrimeMartViewProps {
  products: Product[];
  lang: Language;
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
}

export function PrimeMartView({
  products,
  lang,
  favoriteIds,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
}: PrimeMartViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const primeProducts = useMemo(
    () => products.filter((p) => p.storeType === 'prime_mart'),
    [products],
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(primeProducts.map((p) => p.category)))],
    [primeProducts],
  );

  const filtered = useMemo(
    () =>
      filterAndSortProducts(primeProducts, {
        query,
        category,
        storeType: 'prime_mart',
      }),
    [primeProducts, query, category],
  );

  return (
    <div>
      <section className="border-b border-[#E6DFD3] bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F4] to-[#F3EFE7] text-[#1F1A17]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6 lg:px-8">
          <div>
            <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
              Ground Floor Supermarket · Mall of Qadirabad
            </p>
            <h1 className="font-display mt-2 text-4xl font-semibold text-[#1F1A17] sm:text-5xl">
              {lang === 'ur' ? 'پرائم مارٹ — روزمرہ ضروریات' : 'Prime Mart Daily Essentials'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#645A52]">
              Same-day Qadirabad delivery on aged basmati grains, cold-pressed cooking oils, artisanal teas, and household care bundles.
            </p>
          </div>
          <div className="flex items-center gap-3 border border-[#D8CEBE] bg-white px-5 py-4 shadow-xs">
            <ShoppingBag className="h-6 w-6 text-[#7A1C33]" />
            <div>
              <p className="text-xs text-[#645A52]">Use Coupon Code</p>
              <p className="font-mono-tabular text-sm font-bold text-[#7A1C33]">PRIME300</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#7A1C33] text-white'
                    : 'border border-[#D8CEBE] bg-white text-[#1F1A17] hover:border-[#7A1C33]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="pm-search" className="sr-only">Search Prime Mart</label>
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-stone-400" />
            <input
              id="pm-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rice, oil, tea, SKU..."
              className="h-10 w-full border border-stone-300 bg-white pr-3 pl-9 text-xs outline-none focus:border-[#7A1C33]"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              isFavorite={favoriteIds.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
