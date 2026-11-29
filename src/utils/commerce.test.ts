import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  DEFAULT_ROLE_PERMISSIONS,
  filterAndSortProducts,
  formatPKR,
  getDiscountPercent,
  getEffectivePrice,
  hasPermission,
  isSafeUrl,
  pathToRoute,
  routeToPath,
} from './commerce';
import type { CartItem, Coupon, Product } from '../types';

const sampleProducts: Product[] = [
  {
    id: 1,
    sku: 'MQ-MN-101',
    articleNumber: 'ART-901',
    name: 'Royal Maroon Sherwani Waistcoat',
    nameUr: 'شاہی میرون شیروانی واسکٹ',
    category: "Men's Wear",
    subcategory: 'Formal',
    brand: 'Riwaj Signature',
    storeType: 'fashion',
    purchasePrice: 8000,
    sellingPrice: 14500,
    discountPrice: 12500,
    sizes: ['M', 'L', 'XL'],
    colors: ['Maroon', 'Black'],
    stockQty: 14,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestseller: true,
    isNewArrival: true,
    isAvailable: true,
    images: ['/src/assets/images/product_mens_sherwani_1795959112769.jpg'],
    description: 'Hand-embellished collar waistcoat.',
    descriptionUr: 'عمدہ کڑھائی والی واسکٹ',
  },
  {
    id: 2,
    sku: 'MQ-PM-202',
    articleNumber: 'PM-55',
    name: 'Super Kernel Basmati Rice 5kg',
    nameUr: 'سپر کرنل باسمتی چاول 5 کلو',
    category: 'Grains & Staples',
    subcategory: 'Rice',
    brand: 'Prime Harvest',
    storeType: 'prime_mart',
    purchasePrice: 1850,
    sellingPrice: 2300,
    discountPrice: null,
    sizes: ['5kg'],
    colors: ['Natural'],
    stockQty: 40,
    lowStockThreshold: 10,
    isFeatured: false,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: [],
    description: 'Aged aromatic basmati rice.',
    descriptionUr: 'خوشبودار باسمتی چاول',
  },
];

test('formatPKR formats integer PKR currency cleanly', () => {
  assert.equal(formatPKR(12500), 'Rs. 12,500');
  assert.equal(formatPKR(500), 'Rs. 500');
});

test('getEffectivePrice and getDiscountPercent respect discount price', () => {
  assert.equal(getEffectivePrice(sampleProducts[0]), 12500);
  assert.equal(getDiscountPercent(sampleProducts[0]), 14);
  assert.equal(getEffectivePrice(sampleProducts[1]), 2300);
  assert.equal(getDiscountPercent(sampleProducts[1]), 0);
});

test('calculateCartTotals computes percentage coupons, free shipping, and minimum order validation', () => {
  const cart: CartItem[] = [
    {
      productId: 1,
      sku: 'MQ-MN-101',
      name: 'Royal Maroon Sherwani Waistcoat',
      nameUr: 'شاہی میرون شیروانی واسکٹ',
      brand: 'Riwaj Signature',
      storeType: 'fashion',
      unitPrice: 12500,
      quantity: 1,
      size: 'L',
      color: 'Maroon',
      image: '',
    },
  ];
  const coupon: Coupon = {
    id: 1,
    code: 'RIWAJ10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 5000,
    maxUses: 100,
    usedCount: 2,
    expiresAt: '2028-12-31T23:59:59Z',
    isActive: true,
  };

  const result = calculateCartTotals(cart, coupon, 5000, 250, new Date('2026-11-29T00:00:00Z'));
  assert.equal(result.subtotal, 12500);
  assert.equal(result.discountAmount, 1250);
  assert.equal(result.deliveryCharge, 0);
  assert.equal(result.totalAmount, 11250);
  assert.equal(result.couponError, null);

  const belowThreshold = calculateCartTotals(
    [{ ...cart[0], unitPrice: 2000 }],
    coupon,
    5000,
    250,
    new Date('2026-11-29T00:00:00Z'),
  );
  assert.equal(belowThreshold.discountAmount, 0);
  assert.equal(belowThreshold.deliveryCharge, 250);
  assert.equal(belowThreshold.totalAmount, 2250);
  assert.ok(belowThreshold.couponError?.includes('Minimum order'));
});

test('filterAndSortProducts searches by SKU, article number, color, size, and price range', () => {
  assert.equal(filterAndSortProducts(sampleProducts, { query: 'ART-901' }).length, 1);
  assert.equal(filterAndSortProducts(sampleProducts, { color: 'Maroon', size: 'XL' }).length, 1);
  assert.equal(filterAndSortProducts(sampleProducts, { storeType: 'prime_mart' }).length, 1);
  assert.equal(filterAndSortProducts(sampleProducts, { minPrice: 3000, maxPrice: 13000 }).length, 1);
});

test('RBAC permission and safe URL checks enforce security boundaries', () => {
  assert.equal(hasPermission('admin', [], 'staff'), true);
  assert.equal(hasPermission('sales_staff', DEFAULT_ROLE_PERMISSIONS.sales_staff, 'orders'), true);
  assert.equal(hasPermission('sales_staff', DEFAULT_ROLE_PERMISSIONS.sales_staff, 'staff'), false);
  assert.equal(isSafeUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeUrl('https://mallofqadirabad.com/'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
});

test('routeToPath and pathToRoute map storefront routes cleanly and reject unknown paths', () => {
  assert.equal(routeToPath('home'), '/');
  assert.equal(routeToPath('about'), '/about');
  assert.equal(routeToPath('product', 42), '/product/42');
  assert.deepEqual(pathToRoute('/'), { route: 'home' });
  assert.deepEqual(pathToRoute('/about/'), { route: 'about' });
  assert.deepEqual(pathToRoute('/product/42'), { route: 'product', productId: 42 });
  assert.deepEqual(pathToRoute('/missing-url-xyz'), { route: null });
});
