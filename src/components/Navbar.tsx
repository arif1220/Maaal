import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { Language, PageRoute, Product, UserSession } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { filterAndSortProducts, formatPKR, getEffectivePrice, routeToPath } from '../utils/commerce';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, product?: Product, keepSearch?: boolean) => void;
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
    ? filterAndSortProducts(products, { query: searchQuery }).slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGlobalSearch(searchQuery);
    setSearchOpen(false);
    onNavigate('shop-all', undefined, true);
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
        <div className="hidden h-9 items-center justify-between border-b border-[#E6DFD3] bg-[#F3EFE7] px-6 text-xs text-[#7A1C33] md:flex">
          <span className="w-6" aria-hidden="true" />
          <p className="truncate font-medium tracking-wide text-[#7A1C33]">{promoText}</p>
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-[#645A52] hover:text-[#1F1A17]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#E6DFD3] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Royal Wordmark + Official Emblem */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-royal inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-left text-sm font-semibold uppercase tracking-[0.06em] text-[#7A1C33] sm:gap-2.5 sm:text-base lg:text-lg"
          >
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-8 w-8 shrink-0 rounded-full border border-[#D8CEBE] bg-white object-contain p-0.5 sm:h-10 sm:w-10"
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
                  className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-[13px] font-medium uppercase tracking-[0.07em] transition-colors ${
                    active
                      ? 'border-[#7A1C33] text-[#7A1C33]'
                      : 'border-transparent text-[#3D352F] hover:border-[#B88B38] hover:text-[#7A1C33]'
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
              className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33] sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#7A1C33] px-2.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#92243F] sm:h-10 sm:gap-2 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4 text-[#F5ECD7]" />
              <span className="hidden sm:inline">{lang === 'ur' ? 'بیگ' : 'Bag'}</span>
              <span className="font-mono-tabular">({cartCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open all pages and account menu"
              className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33] sm:h-10 sm:w-10"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Search Bar Dropdown */}
        {searchOpen && (
          <div className="border-t border-[#E6DFD3] bg-white px-4 py-4 shadow-lg sm:px-6">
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
                  className="h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-4 text-sm text-[#1F1A17] outline-none focus:border-[#7A1C33]"
                />
              </div>
              <button
                type="submit"
                className="h-11 shrink-0 whitespace-nowrap bg-[#7A1C33] px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#92243F]"
              >
                {lang === 'ur' ? 'تلاش کریں' : 'Search'}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-11 w-11 items-center justify-center border border-[#D8CEBE] text-[#645A52] hover:bg-[#F3EFE7]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mx-auto mt-3 max-w-4xl divide-y divide-[#E6DFD3] border border-[#E6DFD3] bg-[#FAF8F4]">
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
                      <p className="font-medium text-[#1F1A17]">{lang === 'ur' && p.nameUr ? p.nameUr : p.name}</p>
                      <p className="text-xs text-[#645A52]">
                        {p.category} · {p.sku} · {p.articleNumber}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#7A1C33]">
                      {formatPKR(getEffectivePrice(p))}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Full Navigation, Language & Account Drawer (Light Luxury) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1F1A17]/35 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#E6DFD3] bg-[#FAF8F4] p-6 text-[#1F1A17] shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Mall1_b5aaafad.png"
                    alt="Mall of Qadirabad Logo"
                    className="h-12 w-12 shrink-0 rounded-full border border-[#D8CEBE] bg-white object-contain p-0.5"
                  />
                  <div>
                    <p className="font-royal text-lg font-bold tracking-[0.06em] text-[#7A1C33]">{t.brandName}</p>
                    <p className="font-editorial-italic text-xs text-[#645A52]">{t.brandBy} · {t.tagline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="border border-[#D8CEBE] bg-white p-2 text-[#645A52] hover:border-[#7A1C33] hover:text-[#7A1C33]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border border-[#E6DFD3] bg-[#F3EFE7] p-3">
                <span className="text-xs font-medium text-[#1F1A17]">
                  {lang === 'ur' ? 'زبان تبدیل کریں' : 'Display Language'}
                </span>
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="bg-[#7A1C33] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#92243F]"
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
                        ? 'border-[#7A1C33] bg-[#7A1C33] text-white'
                        : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#B88B38] hover:text-[#7A1C33]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 space-y-3 border-t border-[#E6DFD3] pt-5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate(user ? (user.accountType === 'staff' ? 'admin' : 'account') : 'login');
                }}
                className="flex w-full items-center justify-center gap-2 bg-[#7A1C33] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]"
              >
                <User className="h-4 w-4 text-[#F5ECD7]" />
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
                className="w-full border border-[#D8CEBE] bg-white py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1F1A17] hover:border-[#7A1C33] hover:text-[#7A1C33]"
              >
                {t.adminPortal} & Staff Access
              </button>

              <PWAInstallButton
                variant="drawer"
                lang={lang}
                onActionComplete={() => setMenuOpen(false)}
              />

              <p className="pt-2 text-center text-xs text-[#645A52]">
                Main Lari Adda, Qadirabad · 0310-6123531
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
