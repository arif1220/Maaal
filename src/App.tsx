import { useEffect, useRef, useState } from 'react';
import { api, setAuthToken } from './api/client';
import type {
  CartItem,
  CmsContent,
  JoylandRide,
  Language,
  MallShop,
  PageRoute,
  Product,
  UserSession,
} from './types';
import { getEffectivePrice, pathToRoute, routeToPath } from './utils/commerce';
import { registerWebMcpTools } from './utils/webmcp';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { CartPageView } from './components/CartPageView';
import { CheckoutView } from './components/CheckoutView';
import { AccountView, AuthView } from './components/AuthAndAccountViews';
import { TrackOrderView } from './components/TrackOrderView';
import { JoylandParkView } from './components/JoylandParkView';
import { PrimeMartView } from './components/PrimeMartView';
import { MallDirectoryView } from './components/MallDirectoryView';
import {
  AboutUsView,
  ContactUsView,
  Footer,
  PrivacyView,
  TermsView,
} from './components/StaticPages';
import { AdminDashboard } from './components/AdminDashboard';
import { OfflineIndicator } from './components/OfflineIndicator';

const INITIAL_CMS: CmsContent = {
  heroTitle: 'Mall of Qadirabad by Riwaj',
  heroTitleUr: 'مال آف قادر آباد بائے رواج',
  heroSubtitle: 'Fashion Beyond Trends — Couture, Prime Mart Essentials & Joyland Family Park at Main Lari Adda, Qadirabad.',
  heroSubtitleUr: 'فیشن بیونڈ ٹرینڈز — مین لاری اڈہ قادر آباد میں لگژری ملبوسات، پرائم مارٹ اور جوائے لینڈ فیملی پارک۔',
  heroBannerImage: '/src/assets/images/hero_mall_atrium_1795959113376.jpg',
  joylandBannerImage: '/assets/aistudio/U_1b6032ff.png',
  promoStripText: 'Complimentary Nationwide Delivery on Orders Over Rs. 5,000 · Use Code RIWAJ10 for 10% Off',
  promoStripEnabled: true,
  joylandTicketPrice: 500,
  freeShippingThreshold: 5000,
  standardDeliveryFee: 250,
  aboutStory: '',
  contactPhone: '0310-6123531',
  contactEmail: 'qadirabadmall@gmail.com',
  contactAddress: 'Main Lari Adda, Qadirabad, Pakistan',
  sliders: [],
  offers: [],
  testimonials: [],
  gallery: [],
};

