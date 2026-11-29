import type { CartItem, Coupon, PageRoute, PermissionKey, Product, StaffRole } from '../types';

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function getEffectivePrice(product: Pick<Product, 'sellingPrice' | 'discountPrice'>): number {
  if (
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice > 0 &&
    product.discountPrice < product.sellingPrice
  ) {
    return product.discountPrice;
  }
  return product.sellingPrice;
}

export function getDiscountPercent(product: Pick<Product, 'sellingPrice' | 'discountPrice'>): number {
  const effective = getEffectivePrice(product);
  if (effective >= product.sellingPrice || product.sellingPrice <= 0) return 0;
  return Math.round(((product.sellingPrice - effective) / product.sellingPrice) * 100);
}

export function calculateCartTotals(
  items: CartItem[],
  coupon: Coupon | null,
  freeShippingThreshold = 5000,
  standardDeliveryFee = 250,
  nowDate = new Date(),
): {
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  couponError: string | null;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0,
  );

  let discountAmount = 0;
  let couponError: string | null = null;

  if (coupon) {
    const expiry = new Date(coupon.expiresAt);
    if (!coupon.isActive) {
      couponError = 'Coupon is inactive.';
    } else if (!Number.isNaN(expiry.getTime()) && expiry.getTime() < nowDate.getTime()) {
      couponError = 'Coupon has expired.';
    } else if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      couponError = 'Coupon usage limit reached.';
    } else if (subtotal < coupon.minOrderAmount) {
      couponError = `Minimum order of ${formatPKR(coupon.minOrderAmount)} required.`;
    } else {
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
      } else {
        discountAmount = Math.round(coupon.discountValue);
      }
      discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
    }
  }

  const netAfterDiscount = Math.max(0, subtotal - discountAmount);
  const deliveryCharge =
    items.length === 0 || netAfterDiscount >= freeShippingThreshold ? 0 : standardDeliveryFee;

  return {
    subtotal,
    discountAmount,
    deliveryCharge,
    totalAmount: netAfterDiscount + deliveryCharge,
    couponError,
  };
}

export interface ProductSearchFilter {
  query?: string;
  category?: string;
  brand?: string;
  color?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  storeType?: 'all' | 'fashion' | 'prime_mart';
  onlyNew?: boolean;
  onlyBestseller?: boolean;
  onlySale?: boolean;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}

export function filterAndSortProducts(products: Product[], filter: ProductSearchFilter): Product[] {
  const q = (filter.query ?? '').trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (filter.storeType && filter.storeType !== 'all' && p.storeType !== filter.storeType) {
      return false;
    }
    if (filter.category && filter.category !== 'All' && p.category !== filter.category) {
      return false;
    }
    if (filter.brand && filter.brand !== 'All' && p.brand !== filter.brand) {
      return false;
    }
    if (
      filter.color &&
      filter.color !== 'All' &&
      !p.colors.some((c) => c.toLowerCase() === filter.color!.toLowerCase())
    ) {
      return false;
    }
    if (
      filter.size &&
      filter.size !== 'All' &&
      !p.sizes.some((s) => s.toLowerCase() === filter.size!.toLowerCase())
    ) {
      return false;
    }
    const price = getEffectivePrice(p);
    if (filter.minPrice !== undefined && filter.minPrice > 0 && price < filter.minPrice) {
      return false;
    }
    if (filter.maxPrice !== undefined && filter.maxPrice > 0 && price > filter.maxPrice) {
      return false;
    }
    if (filter.onlyNew && !p.isNewArrival) return false;
    if (filter.onlyBestseller && !p.isBestseller) return false;
    if (filter.onlySale && getDiscountPercent(p) <= 0) return false;

    if (q) {
      const haystack = [
        p.name,
        p.nameUr,
        p.sku,
        p.articleNumber,
        p.category,
        p.subcategory,
        p.brand,
        ...p.colors,
        ...p.sizes,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filter.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      break;
    case 'price-desc':
      sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      break;
    case 'newest':
      sorted.sort((a, b) => b.id - a.id);
      break;
    default:
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.id - a.id);
  }
  return sorted;
}

export const DEFAULT_ROLE_PERMISSIONS: Record<StaffRole, PermissionKey[]> = {
  admin: [
    'products',
    'orders',
    'customers',
    'inventory',
    'cms',
    'coupons',
    'reports',
    'staff',
    'joyland',
    'primemart',
    'directory',
    'notifications',
  ],
  manager: [
    'products',
    'orders',
    'customers',
    'inventory',
    'joyland',
    'primemart',
    'directory',
    'notifications',
  ],
  sales_staff: ['orders', 'customers', 'notifications'],
  inventory_staff: ['products', 'inventory', 'primemart', 'notifications'],
  accounts_staff: ['orders', 'reports', 'coupons', 'notifications'],
};

export function hasPermission(
  role: StaffRole | undefined,
  permissions: PermissionKey[] | undefined,
  required: PermissionKey,
): boolean {
  if (role === 'admin') return true;
  if (!permissions) return false;
  return permissions.includes(required);
}

export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const STATIC_ROUTE_SLUGS: Record<Exclude<PageRoute, 'home' | 'product'>, string> = {
  mens: '/mens',
  womens: '/womens',
  kids: '/kids',
  accessories: '/accessories',
  'new-arrivals': '/new-arrivals',
  'best-sellers': '/best-sellers',
  sale: '/sale',
  'shop-all': '/shop-all',
  cart: '/cart',
  checkout: '/checkout',
  login: '/login',
  account: '/account',
  'track-order': '/track-order',
  joyland: '/joyland',
  'prime-mart': '/prime-mart',
  directory: '/directory',
  about: '/about',
  contact: '/contact',
  terms: '/terms',
  privacy: '/privacy',
  admin: '/admin',
};

export function routeToPath(route: PageRoute, productId?: number): string {
  if (route === 'home') return '/';
  if (route === 'product') return productId ? `/product/${productId}` : '/shop-all';
  return STATIC_ROUTE_SLUGS[route] ?? '/';
}

export function pathToRoute(pathname: string): { route: PageRoute | null; productId?: number } {
  const clean = pathname.replace(/\.md$/i, '').replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index' || clean === '/index.html') {
    return { route: 'home' };
  }
  const prodMatch = /^\/product\/(\d+)$/.exec(clean);
  if (prodMatch) {
    return { route: 'product', productId: Number(prodMatch[1]) };
  }
  for (const [key, slug] of Object.entries(STATIC_ROUTE_SLUGS)) {
    if (slug === clean) {
      return { route: key as PageRoute };
    }
  }
  return { route: null };
}

