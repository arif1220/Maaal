import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Language, PageRoute, Product } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { filterAndSortProducts, formatPKR, getEffectivePrice } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  route: PageRoute;
  products: Product[];
  lang: Language;
  initialQuery: string;
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onNavigate: (r: PageRoute) => void;
}

export function CatalogView({
  route,
  products,
  lang,
  initialQuery,
  favoriteIds,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
  onNavigate,
}: CatalogViewProps) {
  const t = TRANSLATIONS[lang];
  const priceCeiling = useMemo(() => {
    const highest = Math.max(0, ...products.map(getEffectivePrice));
    return Math.max(40000, Math.ceil(highest / 5000) * 5000);
  }, [products]);
  const prevCeilingRef = useRef(priceCeiling);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const [brand, setBrand] = useState('All');
  const [color, setColor] = useState('All');
  const [size, setSize] = useState('All');
  const [maxPrice, setMaxPrice] = useState(priceCeiling);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setMaxPrice((curr) => (curr >= prevCeilingRef.current ? priceCeiling : Math.min(curr, priceCeiling)));
    prevCeilingRef.current = priceCeiling;
  }, [priceCeiling]);

  const routeDefaults = useMemo(() => {
    switch (route) {
      case 'mens':
        return { title: t.mensWear, fixedCategory: "Men's Wear", storeType: 'fashion' as const };
      case 'womens':
        return { title: t.womensWear, fixedCategory: "Women's Wear", storeType: 'fashion' as const };
      case 'kids':
        return { title: t.kidsCollection, fixedCategory: 'Kids Collection', storeType: 'fashion' as const };
      case 'accessories':
        return { title: t.accessories, fixedCategory: 'Accessories', storeType: 'fashion' as const };
      case 'new-arrivals':
        return { title: t.newArrivals, onlyNew: true, storeType: 'fashion' as const };
      case 'best-sellers':
        return { title: t.bestSellers, onlyBestseller: true, storeType: 'fashion' as const };
      case 'sale':
        return { title: t.saleDiscounts, onlySale: true, storeType: 'fashion' as const };
      default:
        return { title: t.shopAll, storeType: 'fashion' as const };
    }
  }, [route, t]);

  const effectiveCategory = routeDefaults.fixedCategory ?? category;

  const fashionScope = useMemo(
    () => products.filter((p) => p.storeType === 'fashion'),
    [products],
  );

  const allBrands = useMemo(
    () => ['All', ...Array.from(new Set(fashionScope.map((p) => p.brand)))],
    [fashionScope],
  );
  const allCategories = useMemo(
    () => ['All', ...Array.from(new Set(fashionScope.map((p) => p.category)))],
    [fashionScope],
  );
  const allColors = useMemo(
    () => ['All', ...Array.from(new Set(fashionScope.flatMap((p) => p.colors)))],
    [fashionScope],
  );
  const allSizes = useMemo(
    () => ['All', ...Array.from(new Set(fashionScope.flatMap((p) => p.sizes)))],
    [fashionScope],
  );

  const results = useMemo(
    () =>
      filterAndSortProducts(products, {
        query,
        category: effectiveCategory,
        brand,
        color,
        size,
        maxPrice,
        storeType: routeDefaults.storeType,
        onlyNew: routeDefaults.onlyNew,
        onlyBestseller: routeDefaults.onlyBestseller,
        onlySale: routeDefaults.onlySale,
        sortBy,
      }),
    [products, query, effectiveCategory, brand, color, size, maxPrice, routeDefaults, sortBy],
  );

  const liveSuggestions = useMemo(() => {
    if (!query.trim()) return [];
    return results.slice(0, 4);
  }, [query, results]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setBrand('All');
    setColor('All');
    setSize('All');
    setMaxPrice(priceCeiling);
    setSortBy('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Quick Category Tabs */}
      <div className="border-b border-[#E4E2DC] pb-6">
        <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
          Mall of Qadirabad Curated Catalogue
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-4xl font-semibold text-[#1F1A17]">{routeDefaults.title}</h1>
          <p className="font-mono-tabular text-xs text-stone-500">
            Showing {results.length} of {fashionScope.length} items
          </p>
        </div>

        {/* Interactive Collection Switcher Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { r: 'shop-all', label: t.shopAll },
              { r: 'mens', label: t.mensWear },
              { r: 'womens', label: t.womensWear },
              { r: 'kids', label: t.kidsCollection },
              { r: 'accessories', label: t.accessories },
              { r: 'new-arrivals', label: t.newArrivals },
              { r: 'best-sellers', label: t.bestSellers },
              { r: 'sale', label: t.saleDiscounts },
            ] as Array<{ r: PageRoute; label: string }>
          ).map((tab) => (
            <button
              key={tab.r}
              type="button"
              onClick={() => onNavigate(tab.r)}
              className={`whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition ${
                route === tab.r
                  ? 'bg-[#7A1C33] text-[#FAF8F4]'
                  : 'border border-[#D5D1C8] bg-white text-[#1F1A17] hover:border-[#7A1C33]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Search & Controls Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[260px] flex-1">
          <label htmlFor="catalog-live-search" className="sr-only">
            {t.searchPlaceholder}
          </label>
          <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-stone-400" />
          <input
            id="catalog-live-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-11 w-full border border-stone-300 bg-white pr-9 pl-10 text-sm outline-none focus:border-[#7A1C33]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search text"
              className="absolute top-3 right-3 text-stone-400 hover:text-[#1F1A17]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="inline-flex h-11 items-center gap-2 border border-stone-300 bg-white px-4 text-xs font-semibold text-[#1F1A17] hover:border-[#7A1C33]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#7A1C33]" />
          Filters
        </button>

        <label htmlFor="catalog-sort" className="sr-only">
          Sort products
        </label>
        <select
          id="catalog-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="h-11 border border-stone-300 bg-white px-3 text-xs font-semibold text-[#1F1A17] outline-none focus:border-[#7A1C33]"
        >
          <option value="featured">Sort: Featured</option>
          <option value="newest">Sort: Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {/* Live Search Suggestions */}
      {liveSuggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-stone-600">
          <span className="font-semibold text-[#7A1C33]">Instant matches:</span>
          {liveSuggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectProduct(s)}
              className="border border-stone-300 bg-white px-2.5 py-1 hover:border-[#7A1C33]"
            >
              {s.name} ({formatPKR(getEffectivePrice(s))})
            </button>
          ))}
        </div>
      )}

      {/* Multi-Attribute Filters Panel */}
      {showFilters && (
        <div className="mt-4 grid gap-4 border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
          {!routeDefaults.fixedCategory && (
            <div>
              <label htmlFor="filter-category" className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                Category
              </label>
              <select
                id="filter-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 h-9 w-full border border-stone-300 bg-[#FAF8F4] px-2 text-xs"
              >
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-brand" className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Brand
            </label>
            <select
              id="filter-brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1 h-9 w-full border border-stone-300 bg-[#FAF8F4] px-2 text-xs"
            >
              {allBrands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-color" className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Colour
            </label>
            <select
              id="filter-color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="mt-1 h-9 w-full border border-stone-300 bg-[#FAF8F4] px-2 text-xs"
            >
              {allColors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-size" className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Size / Pack
            </label>
            <select
              id="filter-size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="mt-1 h-9 w-full border border-stone-300 bg-[#FAF8F4] px-2 text-xs"
            >
              {allSizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-price" className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Max Price: <span className="font-mono-tabular text-[#7A1C33]">{formatPKR(maxPrice)}</span>
            </label>
            <input
              id="filter-price"
              type="range"
              min={500}
              max={priceCeiling}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-[#7A1C33]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 w-full border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              {t.clearFilters}
            </button>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {results.length === 0 ? (
        <div className="mt-10 border border-stone-200 bg-white p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#1F1A17]">{t.noResults}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 bg-[#7A1C33] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#92243F]"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product) => (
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
      )}
    </div>
  );
}
