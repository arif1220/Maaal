import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { Language, PageRoute, Product, UserSession } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR, getEffectivePrice, routeToPath } from '../utils/commerce';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, product?: Product) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserSession | null;
  products: Product[];
  onGlobalSearch: (query: string) => void;
  promoText?: string;
  promoEnabled?: boolean;
}

export function Navbar({
  lang,
  onToggleLang,
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  products,
  onGlobalSearch,
  promoText,
  promoEnabled,
}: NavbarProps) {
  const t = TRANSLATIONS[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [promoDismissed, setPromoDismissed] = useState(false);

  const suggestions = searchQuery.trim()
    ? products
        .filter((p) => {
          const hay = `${p.name} ${p.nameUr} ${p.sku} ${p.articleNumber} ${p.category} ${p.brand} ${p.colors.join(' ')} ${p.sizes.join(' ')}`.toLowerCase();
          return hay.includes(searchQuery.trim().toLowerCase());
        })
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGlobalSearch(searchQuery);
    setSearchOpen(false);
    onNavigate('shop-all');
  };

  const navLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'shop-all', label: t.navCollections },
    { route: 'prime-mart', label: t.navPrimeMart },
    { route: 'joyland', label: t.navJoyland },
    { route: 'directory', label: t.navDirectory },
    { route: 'track-order', label: t.navTrack },
  ];

  const allCollectionLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: lang === 'ur' ? 'ہوم' : 'Home' },
    { route: 'mens', label: t.mensWear },
    { route: 'womens', label: t.womensWear },
    { route: 'kids', label: t.kidsCollection },
    { route: 'accessories', label: t.accessories },
    { route: 'new-arrivals', label: t.newArrivals },
    { route: 'best-sellers', label: t.bestSellers },
    { route: 'sale', label: t.saleDiscounts },
    { route: 'shop-all', label: t.shopAll },
    { route: 'prime-mart', label: t.navPrimeMart },
    { route: 'joyland', label: t.navJoyland },
    { route: 'directory', label: t.navDirectory },
    { route: 'track-order', label: t.navTrack },
    { route: 'about', label: t.aboutTitle },
    { route: 'contact', label: t.contactTitle },
  ];

  return (
    <div className="no-print sticky top-0 z-40">
      {promoEnabled && promoText && !promoDismissed && (
        <div className="hidden h-9 items-center justify-between bg-[#0B0B0E] px-6 text-xs text-[#FAF8F5] md:flex">
          <span className="w-6" aria-hidden="true" />
          <p className="truncate tracking-wide text-[#DFC070]">{promoText}</p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-stone-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#C8A24E]/25 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Wordmark + Official Emblem */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-left text-base font-bold tracking-tight text-[#4A0E17] sm:gap-2.5 sm:text-xl lg:text-2xl"
          >
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-8 w-8 shrink-0 rounded-full border border-[#C8A24E]/50 bg-[#0B0B0E] object-contain sm:h-10 sm:w-10"
            />
            <span>{t.brandName}</span>
          </button>

          {/* Zone 2: Concise 5 single-line nav links */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-6 lg:flex">
            {navLinks.map((item) => {
              const active = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={routeToPath(item.route)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                  className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
                    active
                      ? 'border-[#4A0E17] text-[#4A0E17]'
                      : 'border-transparent text-[#2B2724] hover:border-[#C8A24E] hover:text-[#4A0E17]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Unified Primary Action Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Open live search"
              className="flex h-9 w-9 items-center justify-center border border-stone-300/80 text-[#111114] transition hover:border-[#4A0E17] hover:text-[#4A0E17] sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#4A0E17] px-2.5 text-xs font-semibold tracking-wide text-[#FAF8F5] transition hover:bg-[#631420] sm:h-10 sm:gap-2 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4 text-[#DFC070]" />
              <span className="hidden sm:inline">{lang === 'ur' ? 'بیگ' : 'Bag'}</span>
              <span className="font-mono-tabular">({cartCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open all pages and account menu"
              className="flex h-9 w-9 items-center justify-center border border-stone-300/80 text-[#111114] transition hover:border-[#4A0E17] hover:text-[#4A0E17] sm:h-10 sm:w-10"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Search Bar Dropdown */}
        {searchOpen && (
          <div className="border-t border-[#C8A24E]/25 bg-white px-4 py-4 shadow-lg sm:px-6">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-4xl gap-2"
              {...({
                toolname: 'search_mall_catalog',
                tooldescription: 'Search Mall of Qadirabad products by name, SKU, brand, color, or category.',
              } as Record<string, string>)}
            >
              <div className="relative flex-1">
                <label htmlFor="global-live-search" className="sr-only">
                  {t.searchPlaceholder}
                </label>
                <input
                  id="global-live-search"
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="h-11 w-full border border-stone-300 bg-[#FAF8F5] px-4 text-sm text-[#111114] outline-none focus:border-[#4A0E17]"
                />
              </div>
              <button
                type="submit"
                className="h-11 shrink-0 whitespace-nowrap bg-[#0B0B0E] px-5 text-xs font-semibold uppercase tracking-wider text-[#DFC070] hover:bg-[#4A0E17] hover:text-white"
              >
                {lang === 'ur' ? 'تلاش کریں' : 'Search'}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-11 w-11 items-center justify-center border border-stone-300 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mx-auto mt-3 max-w-4xl divide-y divide-stone-100 border border-stone-200 bg-[#FAF8F5]">
                {suggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onNavigate('product', p);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-white"
                  >
                    <div>
                      <p className="font-medium text-[#111114]">{lang === 'ur' && p.nameUr ? p.nameUr : p.name}</p>
                      <p className="text-xs text-stone-500">
                        {p.category} · {p.sku} · {p.articleNumber}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#4A0E17]">
                      {formatPKR(getEffectivePrice(p))}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Full Navigation, Language & Account Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-[#0B0B0E] p-6 text-[#FAF8F5] shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#C8A24E]/25 pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Mall1_b5aaafad.png"
                    alt="Mall of Qadirabad Logo"
                    className="h-12 w-12 shrink-0 rounded-full border border-[#C8A24E]/50 bg-[#0B0B0E] object-contain"
                  />
                  <div>
                    <p className="font-display text-2xl font-bold text-[#DFC070]">{t.brandName}</p>
                    <p className="text-xs text-stone-400">{t.brandBy} · {t.tagline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="border border-[#C8A24E]/30 p-2 text-stone-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border border-[#C8A24E]/25 bg-[#16161B] p-3">
                <span className="text-xs text-stone-300">
                  {lang === 'ur' ? 'زبان تبدیل کریں' : 'Display Language'}
                </span>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="bg-[#4A0E17] px-3 py-1.5 text-xs font-semibold text-[#DFC070] hover:bg-[#631420]"
                >
                  {lang === 'en' ? 'اردو (Urdu)' : 'English'}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2">
                {allCollectionLinks.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate(item.route);
                    }}
                    className={`border px-3 py-2.5 text-left text-xs font-medium transition ${
                      currentRoute === item.route
                        ? 'border-[#C8A24E] bg-[#4A0E17] text-white'
                        : 'border-white/10 bg-[#16161B] text-stone-200 hover:border-[#C8A24E]/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-3 border-t border-[#C8A24E]/25 pt-5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate(user ? (user.accountType === 'staff' ? 'admin' : 'account') : 'login');
                }}
                className="flex w-full items-center justify-center gap-2 bg-[#C8A24E] py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0E] hover:bg-[#DFC070]"
              >
                <User className="h-4 w-4" />
                {user
                  ? user.accountType === 'staff'
                    ? `${t.adminPortal} (${user.name})`
                    : `${t.accountTitle} (${user.name})`
                  : t.loginTitle}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate('admin');
                }}
                className="w-full border border-[#C8A24E]/40 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#DFC070] hover:bg-[#4A0E17]/60"
              >
                {t.adminPortal} & Staff Access
              </button>

              <p className="pt-2 text-center text-xs text-stone-500">
                Main Lari Adda, Qadirabad · 0310-6123531
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