export default function App() {
  const initialLocation = typeof window !== 'undefined' ? pathToRoute(window.location.pathname) : { route: 'home' as PageRoute };
  const [lang, setLang] = useState<Language>('en');
  const [route, setRoute] = useState<PageRoute>(initialLocation.route ?? 'home');
  const [pendingProductId, setPendingProductId] = useState<number | undefined>(initialLocation.productId);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState(() =>
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('q') ?? '' : '',
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [cms, setCms] = useState<CmsContent>(INITIAL_CMS);
  const [shops, setShops] = useState<MallShop[]>([]);
  const [joyland, setJoyland] = useState<{ ticketPrice: number; rides: JoylandRide[] }>({
    ticketPrice: 500,
    rides: [],
  });

  const [user, setUser] = useState<UserSession | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const productsRef = useRef<Product[]>(products);
  const shopsRef = useRef<MallShop[]>(shops);
  const joylandRef = useRef(joyland);
  productsRef.current = products;
  shopsRef.current = shops;
  joylandRef.current = joyland;

  const loadStorefrontData = async () => {
    try {
      const [prodRes, cmsRes, dirRes, joyRes] = await Promise.all([
        api.getProducts(),
        api.getCms(),
        api.getDirectory(),
        api.getJoyland(),
      ]);
      if (Array.isArray(prodRes?.products)) setProducts(prodRes.products);
      if (cmsRes?.cms) setCms(cmsRes.cms);
      if (Array.isArray(dirRes?.shops)) setShops(dirRes.shops);
      if (joyRes && typeof joyRes.ticketPrice === 'number') setJoyland(joyRes);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    loadStorefrontData();
  }, []);

  useEffect(() => {
    if (pendingProductId && products.length > 0 && !selectedProduct) {
      const found = products.find((p) => p.id === pendingProductId);
      if (found) {
        setSelectedProduct(found);
        setPendingProductId(undefined);
      }
    }
  }, [pendingProductId, products, selectedProduct]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = pathToRoute(window.location.pathname);
      if (parsed.route) {
        setRoute(parsed.route);
        if (parsed.productId) {
          const found = productsRef.current.find((p) => p.id === parsed.productId) ?? null;
          setSelectedProduct(found);
          setPendingProductId(found ? undefined : parsed.productId);
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const path = routeToPath(route, selectedProduct?.id);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = `${window.location.origin}${path}`;
    }
  }, [route, selectedProduct]);

  const navigate = (nextRoute: PageRoute, product?: Product, keepSearch = false) => {
    if (product) {
      setSelectedProduct(product);
      setPendingProductId(undefined);
    }
    if (!keepSearch && !product) {
      setSearchQuery('');
    }
    setRoute(nextRoute);
    const nextPath = routeToPath(nextRoute, product?.id);
    if (typeof window !== 'undefined' && (window.location.pathname !== nextPath || window.location.search)) {
      window.history.pushState({ route: nextRoute }, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    registerWebMcpTools({
      getProducts: () => productsRef.current,
      getShops: () => shopsRef.current,
      getJoyland: () => joylandRef.current,
      onNavigate: (nextRoute, product) => navigate(nextRoute, product, nextRoute === 'shop-all'),
      onGlobalSearch: setSearchQuery,
    });
  }, []);

  const handleAuthenticated = async (token: string, nextUser: UserSession) => {
    setAuthToken(token);
    setUser(nextUser);
    try {
      const me = await api.getMe();
      setFavoriteIds(me.favoriteIds);
    } catch {
      // ok
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setFavoriteIds([]);
    navigate('home');
  };

  const addToCart = (product: Product, size?: string, color?: string, qty = 1, openDrawer = true) => {
    if (!product.isAvailable || product.stockQty <= 0) return;
    const chosenSize = size ?? product.sizes[0] ?? 'Standard';
    const chosenColor = color ?? product.colors[0] ?? 'Default';
    const unitPrice = getEffectivePrice(product);

    setCart((prev) => {
      const idx = prev.findIndex(
        (it) => it.productId === product.id && it.size === chosenSize && it.color === chosenColor,
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          nameUr: product.nameUr,
          brand: product.brand,
          storeType: product.storeType,
          unitPrice,
          quantity: qty,
          size: chosenSize,
          color: chosenColor,
          image: product.images[0] ?? '',
        },
      ];
    });
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
  };

  const updateCartQty = (idx: number, nextQty: number) => {
    setCart((prev) => {
      if (nextQty <= 0) return prev.filter((_, i) => i !== idx);
      const copy = [...prev];
      copy[idx] = { ...copy[idx], quantity: nextQty };
      return copy;
    });
  };

  const removeCartItem = (idx: number) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleFavorite = async (productId: number) => {
    if (user) {
      try {
        const res = await api.toggleFavorite(productId);
        setFavoriteIds(res.favoriteIds);
        return;
      } catch {
        // fallback below
      }
    }
    setFavoriteIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (route === 'admin') {
    return (
      <AdminDashboard
        user={user}
        cms={cms}
        products={products}
        shops={shops}
        onAuthenticated={handleAuthenticated}
        onLogout={handleLogout}
        onRefreshGlobalData={loadStorefrontData}
        onUpdateCmsGlobal={setCms}
        onBackToStorefront={() => navigate('home')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1F1A17]">
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ur' : 'en'))}
        currentRoute={route}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => setCartDrawerOpen(true)}
        user={user}
        products={products}
        onGlobalSearch={setSearchQuery}
        promoText={cms.promoStripText}
        promoEnabled={cms.promoStripEnabled}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            cms={cms}
            products={products}
            lang={lang}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSelectProduct={(p) => navigate('product', p)}
            onQuickAdd={(p) => addToCart(p)}
            onNavigate={navigate}
          />
        )}

        {(route === 'mens' ||
          route === 'womens' ||
          route === 'kids' ||
          route === 'accessories' ||
          route === 'new-arrivals' ||
          route === 'best-sellers' ||
          route === 'sale' ||
          route === 'shop-all') && (
          <CatalogView
            key={route}
            route={route}
            products={products}
            lang={lang}
            initialQuery={searchQuery}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSelectProduct={(p) => navigate('product', p)}
            onQuickAdd={(p) => addToCart(p)}
            onNavigate={navigate}
          />
        )}

        {route === 'product' && selectedProduct && (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={products.filter(
              (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category,
            )}
            lang={lang}
            isFavorite={favoriteIds.includes(selectedProduct.id)}
            onToggleFavorite={toggleFavorite}
            onAddToCart={(p, s, c, q) => addToCart(p, s, c, q, true)}
            onBuyNow={(p, s, c, q) => {
              addToCart(p, s, c, q, false);
              navigate('checkout');
            }}
            onBack={() => navigate('shop-all')}
            onSelectProduct={(p) => navigate('product', p)}
          />
        )}

        {route === 'cart' && (
          <CartPageView
            items={cart}
            lang={lang}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeCartItem}
            onNavigate={navigate}
          />
        )}

        {route === 'checkout' && (
          <CheckoutView
            items={cart}
            user={user}
            cms={cms}
            lang={lang}
            onOrderSuccess={() => {
              setCart([]);
              loadStorefrontData();
            }}
            onNavigate={navigate}
          />
        )}

        {route === 'login' && (
          <AuthView
            lang={lang}
            onAuthenticated={handleAuthenticated}
            onNavigate={navigate}
          />
        )}

        {route === 'account' && (
          user ? (
            <AccountView
              user={user}
              products={products}
              favoriteIds={favoriteIds}
              lang={lang}
              onUserUpdate={setUser}
              onToggleFavorite={toggleFavorite}
              onSelectProduct={(p) => navigate('product', p)}
              onQuickAdd={(p) => addToCart(p)}
              onLogout={handleLogout}
            />
          ) : (
            <AuthView
              lang={lang}
              onAuthenticated={handleAuthenticated}
              onNavigate={navigate}
            />
          )
        )}

        {route === 'track-order' && <TrackOrderView lang={lang} />}

        {route === 'joyland' && (
          <JoylandParkView
            rides={joyland.rides}
            ticketPrice={joyland.ticketPrice}
            bannerImage={cms.joylandBannerImage}
            user={user}
            lang={lang}
          />
        )}

        {route === 'prime-mart' && (
          <PrimeMartView
            products={products}
            lang={lang}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
            onSelectProduct={(p) => navigate('product', p)}
            onQuickAdd={(p) => addToCart(p)}
          />
        )}

        {route === 'directory' && <MallDirectoryView shops={shops} lang={lang} />}
        {route === 'about' && <AboutUsView cms={cms} lang={lang} />}
        {route === 'contact' && <ContactUsView cms={cms} lang={lang} />}
        {route === 'terms' && <TermsView lang={lang} />}
        {route === 'privacy' && <PrivacyView lang={lang} />}
      </main>

      <Footer cms={cms} lang={lang} onNavigate={navigate} />

      <CartDrawer
        open={cartDrawerOpen}
        items={cart}
        lang={lang}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onNavigate={navigate}
      />

      <OfflineIndicator />
    </div>
  );
}
