import { db, getSetting, setSetting } from './db';
import { hashPassword } from './crypto';
import { CATALOG_V2_PRODUCTS, OLD_FASHION_SKUS, type CatalogSeedProduct } from './catalogSeedData';
import type { CmsContent } from '../src/types';

export const DEFAULT_CMS: CmsContent = {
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
  aboutStory:
    'Founded under the leadership of Ch. Moazzam Shahzad, Mall of Qadirabad by Riwaj brings flagship Pakistani couture, curated daily essentials at Prime Mart, and family entertainment at Joyland Park under one architectural roof at Main Lari Adda, Qadirabad.',
  contactPhone: '0310-6123531',
  contactEmail: 'qadirabadmall@gmail.com',
  contactAddress: 'Main Lari Adda, Qadirabad, Pakistan',
  sliders: [
    {
      id: 's1',
      title: 'Sapphire, Bareezé & Sohpe Seasonal Edit',
      subtitle: 'Premium khaddar 2-piece & 3-piece unstitched suits and designer sarees.',
      ctaLabel: 'Explore Collections',
      route: 'womens',
      image: '/assets/aistudio/A_0bca34d9.png',
    },
    {
      id: 's2',
      title: 'Joyland Indoor Family Park',
      subtitle: 'Video games, mini train ride, kids rides & family relax zone starting Rs. 500.',
      ctaLabel: 'Book Tickets',
      route: 'joyland',
      image: '/assets/aistudio/U_1b6032ff.png',
    },
  ],
  offers: [
    {
      id: 'o1',
      title: 'Riwaj Privilege 10% Off',
      code: 'RIWAJ10',
      summary: 'Save 10% on fashion orders above Rs. 5,000.',
    },
    {
      id: 'o2',
      title: 'Prime Mart Flat Rs. 300 Off',
      code: 'PRIME300',
      summary: 'Save Rs. 300 on grocery baskets above Rs. 4,000.',
    },
  ],
  testimonials: [
    {
      id: 't1',
      name: 'Ayesha Tariq',
      city: 'Mandi Bahauddin',
      role: 'Bridal Boutique Client',
      quote: 'The Riwaj maroon velvet ensemble arrived in Qadirabad packaging within 48 hours—the embroidery exceeded every boutique in Lahore.',
    },
    {
      id: 't2',
      name: 'Bilal Raza Gondal',
      city: 'Qadirabad',
      role: 'Prime Mart & Joyland Patron',
      quote: 'Booking Joyland family passes online and picking up Prime Mart groceries in one trip has transformed weekends for our family.',
    },
  ],
  gallery: [
    {
      id: 'g1',
      title: 'Grand Atrium Chandelier Hall',
      caption: 'Ground & First Floor Couture Promenade',
      image: '/src/assets/images/hero_mall_atrium_1795959113376.jpg',
    },
    {
      id: 'g2',
      title: 'Riwaj & Bareezé Seasonal Showcase',
      caption: 'Sapphire Day To Day & Bareezé By Amal Khaddar Edit',
      image: '/assets/aistudio/A_0bca34d9.png',
    },
    {
      id: 'g3',
      title: 'Joyland Indoor Entertainment Park',
      caption: 'Third Floor Family Entertainment Wing',
      image: '/assets/aistudio/U_1b6032ff.png',
    },
  ],
};

function insertSeedProductRow(
  stmt: ReturnType<typeof db.prepare>,
  p: CatalogSeedProduct,
): void {
  stmt.run(
    p.sku,
    p.articleNumber,
    p.name,
    p.nameUr,
    p.category,
    p.subcategory,
    p.brand,
    p.storeType,
    p.purchasePrice,
    p.sellingPrice,
    p.discountPrice,
    JSON.stringify(p.sizes),
    JSON.stringify(p.colors),
    p.stockQty,
    p.lowStockThreshold,
    p.isFeatured ? 1 : 0,
    p.isBestseller ? 1 : 0,
    p.isNewArrival ? 1 : 0,
    p.isAvailable ? 1 : 0,
    JSON.stringify(p.images),
    p.description,
    p.descriptionUr,
  );
}

