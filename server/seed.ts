import { db, getSetting, setSetting } from './db';
import { hashPassword } from './crypto';
import type { CmsContent } from '../src/types';

export const DEFAULT_CMS: CmsContent = {
  heroTitle: 'Mall of Qadirabad by Riwaj',
  heroTitleUr: 'مال آف قادر آباد بائے رواج',
  heroSubtitle: 'Fashion Beyond Trends — Couture, Prime Mart Essentials & Joyland Family Park at Main Lari Adda, Qadirabad.',
  heroSubtitleUr: 'فیشن بیونڈ ٹرینڈز — مین لاری اڈہ قادر آباد میں لگژری ملبوسات، پرائم مارٹ اور جوائے لینڈ فیملی پارک۔',
  heroBannerImage: '/src/assets/images/hero_mall_atrium_1795959113376.jpg',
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
      title: 'Riwaj Royal Winter & Bridal Edit',
      subtitle: 'Handcrafted velvet sherwanis, zardozi formals, and festive classics.',
      ctaLabel: 'Explore Collections',
      route: 'womens',
      image: '/src/assets/images/product_womens_couture_1795959113631.jpg',
    },
    {
      id: 's2',
      title: 'Joyland Indoor Family Park',
      subtitle: 'Golden carousel, bumper cars, VR arena, and kids playland starting Rs. 500.',
      ctaLabel: 'Book Tickets',
      route: 'joyland',
      image: '/src/assets/images/joyland_prime_showcase_1795959115460.jpg',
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
      title: 'Riwaj Men’s Atelier',
      caption: 'Bespoke Waistcoats & Formal Kurtas',
      image: '/src/assets/images/product_mens_sherwani_1795959112769.jpg',
    },
    {
      id: 'g3',
      title: 'Joyland Golden Carousel',
      caption: 'Third Floor Family Entertainment Wing',
      image: '/src/assets/images/joyland_prime_showcase_1795959115460.jpg',
    },
  ],
};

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

    const seedProducts = [
      [
        'MQ-MN-101',
        'RWJ-M-901',
        'Riwaj Royal Velvet Waistcoat & Kurta',
        'رواج شاہی ویلوٹ واسکٹ اور کرتا',
        "Men's Wear",
        'Formal & Sherwani',
        'Riwaj Signature',
        'fashion',
        9200,
        15500,
        13500,
        JSON.stringify(['S', 'M', 'L', 'XL']),
        JSON.stringify(['Maroon', 'Obsidian Black']),
        18,
        5,
        1,
        1,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_mens_sherwani_1795959112769.jpg']),
        'Hand-embroidered antique gold collar velvet waistcoat paired with fine Egyptian cotton maroon kurta and tailored trouser.',
        'ہاتھ کی کڑھائی والی ویلوٹ واسکٹ اور عمدہ کاٹن میرون کرتا پاجامہ۔',
      ],
      [
        'MQ-MN-102',
        'RWJ-M-904',
        'Qadirabad Heritage Prince Coat',
        'قادر آباد ہیریٹیج پرنس کوٹ',
        "Men's Wear",
        'Prince Coats',
        'Riwaj Atelier',
        'fashion',
        11000,
        18900,
        null,
        JSON.stringify(['M', 'L', 'XL']),
        JSON.stringify(['Charcoal Black', 'Deep Maroon']),
        9,
        4,
        1,
        0,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_mens_sherwani_1795959112769.jpg']),
        'Structured suiting wool-blend prince coat finished with custom brushed brass buttons.',
        'نفیس براس بٹنوں کے ساتھ شاندار پرنس کوٹ۔',
      ],
      [
        'MQ-WM-201',
        'RWJ-W-412',
        'Zardozi Maroon Velvet Anarkali',
        'زردوزی میرون ویلوٹ انارکلی',
        "Women's Wear",
        'Bridal & Festive',
        'Riwaj Couture',
        'fashion',
        18000,
        28500,
        24900,
        JSON.stringify(['XS', 'S', 'M', 'L']),
        JSON.stringify(['Deep Maroon', 'Antique Gold']),
        12,
        4,
        1,
        1,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_womens_couture_1795959113631.jpg']),
        'Floor-length micro-velvet Anarkali crafted with dabka, tilla, and organza bordered dupatta.',
        'دبکہ اور تلہ کے نفیس کام کے ساتھ میرون ویلوٹ انارکلی اور آرگنزا دوپٹہ۔',
      ],
      [
        'MQ-WM-202',
        'RWJ-W-418',
        'Chiffon Gold-Tissue Festive 3-Piece',
        'شفون گولڈ ٹشو تھری پیس',
        "Women's Wear",
        'Luxury Pret',
        'Riwaj Pret',
        'fashion',
        7800,
        12800,
        10900,
        JSON.stringify(['S', 'M', 'L', 'XL']),
        JSON.stringify(['Crimson Maroon', 'Ivory Gold']),
        22,
        5,
        1,
        1,
        0,
        1,
        JSON.stringify(['/src/assets/images/product_womens_couture_1795959113631.jpg']),
        'Ready-to-wear embroidered pure crinkle chiffon ensemble with raw silk trousers.',
        'سلک ٹراؤزر کے ساتھ کڑھائی والا خالص شفون تھری پیس سوٹ۔',
      ],
      [
        'MQ-KD-301',
        'RWJ-K-105',
        'Junior Nawab Festive Kurta Set',
        'جونیئر نواب فیسٹیو کرتا سیٹ',
        'Kids Collection',
        'Boys Festive',
        'Riwaj Junior',
        'fashion',
        2600,
        4800,
        4200,
        JSON.stringify(['2-3Y', '4-5Y', '6-7Y', '8-10Y']),
        JSON.stringify(['Ivory & Maroon', 'Cream Gold']),
        15,
        5,
        1,
        1,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_kids_festive_1795959113532.jpg']),
        'Soft breathable jamawar-trim ivory kurta paired with maroon cotton shalwar for Eid and weddings.',
        'عید اور تقریبات کے لیے نرم کاٹن کا آئیوری اور میرون کرتا شلوار۔',
      ],
      [
        'MQ-KD-302',
        'RWJ-K-109',
        'Little Princess Velvet Gharara',
        'لٹل پرنسس ویلوٹ غرارہ',
        'Kids Collection',
        'Girls Festive',
        'Riwaj Junior',
        'fashion',
        3400,
        5900,
        null,
        JSON.stringify(['2-3Y', '4-5Y', '6-7Y']),
        JSON.stringify(['Maroon Gold', 'Rose Ivory']),
        4,
        5,
        0,
        0,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_kids_festive_1795959113532.jpg']),
        'Festive children’s velvet kurti and flared gharara with delicate gota edging.',
        'گوٹہ کنارے کے ساتھ بچوں کا خوبصورت ویلوٹ غرارہ سیٹ۔',
      ],
      [
        'MQ-AC-401',
        'RWJ-A-701',
        'Imperial Chronograph & Oud Noir Gift Set',
        'امپیریل گھڑی اور عود پرفیوم گفٹ سیٹ',
        'Accessories',
        'Watches & Fragrances',
        'Riwaj Luxe',
        'fashion',
        6200,
        11500,
        9800,
        JSON.stringify(['Standard']),
        JSON.stringify(['Black & Gold', 'Amber Brass']),
        16,
        4,
        1,
        1,
        1,
        1,
        JSON.stringify(['/src/assets/images/product_luxury_accessories_1795959114161.jpg']),
        'Sapphire-crystal gold-cased chronograph watch bundled with 100ml Oud Noir Eau de Parfum and engraved crest cufflinks.',
        'گولڈ کرونوگراف گھڑی، عود پرفیوم اور شاہی کف لنکس کا لگژری گفٹ باکس۔',
      ],
      [
        'MQ-AC-402',
        'RWJ-A-714',
        'Royal Crest Brass Cufflinks',
        'رائل کریسٹ براس کف لنکس',
        'Accessories',
        'Men’s Jewellery',
        'Riwaj Luxe',
        'fashion',
        1200,
        2450,
        null,
        JSON.stringify(['Standard']),
        JSON.stringify(['Brushed Gold']),
        30,
        6,
        0,
        1,
        0,
        1,
        JSON.stringify(['/src/assets/images/product_luxury_accessories_1795959114161.jpg']),
        'Precision-milled brass cufflinks presented in a velvet maroon keepsake box.',
        'مخملی ڈبے میں نفیس براس کف لنکس۔',
      ],
      [
        'MQ-PM-501',
        'PM-GR-101',
        'Prime Harvest Aged Basmati Rice (5 kg)',
        'پرائم ہارویسٹ باسمتی چاول 5 کلو',
        'Grains & Staples',
        'Rice & Flour',
        'Prime Mart',
        'prime_mart',
        1850,
        2290,
        2150,
        JSON.stringify(['5 kg']),
        JSON.stringify(['Natural']),
        64,
        15,
        1,
        1,
        0,
        1,
        JSON.stringify([]),
        'Extra-long grain aged Punjab super kernel basmati rice, double-sorted for Prime Mart.',
        'اعلیٰ معیار کے پرانے سپر کرنل باسمتی چاول۔',
      ],
      [
        'MQ-PM-502',
        'PM-OL-108',
        'Pure Cold-Pressed Canola Cooking Oil (5 L)',
        'خالص کنولا کوکنگ آئل 5 لیٹر',
        'Cooking Oils & Ghee',
        'Cooking Oil',
        'Prime Mart',
        'prime_mart',
        2200,
        2650,
        null,
        JSON.stringify(['5 Litre']),
        JSON.stringify(['Golden']),
        48,
        12,
        0,
        1,
        0,
        1,
        JSON.stringify([]),
        'Vitamin-enriched cholesterol-free cooking oil bottle sealed for freshness.',
        'وٹامن سے بھرپور خالص کوکنگ آئل۔',
      ],
      [
        'MQ-PM-503',
        'PM-BV-204',
        'Kashmiri Pink Chai & Cardamom Blend (450 g)',
        'کشمیری چائے اور الائچی بلینڈ',
        'Beverages & Tea',
        'Tea & Coffee',
        'Prime Mart',
        'prime_mart',
        620,
        890,
        790,
        JSON.stringify(['450 g']),
        JSON.stringify(['Pink Leaf']),
        35,
        10,
        0,
        0,
        1,
        1,
        JSON.stringify([]),
        'Artisanal green tea leaves blended with green cardamom pods for authentic winter Kashmiri chai.',
        'سبز الائچی کے ساتھ کشمیری چائے کا خاص مکس۔',
      ],
      [
        'MQ-PM-504',
        'PM-HM-310',
        'Executive Home Laundry & Dish Care Bundle',
        'ہوم لانڈری اور ڈش کیئر بنڈل',
        'Household Care',
        'Cleaning',
        'Prime Mart',
        'prime_mart',
        1150,
        1590,
        1390,
        JSON.stringify(['Family Pack']),
        JSON.stringify(['Fresh Oud']),
        8,
        10,
        0,
        1,
        1,
        1,
        JSON.stringify([]),
        '3kg fabric detergent, lemon dish concentrate, and oud surface disinfectant pack.',
        'گھریلو صفائی اور لانڈری کا مکمل فیملی پیک۔',
      ],
    ];

    for (const p of seedProducts) {
      insertProduct.run(...p);
    }
  }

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
      'Flagship bridal lehengas, zardozi formals, and custom tailoring suite.',
      '0310-6123531',
      '/src/assets/images/product_womens_couture_1795959113631.jpg',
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
      'Family indoor carnival featuring carousel, VR arena, bumper cars, and arcade tokens.',
      '0310-6123531',
      '/src/assets/images/joyland_prime_showcase_1795959115460.jpg',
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
      13500,
      0,
      0,
      null,
      13500,
      'Deliver after 4 PM',
    );

    db.prepare(
      `INSERT INTO order_items (order_id, product_id, sku, product_name, size, color, quantity, unit_price, line_total)
       VALUES (?, 1, 'MQ-MN-101', 'Riwaj Royal Velvet Waistcoat & Kurta', 'L', 'Maroon', 1, 13500, 13500)`,
    ).run(Number(orderRes.lastInsertRowid));

    db.prepare(
      `INSERT INTO joyland_bookings (
        booking_ref, customer_id, visitor_name, visitor_phone, visitor_email,
        visit_date, ticket_count, price_per_ticket, total_amount, payment_method, booking_status
      ) VALUES (?, ?, ?, ?, ?, date('now', '+2 days'), 4, 500, 2000, 'JazzCash', 'Confirmed')`,
    ).run('JL-8841A2', customerId, 'Usman Ali Cheema', '0300-4455667', 'usman.cheema@example.com');

    db.prepare(
      `INSERT INTO notifications (target_scope, type, title, message)
       VALUES ('admin', 'low_stock', 'Low Stock Alert: Little Princess Velvet Gharara', 'SKU MQ-KD-302 has 4 units remaining (threshold: 5).')`,
    ).run();
  }
}