const PRIME_MART_SEED: CatalogSeedProduct[] = [
  {
    sku: 'MQ-PM-501',
    articleNumber: 'PM-GR-101',
    name: 'Prime Harvest Aged Basmati Rice (5 kg)',
    nameUr: 'پرائم ہارویسٹ باسمتی چاول 5 کلو',
    category: 'Grains & Staples',
    subcategory: 'Rice & Flour',
    brand: 'Prime Mart',
    storeType: 'prime_mart',
    purchasePrice: 1850,
    sellingPrice: 2290,
    discountPrice: 2150,
    sizes: ['5 kg'],
    colors: ['Natural'],
    stockQty: 64,
    lowStockThreshold: 15,
    isFeatured: true,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: [],
    description: 'Extra-long grain aged Punjab super kernel basmati rice, double-sorted for Prime Mart.',
    descriptionUr: 'اعلیٰ معیار کے پرانے سپر کرنل باسمتی چاول۔',
  },
  {
    sku: 'MQ-PM-502',
    articleNumber: 'PM-OL-108',
    name: 'Pure Cold-Pressed Canola Cooking Oil (5 L)',
    nameUr: 'خالص کنولا کوکنگ آئل 5 لیٹر',
    category: 'Cooking Oils & Ghee',
    subcategory: 'Cooking Oil',
    brand: 'Prime Mart',
    storeType: 'prime_mart',
    purchasePrice: 2200,
    sellingPrice: 2650,
    discountPrice: null,
    sizes: ['5 Litre'],
    colors: ['Golden'],
    stockQty: 48,
    lowStockThreshold: 12,
    isFeatured: false,
    isBestseller: true,
    isNewArrival: false,
    isAvailable: true,
    images: [],
    description: 'Vitamin-enriched cholesterol-free cooking oil bottle sealed for freshness.',
    descriptionUr: 'وٹامن سے بھرپور خالص کوکنگ آئل۔',
  },
  {
    sku: 'MQ-PM-503',
    articleNumber: 'PM-BV-204',
    name: 'Kashmiri Pink Chai & Cardamom Blend (450 g)',
    nameUr: 'کشمیری چائے اور الائچی بلینڈ',
    category: 'Beverages & Tea',
    subcategory: 'Tea & Coffee',
    brand: 'Prime Mart',
    storeType: 'prime_mart',
    purchasePrice: 620,
    sellingPrice: 890,
    discountPrice: 790,
    sizes: ['450 g'],
    colors: ['Pink Leaf'],
    stockQty: 35,
    lowStockThreshold: 10,
    isFeatured: false,
    isBestseller: false,
    isNewArrival: true,
    isAvailable: true,
    images: [],
    description: 'Artisanal green tea leaves blended with green cardamom pods for authentic winter Kashmiri chai.',
    descriptionUr: 'سبز الائچی کے ساتھ کشمیری چائے کا خاص مکس۔',
  },
  {
    sku: 'MQ-PM-504',
    articleNumber: 'PM-HM-310',
    name: 'Executive Home Laundry & Dish Care Bundle',
    nameUr: 'ہوم لانڈری اور ڈش کیئر بنڈل',
    category: 'Household Care',
    subcategory: 'Cleaning',
    brand: 'Prime Mart',
    storeType: 'prime_mart',
    purchasePrice: 1150,
    sellingPrice: 1590,
    discountPrice: 1390,
    sizes: ['Family Pack'],
    colors: ['Fresh Oud'],
    stockQty: 8,
    lowStockThreshold: 10,
    isFeatured: false,
    isBestseller: true,
    isNewArrival: true,
    isAvailable: true,
    images: [],
    description: '3kg fabric detergent, lemon dish concentrate, and oud surface disinfectant pack.',
    descriptionUr: 'گھریلو صفائی اور لانڈری کا مکمل فیملی پیک۔',
  },
];

function migrateCatalogV2(): void {
  const alreadyMigrated = getSetting<boolean>('catalog_v2_migrated', false);
  if (alreadyMigrated) return;

  db.exec('BEGIN');
  try {
    const deleteStmt = db.prepare('DELETE FROM products WHERE sku = ?');
    for (const oldSku of OLD_FASHION_SKUS) {
      deleteStmt.run(oldSku);
    }
    db.prepare("DELETE FROM notifications WHERE type = 'low_stock' AND message LIKE '%MQ-KD-302%'").run();

    const checkSkuStmt = db.prepare('SELECT id FROM products WHERE sku = ?');
    const insertProduct = db.prepare(`
      INSERT INTO products (
        sku, article_number, name, name_ur, category, subcategory, brand, store_type,
        purchase_price, selling_price, discount_price, sizes_json, colors_json,
        stock_qty, low_stock_threshold, is_featured, is_bestseller, is_new_arrival,
        is_available, images_json, description, description_ur
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const prod of CATALOG_V2_PRODUCTS) {
      const exists = checkSkuStmt.get(prod.sku);
      if (!exists) {
        insertSeedProductRow(insertProduct, prod);
      }
    }

    const cmsExisting = getSetting<CmsContent | null>('cms_content', null);
    if (cmsExisting) {
      const updatedSliders = Array.isArray(cmsExisting.sliders)
        ? cmsExisting.sliders.map((s) => {
            if (s.route === 'joyland' || s.id === 's2' || s.image?.includes('joyland_prime_showcase')) {
              return { ...s, image: '/assets/aistudio/U_1b6032ff.png' };
            }
            if (s.id === 's1' || s.image?.includes('product_womens_couture')) {
              return { ...s, image: '/assets/aistudio/A_0bca34d9.png' };
            }
            return s;
          })
        : DEFAULT_CMS.sliders;

      const updatedGallery = Array.isArray(cmsExisting.gallery)
        ? cmsExisting.gallery.map((g) => {
            if (g.id === 'g3' || g.image?.includes('joyland_prime_showcase')) {
              return { ...g, image: '/assets/aistudio/U_1b6032ff.png' };
            }
            if (g.id === 'g2' || g.image?.includes('product_mens_sherwani')) {
              return { ...g, image: '/assets/aistudio/A_0bca34d9.png' };
            }
            return g;
          })
        : DEFAULT_CMS.gallery;

      setSetting('cms_content', {
        ...cmsExisting,
        joylandBannerImage: '/assets/aistudio/U_1b6032ff.png',
        sliders: updatedSliders,
        gallery: updatedGallery,
      });
    }

    db.prepare(
      `UPDATE mall_shops
       SET image = '/assets/aistudio/U_1b6032ff.png'
       WHERE name LIKE '%Joyland%' OR image LIKE '%joyland_prime_showcase%'`,
    ).run();

    db.prepare(
      `UPDATE mall_shops
       SET image = '/assets/aistudio/A_0bca34d9.png'
       WHERE name LIKE '%Bridal & Couture%' OR image LIKE '%product_womens_couture%'`,
    ).run();

    setSetting('catalog_v2_migrated', true);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function seedDatabase(): void {
  const cmsExisting = getSetting<CmsContent | null>('cms_content', null);
  if (!cmsExisting) {
    setSetting('cms_content', DEFAULT_CMS);
  }

  const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        sku, article_number, name, name_ur, category, subcategory, brand, store_type,
        purchase_price, selling_price, discount_price, sizes_json, colors_json,
        stock_qty, low_stock_threshold, is_featured, is_bestseller, is_new_arrival,
        is_available, images_json, description, description_ur
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of [...CATALOG_V2_PRODUCTS, ...PRIME_MART_SEED]) {
      insertSeedProductRow(insertProduct, p);
    }
    setSetting('catalog_v2_migrated', true);
  }

  migrateCatalogV2();

  const couponCount = (db.prepare('SELECT COUNT(*) as c FROM coupons').get() as { c: number }).c;
  if (couponCount === 0) {
    db.prepare(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_uses, used_count, expires_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run('RIWAJ10', 'percentage', 10, 5000, 500, 4, '2028-12-31T23:59:59Z', 1);
    db.prepare(
      `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_uses, used_count, expires_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run('PRIME300', 'fixed', 300, 4000, 300, 2, '2028-12-31T23:59:59Z', 1);
  }

  const ridesCount = (db.prepare('SELECT COUNT(*) as c FROM joyland_rides').get() as { c: number }).c;
  if (ridesCount === 0) {
    const insertRide = db.prepare(
      `INSERT INTO joyland_rides (name, name_ur, description, age_group, duration_minutes, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    insertRide.run(
      'Grand Imperial Carousel',
      'گرینڈ امپیریل کیروسل',
      'Two-tier illuminated golden carousel with handcrafted horses in the central park atrium.',
      'All Ages',
      8,
      1,
    );
    insertRide.run(
      'Qadirabad VR Coaster Arena',
      'قادر آباد وی آر کوسٹر ایرینا',
      '360-degree motion simulator pods with 4K desert and mountain roller coaster experiences.',
      '8+ Years',
      10,
      1,
    );
    insertRide.run(
      'Neon Drift Bumper Cars',
      'نیون ڈرفٹ بمپر کارز',
      'High-torque cushioned electric bumper track for families and youth.',
      '6+ Years',
      12,
      1,
    );
    insertRide.run(
      'Royal Soft-Play Kingdom',
      'رائل سافٹ پلے کنگڈم',
      'Supervised padded obstacle castle, slides, and ball pit for toddlers.',
      '2–7 Years',
      30,
      1,
    );
  }

  const shopsCount = (db.prepare('SELECT COUNT(*) as c FROM mall_shops').get() as { c: number }).c;
  if (shopsCount === 0) {
    const insertShop = db.prepare(
      `INSERT INTO mall_shops (name, category, floor, unit_number, description, phone, image, is_open)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    insertShop.run(
      'Prime Mart Hypermarket',
      'Grocery & Daily Essentials',
      'Ground Floor',
      'G-01 to G-06',
      'Full-aisle supermarket for fresh produce, grains, dairy, imported snacks, and household care.',
      '0310-6123531',
      '/src/assets/images/hero_mall_atrium_1795959113376.jpg',
      1,
    );
    insertShop.run(
      'Riwaj Bridal & Couture Atelier',
      "Women's Couture",
      '1st Floor',
      'F-101',
      'Flagship Sapphire Day To Day, Bareezé By Amal, Sohpe Collection sarees, and bridal formals.',
      '0310-6123531',
      '/assets/aistudio/A_0bca34d9.png',
      1,
    );
    insertShop.run(
      'Riwaj Men’s & Sherwani Lounge',
      "Men's Wear",
      '1st Floor',
      'F-108',
      'Bespoke sherwanis, prince coats, waistcoats, and stitched unstitched suiting.',
      '0310-6123531',
      '/src/assets/images/product_mens_sherwani_1795959112769.jpg',
      1,
    );
    insertShop.run(
      'Riwaj Junior & Accessories Vault',
      'Kids & Fine Accessories',
      '2nd Floor',
      'S-204',
      'Festive kidswear, Swiss-inspired timepieces, Oud Noir fragrances, and footwear.',
      '0310-6123531',
      '/src/assets/images/product_luxury_accessories_1795959114161.jpg',
      1,
    );
    insertShop.run(
      'Joyland Indoor Amusement Park',
      'Entertainment & Rides',
      '3rd Floor',
      'T-301',
      'Family indoor carnival featuring video games, mini train ride, kids rides, and relax zone.',
      '0310-6123531',
      '/assets/aistudio/U_1b6032ff.png',
      1,
    );
  }

  // Seed a sample customer and historical completed order for realistic reporting/tracking
  const userCount = (db.prepare('SELECT COUNT(*) as c FROM users WHERE account_type = ?').get('customer') as { c: number }).c;
  if (userCount === 0) {
    const custRes = db.prepare(
      `INSERT INTO users (name, email, phone, password_hash, account_type, status, city, address)
       VALUES (?, ?, ?, ?, 'customer', 'active', ?, ?)`,
    ).run(
      'Usman Ali Cheema',
      'usman.cheema@example.com',
      '0300-4455667',
      hashPassword('Customer@2026'),
      'Qadirabad',
      'House 14, College Road, Qadirabad',
    );
    const customerId = Number(custRes.lastInsertRowid);

    db.prepare(
      `INSERT INTO customer_addresses (user_id, label, recipient_name, phone, city, address_line, postal_code, is_default)
       VALUES (?, 'Home', 'Usman Ali Cheema', '0300-4455667', 'Qadirabad', 'House 14, College Road, Qadirabad', '50490', 1)`,
    ).run(customerId);

    const sampleProduct = db.prepare('SELECT id, sku, name, selling_price FROM products WHERE sku = ?').get('003DDY25V8-21') as
      | { id: number; sku: string; name: string; selling_price: number }
      | undefined;

    const orderRes = db.prepare(
      `INSERT INTO orders (
        order_number, customer_id, customer_name, customer_email, customer_phone,
        shipping_address, city, postal_code, payment_method, payment_status,
        order_status, subtotal, delivery_charge, discount_amount, coupon_code,
        total_amount, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 days'))`,
    ).run(
      'MQ-20261127-1042',
      customerId,
      'Usman Ali Cheema',
      'usman.cheema@example.com',
      '0300-4455667',
      'House 14, College Road, Qadirabad',
      'Qadirabad',
      '50490',
      'Cash on Delivery',
      'Paid',
      'Delivered',
      2850,
      250,
      0,
      null,
      3100,
      'Deliver after 4 PM',
    );

    db.prepare(
      `INSERT INTO order_items (order_id, product_id, sku, product_name, size, color, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, 'Unstitched 3-Pc', 'Cream & Teal', 1, 2850, 2850)`,
    ).run(
      Number(orderRes.lastInsertRowid),
      sampleProduct?.id ?? 1,
      sampleProduct?.sku ?? '003DDY25V8-21',
      sampleProduct?.name ?? 'Sapphire Day To Day – Cream & Teal Floral 3 Piece Khaddar Suit',
    );

    db.prepare(
      `INSERT INTO joyland_bookings (
        booking_ref, customer_id, visitor_name, visitor_phone, visitor_email,
        visit_date, ticket_count, price_per_ticket, total_amount, payment_method, booking_status
      ) VALUES (?, ?, ?, ?, ?, date('now', '+2 days'), 4, 500, 2000, 'JazzCash', 'Confirmed')`,
    ).run('JL-8841A2', customerId, 'Usman Ali Cheema', '0300-4455667', 'usman.cheema@example.com');
  }
}
