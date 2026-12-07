import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DB_PATH, UPLOAD_DIR, db, createNotification, getSetting, logActivity, setSetting } from './server/db';
import { DEFAULT_CMS, seedDatabase } from './server/seed';
import {
  generateBookingRef,
  generateOrderNumber,
  hashPassword,
  signAuthToken,
  verifyAuthToken,
  verifyPassword,
} from './server/crypto';
import {
  calculateCartTotals,
  DEFAULT_ROLE_PERMISSIONS,
  filterAndSortProducts,
  formatPKR,
  getEffectivePrice,
  hasPermission,
  isSafeUrl,
} from './src/utils/commerce';
import {
  build404Html,
  buildLinkHeader,
  buildLlmsTxt,
  buildMarkdownForRoute,
  buildMcpServerCard,
  buildRobotsTxt,
  buildSitemapXml,
  getRouteMeta,
  injectAgentReadyHtml,
  resolveBaseOrigin,
  type AgentSiteContext,
} from './server/agentReady';
import { resolveDistDirectory, resolveListenTarget, resolveServerMode } from './server/runtime';
import type { CmsContent, Coupon, JoylandRide, MallShop, OrderStatus, PaymentMethod, PaymentStatus, PermissionKey, Product, StaffRole } from './src/types';

process.on('uncaughtException', (err) => {
  console.error('[server] Uncaught exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled rejection:', reason);
});

function initializeDatabaseSafely(): void {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      seedDatabase();
      return;
    } catch (err) {
      if (attempt === maxAttempts) {
        console.error('[server] Database seed warning after retries:', err);
        return;
      }
    }
  }
}

initializeDatabaseSafely();

const app = express();
app.set('trust proxy', 1);
const jsonParserDefault = express.json({ limit: '2mb' });
const jsonParserUpload = express.json({ limit: '12mb' });
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/api/admin/upload-image') {
    next();
    return;
  }
  jsonParserDefault(req, res, next);
});

app.use(
  '/uploads',
  (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  },
  express.static(UPLOAD_DIR, { maxAge: '7d', index: false }),
);

// Secure CORS: allow same-origin / configured APP_URL without wildcard on credentials
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const allowedOrigin = process.env.APP_URL;
  if (origin && ((host && origin.includes(String(host))) || (allowedOrigin && origin === allowedOrigin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

interface AuthedUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  accountType: 'customer' | 'staff';
  role?: StaffRole;
  permissions: PermissionKey[];
  status: 'active' | 'disabled';
  city: string;
  address: string;
}

interface AuthedRequest extends Request {
  user?: AuthedUser;
}

function mapProductRow(row: Record<string, unknown>) {
  return {
    id: Number(row.id),
    sku: String(row.sku),
    articleNumber: String(row.article_number),
    name: String(row.name),
    nameUr: String(row.name_ur ?? ''),
    category: String(row.category),
    subcategory: String(row.subcategory ?? ''),
    brand: String(row.brand ?? ''),
    storeType: row.store_type as 'fashion' | 'prime_mart',
    purchasePrice: Number(row.purchase_price),
    sellingPrice: Number(row.selling_price),
    discountPrice: row.discount_price !== null && row.discount_price !== undefined ? Number(row.discount_price) : null,
    sizes: safeParseJson<string[]>(row.sizes_json, ['Standard']),
    colors: safeParseJson<string[]>(row.colors_json, ['Default']),
    stockQty: Number(row.stock_qty),
    lowStockThreshold: Number(row.low_stock_threshold),
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isNewArrival: Boolean(row.is_new_arrival),
    isAvailable: Boolean(row.is_available),
    images: safeParseJson<string[]>(row.images_json, []),
    description: String(row.description ?? ''),
    descriptionUr: String(row.description_ur ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadUserById(userId: number): AuthedUser | null {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown> | undefined;
  if (!row || row.status !== 'active') return null;
  const role = (row.role as StaffRole | null) ?? undefined;
  const permissions = safeParseJson<PermissionKey[]>(row.permissions_json, []);
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    accountType: row.account_type as 'customer' | 'staff',
    role,
    permissions,
    status: row.status as 'active' | 'disabled',
    city: String(row.city ?? ''),
    address: String(row.address ?? ''),
  };
}

function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyAuthToken(token);
    if (payload) {
      const user = loadUserById(payload.userId);
      if (user) req.user = user;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    next();
  });
}

function requireStaffPermission(permission: PermissionKey) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    requireAuth(req, res, () => {
      if (!req.user || req.user.accountType !== 'staff') {
        res.status(403).json({ error: 'Staff authorization required.' });
        return;
      }
      if (!hasPermission(req.user.role, req.user.permissions, permission)) {
        res.status(403).json({ error: `Missing permission: ${permission}` });
        return;
      }
      next();
    });
  };
}

function hydrateOrders(orderRows: Array<Record<string, unknown>>) {
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  return orderRows.map((o) => {
    const items = (getItems.all(Number(o.id)) as Array<Record<string, unknown>>).map((it) => ({
      id: Number(it.id),
      productId: Number(it.product_id),
      sku: String(it.sku),
      productName: String(it.product_name),
      size: String(it.size),
      color: String(it.color),
      quantity: Number(it.quantity),
      unitPrice: Number(it.unit_price),
      lineTotal: Number(it.line_total),
    }));
    return {
      id: Number(o.id),
      orderNumber: String(o.order_number),
      customerId: o.customer_id !== null ? Number(o.customer_id) : null,
      customerName: String(o.customer_name),
      customerEmail: String(o.customer_email ?? ''),
      customerPhone: String(o.customer_phone),
      shippingAddress: String(o.shipping_address),
      city: String(o.city),
      postalCode: String(o.postal_code ?? ''),
      paymentMethod: String(o.payment_method) as PaymentMethod,
      paymentStatus: String(o.payment_status) as PaymentStatus,
      orderStatus: String(o.order_status) as OrderStatus,
      subtotal: Number(o.subtotal),
      deliveryCharge: Number(o.delivery_charge),
      discountAmount: Number(o.discount_amount),
      couponCode: o.coupon_code ? String(o.coupon_code) : null,
      totalAmount: Number(o.total_amount),
      notes: String(o.notes ?? ''),
      items,
      createdAt: String(o.created_at),
      updatedAt: String(o.updated_at ?? ''),
    };
  });
}

// ---------------- HEALTH & AUTH ROUTES ----------------

app.get('/api/health', (_req: Request, res: Response) => {
  const adminRow = db
    .prepare("SELECT id FROM users WHERE account_type = 'staff' AND role = 'admin' LIMIT 1")
    .get();
  const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  res.json({
    ok: true,
    runtime: 'express-node',
    dbReady: true,
    dbFile: path.basename(DB_PATH),
    productCount,
    hasClaimedAdmin: Boolean(adminRow),
  });
});

app.get('/api/auth/bootstrap-status', (_req: Request, res: Response) => {
  const adminRow = db
    .prepare("SELECT id FROM users WHERE account_type = 'staff' AND role = 'admin' LIMIT 1")
    .get();
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  res.json({
    hasClaimedAdmin: Boolean(adminRow),
    hasEnvPasscode,
  });
});

app.post('/api/auth/claim-admin', (req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const existingAdmin = db
    .prepare("SELECT id FROM users WHERE account_type = 'staff' AND role = 'admin' LIMIT 1")
    .get();

  if (envPasscode || existingAdmin) {
    res.status(403).json({ error: 'Admin setup is already claimed or configured via environment secrets.' });
    return;
  }

  const { name, email, phone, password } = req.body ?? {};
  const cleanName = String(name ?? '').trim();
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const cleanPhone = String(phone ?? '0310-6123531').trim();
  const cleanPass = String(password ?? '');

  if (!cleanName || !cleanEmail.includes('@') || cleanPass.length < 8) {
    res.status(400).json({ error: 'Valid name, email, and password (min 8 chars) are required.' });
    return;
  }

  const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existingEmail) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const permissions = DEFAULT_ROLE_PERMISSIONS.admin;
  const info = db
    .prepare(
      `INSERT INTO users (name, email, phone, password_hash, account_type, role, permissions_json, status, city, address)
       VALUES (?, ?, ?, ?, 'staff', 'admin', ?, 'active', 'Qadirabad', 'Main Lari Adda, Qadirabad')`,
    )
    .run(cleanName, cleanEmail, cleanPhone, hashPassword(cleanPass), JSON.stringify(permissions));

  const user = loadUserById(Number(info.lastInsertRowid))!;
  const token = signAuthToken({ userId: user.id, accountType: 'staff', role: 'admin' });
  logActivity(user.name, 'admin', 'Admin Account Claimed', `Primary admin initialized (${user.email})`);
  res.status(201).json({ token, user });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { name, email, phone, password, city, address } = req.body ?? {};
  const cleanName = String(name ?? '').trim();
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const cleanPhone = String(phone ?? '').trim();
  const cleanPassword = String(password ?? '');

  if (!cleanName || !cleanEmail.includes('@') || !cleanPhone || cleanPassword.length < 6) {
    res.status(400).json({ error: 'Please provide name, valid email, phone, and password (6+ characters).' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    res.status(409).json({ error: 'Email is already registered.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO users (name, email, phone, password_hash, account_type, status, city, address)
       VALUES (?, ?, ?, ?, 'customer', 'active', ?, ?)`,
    )
    .run(cleanName, cleanEmail, cleanPhone, hashPassword(cleanPassword), String(city ?? ''), String(address ?? ''));

  const userId = Number(result.lastInsertRowid);
  if (address) {
    db.prepare(
      `INSERT INTO customer_addresses (user_id, label, recipient_name, phone, city, address_line, is_default)
       VALUES (?, 'Primary', ?, ?, ?, ?, 1)`,
    ).run(userId, cleanName, cleanPhone, String(city ?? 'Qadirabad'), String(address));
  }

  createNotification(
    'admin',
    'new_customer',
    'New Customer Registered',
    `${cleanName} (${cleanPhone}) joined Mall of Qadirabad.`,
  );
  createNotification(
    'customer',
    'new_customer',
    'Welcome to Mall of Qadirabad by Riwaj',
    'Your account is active. Enjoy Fashion Beyond Trends and Prime Mart essentials.',
    userId,
  );
  logActivity(cleanName, 'customer', 'Customer Registration', cleanEmail);

  const user = loadUserById(userId)!;
  const token = signAuthToken({ userId: user.id, accountType: 'customer' });
  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password, portal } = req.body ?? {};
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const cleanPass = String(password ?? '');

  if (!cleanEmail || !cleanPass) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  // Optional ADMIN_PASSCODE environment override for staff portal
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (portal === 'staff' && envPasscode && cleanPass === envPasscode) {
    let adminRow = db
      .prepare("SELECT * FROM users WHERE email = ? AND account_type = 'staff'")
      .get(cleanEmail) as Record<string, unknown> | undefined;
    if (!adminRow) {
      const info = db
        .prepare(
          `INSERT INTO users (name, email, phone, password_hash, account_type, role, permissions_json, status, city, address)
           VALUES (?, ?, '0310-6123531', ?, 'staff', 'admin', ?, 'active', 'Qadirabad', 'Main Lari Adda, Qadirabad')`,
        )
        .run(
          'Ch. Moazzam Shahzad',
          cleanEmail,
          hashPassword(envPasscode),
          JSON.stringify(DEFAULT_ROLE_PERMISSIONS.admin),
        );
      adminRow = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid)) as Record<string, unknown>;
    }
    const user = loadUserById(Number(adminRow.id));
    if (!user) {
      res.status(403).json({ error: 'Account is disabled.' });
      return;
    }
    const token = signAuthToken({ userId: user.id, accountType: 'staff', role: user.role });
    logActivity(user.name, user.role ?? 'admin', 'Staff Sign In', 'Signed in via environment passcode');
    res.json({ token, user });
    return;
  }

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as Record<string, unknown> | undefined;
  if (!row || !verifyPassword(cleanPass, String(row.password_hash))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (row.status !== 'active') {
    res.status(403).json({ error: 'Your account has been disabled. Contact management.' });
    return;
  }
  if (portal === 'staff' && row.account_type !== 'staff') {
    res.status(403).json({ error: 'This portal is restricted to authorized staff accounts.' });
    return;
  }

  const user = loadUserById(Number(row.id))!;
  const token = signAuthToken({ userId: user.id, accountType: user.accountType, role: user.role });
  if (user.accountType === 'staff') {
    logActivity(user.name, user.role ?? 'staff', 'Staff Sign In', user.email);
  }
  res.json({ token, user });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const addresses = db
    .prepare('SELECT * FROM customer_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(user.id) as Array<Record<string, unknown>>;
  const favRows = db
    .prepare('SELECT product_id FROM customer_favorites WHERE user_id = ?')
    .all(user.id) as Array<{ product_id: number }>;

  res.json({
    user,
    addresses: addresses.map((a) => ({
      id: Number(a.id),
      label: String(a.label),
      recipientName: String(a.recipient_name),
      phone: String(a.phone),
      city: String(a.city),
      addressLine: String(a.address_line),
      postalCode: String(a.postal_code ?? ''),
      isDefault: Boolean(a.is_default),
    })),
    favoriteIds: favRows.map((f) => Number(f.product_id)),
  });
});

// ---------------- CUSTOMER ACCOUNT ROUTES ----------------

app.put('/api/account/profile', requireAuth, (req: AuthedRequest, res: Response) => {
  const { name, phone, city, address } = req.body ?? {};
  const cleanName = String(name ?? '').trim();
  const cleanPhone = String(phone ?? '').trim();
  if (!cleanName || !cleanPhone) {
    res.status(400).json({ error: 'Name and phone are required.' });
    return;
  }
  db.prepare('UPDATE users SET name = ?, phone = ?, city = ?, address = ? WHERE id = ?').run(
    cleanName,
    cleanPhone,
    String(city ?? ''),
    String(address ?? ''),
    req.user!.id,
  );
  res.json({ user: loadUserById(req.user!.id) });
});

app.post('/api/account/addresses', requireAuth, (req: AuthedRequest, res: Response) => {
  const { label, recipientName, phone, city, addressLine, postalCode, isDefault } = req.body ?? {};
  if (!recipientName || !phone || !city || !addressLine) {
    res.status(400).json({ error: 'Recipient name, phone, city, and address are required.' });
    return;
  }
  if (isDefault) {
    db.prepare('UPDATE customer_addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  }
  const info = db
    .prepare(
      `INSERT INTO customer_addresses (user_id, label, recipient_name, phone, city, address_line, postal_code, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      req.user!.id,
      String(label || 'Home'),
      String(recipientName),
      String(phone),
      String(city),
      String(addressLine),
      String(postalCode ?? ''),
      isDefault ? 1 : 0,
    );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.delete('/api/account/addresses/:id', requireAuth, (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM customer_addresses WHERE id = ? AND user_id = ?').run(
    Number(req.params.id),
    req.user!.id,
  );
  res.json({ ok: true });
});

app.post('/api/account/favorites/toggle', requireAuth, (req: AuthedRequest, res: Response) => {
  const productId = Number(req.body?.productId);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'Valid productId required.' });
    return;
  }
  const existing = db
    .prepare('SELECT 1 FROM customer_favorites WHERE user_id = ? AND product_id = ?')
    .get(req.user!.id, productId);
  if (existing) {
    db.prepare('DELETE FROM customer_favorites WHERE user_id = ? AND product_id = ?').run(
      req.user!.id,
      productId,
    );
  } else {
    db.prepare('INSERT INTO customer_favorites (user_id, product_id) VALUES (?, ?)').run(
      req.user!.id,
      productId,
    );
  }
  const favRows = db
    .prepare('SELECT product_id FROM customer_favorites WHERE user_id = ?')
    .all(req.user!.id) as Array<{ product_id: number }>;
  res.json({ favoriteIds: favRows.map((f) => Number(f.product_id)) });
});

app.get('/api/account/orders', requireAuth, (req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY id DESC')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json({ orders: hydrateOrders(rows) });
});

app.get('/api/account/joyland-bookings', requireAuth, (req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM joyland_bookings WHERE customer_id = ? ORDER BY id DESC')
    .all(req.user!.id) as Array<Record<string, unknown>>;
  res.json({
    bookings: rows.map((b) => ({
      id: Number(b.id),
      bookingRef: String(b.booking_ref),
      customerId: b.customer_id ? Number(b.customer_id) : null,
      visitorName: String(b.visitor_name),
      visitorPhone: String(b.visitor_phone),
      visitorEmail: String(b.visitor_email ?? ''),
      visitDate: String(b.visit_date),
      ticketCount: Number(b.ticket_count),
      pricePerTicket: Number(b.price_per_ticket),
      totalAmount: Number(b.total_amount),
      paymentMethod: String(b.payment_method),
      bookingStatus: String(b.booking_status),
      createdAt: String(b.created_at),
    })),
  });
});

// ---------------- PUBLIC CATALOG, CMS, DIRECTORY & JOYLAND ----------------

app.get('/api/products', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY is_featured DESC, id DESC').all() as Array<
    Record<string, unknown>
  >;
  res.json({ products: rows.map(mapProductRow) });
});

app.get('/api/products/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ product: mapProductRow(row) });
});

app.get('/api/cms', (_req: Request, res: Response) => {
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  res.json({ cms });
});

app.get('/api/directory', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM mall_shops ORDER BY floor ASC, id ASC').all() as Array<
    Record<string, unknown>
  >;
  res.json({
    shops: rows.map((s) => ({
      id: Number(s.id),
      name: String(s.name),
      category: String(s.category),
      floor: String(s.floor),
      unitNumber: String(s.unit_number),
      description: String(s.description),
      phone: String(s.phone),
      image: String(s.image),
      isOpen: Boolean(s.is_open),
    })),
  });
});

app.get('/api/joyland', (_req: Request, res: Response) => {
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  const rides = db.prepare('SELECT * FROM joyland_rides ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  res.json({
    ticketPrice: cms.joylandTicketPrice ?? 500,
    rides: rides.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      nameUr: String(r.name_ur ?? ''),
      description: String(r.description),
      ageGroup: String(r.age_group),
      durationMinutes: Number(r.duration_minutes),
      isActive: Boolean(r.is_active),
    })),
  });
});

app.post('/api/joyland/bookings', optionalAuth, (req: AuthedRequest, res: Response) => {
  const { visitorName, visitorPhone, visitorEmail, visitDate, ticketCount, paymentMethod } = req.body ?? {};
  const count = Number(ticketCount);
  if (!visitorName || !visitorPhone || !visitDate || !Number.isInteger(count) || count < 1 || count > 50) {
    res.status(400).json({ error: 'Valid visitor name, phone, date, and ticket count (1–50) are required.' });
    return;
  }
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  const pricePerTicket = Number(cms.joylandTicketPrice ?? 500);
  const totalAmount = pricePerTicket * count;
  const bookingRef = generateBookingRef();
  const method = String(paymentMethod || 'Cash on Delivery');

  const info = db
    .prepare(
      `INSERT INTO joyland_bookings (
        booking_ref, customer_id, visitor_name, visitor_phone, visitor_email,
        visit_date, ticket_count, price_per_ticket, total_amount, payment_method, booking_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
    )
    .run(
      bookingRef,
      req.user?.id ?? null,
      String(visitorName).trim(),
      String(visitorPhone).trim(),
      String(visitorEmail ?? '').trim(),
      String(visitDate),
      count,
      pricePerTicket,
      totalAmount,
      method,
    );

  createNotification(
    'admin',
    'joyland_booking',
    `New Joyland Booking ${bookingRef}`,
    `${String(visitorName).trim()} booked ${count} ticket(s) for ${visitDate} (Rs. ${totalAmount.toLocaleString('en-PK')}).`,
  );
  if (req.user?.id) {
    createNotification(
      'customer',
      'joyland_booking',
      `Joyland Tickets Confirmed (${bookingRef})`,
      `${count} ticket(s) reserved for ${visitDate}. Total: Rs. ${totalAmount.toLocaleString('en-PK')}.`,
      req.user.id,
    );
  }
  logActivity(String(visitorName).trim(), req.user ? 'customer' : 'guest', 'Joyland Ticket Booking', bookingRef);

  const row = db.prepare('SELECT * FROM joyland_bookings WHERE id = ?').get(Number(info.lastInsertRowid)) as Record<
    string,
    unknown
  >;
  res.status(201).json({
    booking: {
      id: Number(row.id),
      bookingRef: String(row.booking_ref),
      visitorName: String(row.visitor_name),
      visitorPhone: String(row.visitor_phone),
      visitorEmail: String(row.visitor_email ?? ''),
      visitDate: String(row.visit_date),
      ticketCount: Number(row.ticket_count),
      pricePerTicket: Number(row.price_per_ticket),
      totalAmount: Number(row.total_amount),
      paymentMethod: String(row.payment_method),
      bookingStatus: String(row.booking_status),
      createdAt: String(row.created_at),
    },
  });
});

app.get('/api/joyland/bookings/lookup', (req: Request, res: Response) => {
  const ref = String(req.query.ref ?? '').trim().toUpperCase();
  const phone = String(req.query.phone ?? '').trim();
  if (!ref || !phone) {
    res.status(400).json({ error: 'Booking reference and phone number are required.' });
    return;
  }
  const row = db
    .prepare('SELECT * FROM joyland_bookings WHERE UPPER(booking_ref) = ? AND visitor_phone = ?')
    .get(ref, phone) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'No booking found with that reference and phone number.' });
    return;
  }
  res.json({
    booking: {
      id: Number(row.id),
      bookingRef: String(row.booking_ref),
      visitorName: String(row.visitor_name),
      visitorPhone: String(row.visitor_phone),
      visitDate: String(row.visit_date),
      ticketCount: Number(row.ticket_count),
      pricePerTicket: Number(row.price_per_ticket),
      totalAmount: Number(row.total_amount),
      paymentMethod: String(row.payment_method),
      bookingStatus: String(row.booking_status),
      createdAt: String(row.created_at),
    },
  });
});

app.post('/api/inquiries', (req: Request, res: Response) => {
  const { name, phone, email, subject, message } = req.body ?? {};
  if (!name || !phone || !subject || !message) {
    res.status(400).json({ error: 'Name, phone, subject, and message are required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO inquiries (name, phone, email, subject, message, status)
       VALUES (?, ?, ?, ?, ?, 'New')`,
    )
    .run(String(name).trim(), String(phone).trim(), String(email ?? '').trim(), String(subject).trim(), String(message).trim());

  createNotification(
    'admin',
    'inquiry',
    `New Customer Inquiry: ${String(subject).trim()}`,
    `From ${String(name).trim()} (${String(phone).trim()}).`,
  );
  res.status(201).json({ id: Number(info.lastInsertRowid), ok: true });
});

// ---------------- COUPONS & ORDERS ----------------

app.post('/api/coupons/validate', (req: Request, res: Response) => {
  const code = String(req.body?.code ?? '').trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal ?? 0);
  if (!code) {
    res.status(400).json({ error: 'Coupon code is required.' });
    return;
  }
  const row = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = ?').get(code) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Invalid coupon code.' });
    return;
  }
  const coupon: Coupon = {
    id: Number(row.id),
    code: String(row.code),
    discountType: row.discount_type as 'percentage' | 'fixed',
    discountValue: Number(row.discount_value),
    minOrderAmount: Number(row.min_order_amount),
    maxUses: Number(row.max_uses),
    usedCount: Number(row.used_count),
    expiresAt: String(row.expires_at),
    isActive: Boolean(row.is_active),
  };

  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  const calc = calculateCartTotals(
    [
      {
        productId: 0,
        sku: 'CHECK',
        name: 'Check',
        nameUr: '',
        brand: '',
        storeType: 'fashion',
        unitPrice: subtotal,
        quantity: 1,
        size: '',
        color: '',
        image: '',
      },
    ],
    coupon,
    cms.freeShippingThreshold,
    cms.standardDeliveryFee,
  );
  if (calc.couponError) {
    res.status(400).json({ error: calc.couponError });
    return;
  }
  res.json({ coupon, discountAmount: calc.discountAmount });
});

app.post('/api/orders', optionalAuth, (req: AuthedRequest, res: Response) => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    city,
    postalCode,
    paymentMethod,
    couponCode,
    notes,
    items,
  } = req.body ?? {};

  if (!customerName || !customerPhone || !shippingAddress || !city || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Customer details, shipping address, and at least one item are required.' });
    return;
  }

  const allowedMethods: PaymentMethod[] = ['Cash on Delivery', 'Bank Transfer', 'Easypaisa', 'JazzCash'];
  const validMethod: PaymentMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : 'Cash on Delivery';

  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);

  try {
    db.exec('BEGIN');

    const resolvedItems: Array<{
      productId: number;
      sku: string;
      name: string;
      size: string;
      color: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      newStock: number;
      lowStockThreshold: number;
    }> = [];

    for (const rawItem of items) {
      const productId = Number(rawItem.productId);
      const quantity = Number(rawItem.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error('Invalid order item quantity.');
      }
      const pRow = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as
        | Record<string, unknown>
        | undefined;
      if (!pRow || !pRow.is_available) {
        throw new Error(`Product ID ${productId} is unavailable.`);
      }
      const currentStock = Number(pRow.stock_qty);
      if (currentStock < quantity) {
        throw new Error(`Insufficient stock for ${String(pRow.name)} (available: ${currentStock}).`);
      }

      const sellPrice = Number(pRow.selling_price);
      const discPrice =
        pRow.discount_price !== null && pRow.discount_price !== undefined ? Number(pRow.discount_price) : null;
      const unitPrice = discPrice !== null && discPrice > 0 && discPrice < sellPrice ? discPrice : sellPrice;
      const newStock = currentStock - quantity;

      db.prepare('UPDATE products SET stock_qty = ? WHERE id = ?').run(newStock, productId);

      resolvedItems.push({
        productId,
        sku: String(pRow.sku),
        name: String(pRow.name),
        size: String(rawItem.size || 'Standard'),
        color: String(rawItem.color || 'Default'),
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
        newStock,
        lowStockThreshold: Number(pRow.low_stock_threshold),
      });
    }

    let coupon: Coupon | null = null;
    if (couponCode && String(couponCode).trim()) {
      const cRow = db
        .prepare('SELECT * FROM coupons WHERE UPPER(code) = ?')
        .get(String(couponCode).trim().toUpperCase()) as Record<string, unknown> | undefined;
      if (cRow) {
        coupon = {
          id: Number(cRow.id),
          code: String(cRow.code),
          discountType: cRow.discount_type as 'percentage' | 'fixed',
          discountValue: Number(cRow.discount_value),
          minOrderAmount: Number(cRow.min_order_amount),
          maxUses: Number(cRow.max_uses),
          usedCount: Number(cRow.used_count),
          expiresAt: String(cRow.expires_at),
          isActive: Boolean(cRow.is_active),
        };
      }
    }

    const totals = calculateCartTotals(
      resolvedItems.map((it) => ({
        productId: it.productId,
        sku: it.sku,
        name: it.name,
        nameUr: '',
        brand: '',
        storeType: 'fashion',
        unitPrice: it.unitPrice,
        quantity: it.quantity,
        size: it.size,
        color: it.color,
        image: '',
      })),
      coupon,
      cms.freeShippingThreshold,
      cms.standardDeliveryFee,
    );

    if (coupon && !totals.couponError && totals.discountAmount > 0) {
      db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(coupon.id);
    }

    const orderNumber = generateOrderNumber();
    const paymentStatus: PaymentStatus = validMethod === 'Cash on Delivery' ? 'Unpaid' : 'Pending Verification';

    const orderRes = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_id, customer_name, customer_email, customer_phone,
          shipping_address, city, postal_code, payment_method, payment_status,
          order_status, subtotal, delivery_charge, discount_amount, coupon_code,
          total_amount, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        orderNumber,
        req.user?.id ?? null,
        String(customerName).trim(),
        String(customerEmail ?? '').trim(),
        String(customerPhone).trim(),
        String(shippingAddress).trim(),
        String(city).trim(),
        String(postalCode ?? '').trim(),
        validMethod,
        paymentStatus,
        totals.subtotal,
        totals.deliveryCharge,
        totals.discountAmount,
        coupon && !totals.couponError ? coupon.code : null,
        totals.totalAmount,
        String(notes ?? '').trim(),
      );

    const orderId = Number(orderRes.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, sku, product_name, size, color, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertStockLog = db.prepare(
      `INSERT INTO stock_logs (product_id, product_name, sku, change_type, quantity_change, balance_after, note, actor_name)
       VALUES (?, ?, ?, 'order', ?, ?, ?, ?)`,
    );

    for (const item of resolvedItems) {
      insertItem.run(
        orderId,
        item.productId,
        item.sku,
        item.name,
        item.size,
        item.color,
        item.quantity,
        item.unitPrice,
        item.lineTotal,
      );
      insertStockLog.run(
        item.productId,
        item.name,
        item.sku,
        -item.quantity,
        item.newStock,
        `Order ${orderNumber}`,
        String(customerName).trim(),
      );
      if (item.newStock <= item.lowStockThreshold) {
        createNotification(
          'admin',
          'low_stock',
          `Low Stock Alert: ${item.name}`,
          `SKU ${item.sku} dropped to ${item.newStock} units after order ${orderNumber}.`,
        );
      }
    }

    createNotification(
      'admin',
      'new_order',
      `New Order ${orderNumber}`,
      `${String(customerName).trim()} placed an order of Rs. ${totals.totalAmount.toLocaleString('en-PK')} (${validMethod}).`,
    );
    if (validMethod !== 'Cash on Delivery') {
      createNotification(
        'admin',
        'new_payment',
        `Payment Verification Pending (${orderNumber})`,
        `${validMethod} payment reported for Rs. ${totals.totalAmount.toLocaleString('en-PK')}.`,
      );
    }
    if (req.user?.id) {
      createNotification(
        'customer',
        'order_status',
        `Order ${orderNumber} Received`,
        `Thank you for shopping at Mall of Qadirabad. Total: Rs. ${totals.totalAmount.toLocaleString('en-PK')}.`,
        req.user.id,
      );
    }
    logActivity(String(customerName).trim(), req.user ? 'customer' : 'guest', 'Order Placed', orderNumber);

    db.exec('COMMIT');

    const createdRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
    res.status(201).json({ order: hydrateOrders([createdRow])[0] });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to place order.' });
  }
});

app.get('/api/orders/track', (req: Request, res: Response) => {
  const orderNumber = String(req.query.orderNumber ?? '').trim().toUpperCase();
  const phone = String(req.query.phone ?? '').trim();
  if (!orderNumber || !phone) {
    res.status(400).json({ error: 'Order number and phone number are required.' });
    return;
  }
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? AND customer_phone = ?')
    .get(orderNumber, phone) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'No matching order found. Please check your order number and phone.' });
    return;
  }
  res.json({ order: hydrateOrders([row])[0] });
});

// ---------------- NOTIFICATIONS ----------------

app.get('/api/notifications', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  const rows =
    user.accountType === 'staff'
      ? (db
          .prepare(
            `SELECT * FROM notifications
             WHERE target_scope IN ('admin', 'staff')
             AND (target_user_id IS NULL OR target_user_id = ?)
             ORDER BY id DESC LIMIT 60`,
          )
          .all(user.id) as Array<Record<string, unknown>>)
      : (db
          .prepare(
            `SELECT * FROM notifications
             WHERE target_scope = 'customer' AND target_user_id = ?
             ORDER BY id DESC LIMIT 40`,
          )
          .all(user.id) as Array<Record<string, unknown>>);

  res.json({
    notifications: rows.map((n) => ({
      id: Number(n.id),
      targetScope: String(n.target_scope),
      targetUserId: n.target_user_id ? Number(n.target_user_id) : null,
      type: String(n.type),
      title: String(n.title),
      message: String(n.message),
      isRead: Boolean(n.is_read),
      createdAt: String(n.created_at),
    })),
  });
});

app.post('/api/notifications/:id/read', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  if (user.accountType === 'staff') {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND target_scope IN ('admin', 'staff')").run(
      Number(req.params.id),
    );
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND target_user_id = ?").run(
      Number(req.params.id),
      user.id,
    );
  }
  res.json({ ok: true });
});

app.post('/api/notifications/read-all', requireAuth, (req: AuthedRequest, res: Response) => {
  const user = req.user!;
  if (user.accountType === 'staff') {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_scope IN ('admin', 'staff')").run();
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_scope = 'customer' AND target_user_id = ?").run(
      user.id,
    );
  }
  res.json({ ok: true });
});

// ---------------- ADMIN DASHBOARD & MODULES ----------------

app.get('/api/admin/dashboard', requireAuth, (req: AuthedRequest, res: Response) => {
  if (req.user!.accountType !== 'staff') {
    res.status(403).json({ error: 'Staff access required.' });
    return;
  }

  const totalsRow = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS total_sales,
         COALESCE(SUM(CASE WHEN date(created_at) = date('now') AND order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS today_sales,
         COALESCE(SUM(CASE WHEN strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now') AND order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) AS monthly_sales,
         COUNT(*) AS total_orders,
         COALESCE(SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending_orders,
         COALESCE(SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END), 0) AS delivered_orders
       FROM orders`,
    )
    .get() as Record<string, unknown>;

  const custRow = db
    .prepare("SELECT COUNT(*) as c FROM users WHERE account_type = 'customer'")
    .get() as { c: number };
  const prodRow = db
    .prepare(
      'SELECT COUNT(*) as total, COALESCE(SUM(CASE WHEN stock_qty <= low_stock_threshold THEN 1 ELSE 0 END), 0) as low FROM products',
    )
    .get() as { total: number; low: number };
  const joyRow = db
    .prepare(
      "SELECT COALESCE(SUM(CASE WHEN booking_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) as rev, COUNT(*) as cnt FROM joyland_bookings",
    )
    .get() as { rev: number; cnt: number };

  const activities = db
    .prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 12')
    .all() as Array<Record<string, unknown>>;

  const seriesRows = db
    .prepare(
      `SELECT date(created_at) as d,
              COALESCE(SUM(CASE WHEN order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0) as rev,
              COUNT(*) as orders
       FROM orders
       WHERE created_at >= datetime('now', '-14 days')
       GROUP BY date(created_at)
       ORDER BY d ASC`,
    )
    .all() as Array<{ d: string; rev: number; orders: number }>;

  const paymentRows = db
    .prepare(
      `SELECT payment_method as method,
              COALESCE(SUM(total_amount), 0) as total,
              COUNT(*) as count
       FROM orders
       WHERE order_status != 'Cancelled'
       GROUP BY payment_method`,
    )
    .all() as Array<{ method: string; total: number; count: number }>;

  res.json({
    summary: {
      totalSales: Number(totalsRow.total_sales) + Number(joyRow.rev),
      todaySales: Number(totalsRow.today_sales),
      monthlySales: Number(totalsRow.monthly_sales) + Number(joyRow.rev),
      totalOrders: Number(totalsRow.total_orders),
      pendingOrders: Number(totalsRow.pending_orders),
      deliveredOrders: Number(totalsRow.delivered_orders),
      totalCustomers: Number(custRow.c),
      totalProducts: Number(prodRow.total),
      lowStockProducts: Number(prodRow.low),
      joylandRevenue: Number(joyRow.rev),
      joylandBookingsCount: Number(joyRow.cnt),
      recentActivities: activities.map((a) => ({
        id: Number(a.id),
        actorName: String(a.actor_name),
        actorRole: String(a.actor_role),
        action: String(a.action),
        details: String(a.details ?? ''),
        createdAt: String(a.created_at),
      })),
      salesSeries: seriesRows.map((s) => ({ date: s.d, revenue: Number(s.rev), orders: Number(s.orders) })),
      paymentBreakdown: paymentRows.map((p) => ({
        method: p.method,
        total: Number(p.total),
        count: Number(p.count),
      })),
    },
  });
});

// Product CRUD
app.post('/api/admin/products', requireStaffPermission('products'), (req: AuthedRequest, res: Response) => {
  const b = req.body ?? {};
  if (!b.sku || !b.name || !b.category || Number(b.sellingPrice) <= 0) {
    res.status(400).json({ error: 'SKU, product name, category, and positive selling price are required.' });
    return;
  }
  const safeImages = Array.isArray(b.images) ? b.images.filter((u: unknown) => typeof u === 'string' && isSafeUrl(u)) : [];
  try {
    const info = db
      .prepare(
        `INSERT INTO products (
          sku, article_number, name, name_ur, category, subcategory, brand, store_type,
          purchase_price, selling_price, discount_price, sizes_json, colors_json,
          stock_qty, low_stock_threshold, is_featured, is_bestseller, is_new_arrival,
          is_available, images_json, description, description_ur
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        String(b.sku).trim(),
        String(b.articleNumber || b.sku).trim(),
        String(b.name).trim(),
        String(b.nameUr ?? ''),
        String(b.category).trim(),
        String(b.subcategory ?? ''),
        String(b.brand || 'Riwaj'),
        b.storeType === 'prime_mart' ? 'prime_mart' : 'fashion',
        Number(b.purchasePrice ?? 0),
        Number(b.sellingPrice),
        b.discountPrice ? Number(b.discountPrice) : null,
        JSON.stringify(Array.isArray(b.sizes) && b.sizes.length ? b.sizes : ['Standard']),
        JSON.stringify(Array.isArray(b.colors) && b.colors.length ? b.colors : ['Default']),
        Number(b.stockQty ?? 0),
        Number(b.lowStockThreshold ?? 5),
        b.isFeatured ? 1 : 0,
        b.isBestseller ? 1 : 0,
        b.isNewArrival ? 1 : 0,
        b.isAvailable === false ? 0 : 1,
        JSON.stringify(safeImages),
        String(b.description ?? ''),
        String(b.descriptionUr ?? ''),
      );
    const id = Number(info.lastInsertRowid);
    db.prepare(
      `INSERT INTO stock_logs (product_id, product_name, sku, change_type, quantity_change, balance_after, note, actor_name)
       VALUES (?, ?, ?, 'in', ?, ?, 'Initial stock', ?)`,
    ).run(id, String(b.name).trim(), String(b.sku).trim(), Number(b.stockQty ?? 0), Number(b.stockQty ?? 0), req.user!.name);
    logActivity(req.user!.name, req.user!.role ?? 'staff', 'Product Added', `${b.sku} - ${b.name}`);
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ product: mapProductRow(row) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to save product.' });
  }
});

app.put('/api/admin/products/:id', requireAuth, (req: AuthedRequest, res: Response) => {
  const b = req.body ?? {};
  const canEdit =
    req.user?.accountType === 'staff' &&
    (hasPermission(req.user.role, req.user.permissions, 'products') ||
      (b.storeType === 'prime_mart' && hasPermission(req.user.role, req.user.permissions, 'primemart')));
  if (!canEdit) {
    res.status(403).json({ error: 'Missing permission: products' });
    return;
  }

  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  if (!b.sku || !b.name || !b.category || Number(b.sellingPrice) <= 0) {
    res.status(400).json({ error: 'SKU, product name, category, and positive selling price are required.' });
    return;
  }
  const safeImages = Array.isArray(b.images) ? b.images.filter((u: unknown) => typeof u === 'string' && isSafeUrl(u)) : [];
  try {
    db.prepare(
      `UPDATE products SET
        sku = ?, article_number = ?, name = ?, name_ur = ?, category = ?, subcategory = ?,
        brand = ?, store_type = ?, purchase_price = ?, selling_price = ?, discount_price = ?,
        sizes_json = ?, colors_json = ?, stock_qty = ?, low_stock_threshold = ?,
        is_featured = ?, is_bestseller = ?, is_new_arrival = ?, is_available = ?,
        images_json = ?, description = ?, description_ur = ?
       WHERE id = ?`,
    ).run(
      String(b.sku).trim(),
      String(b.articleNumber || b.sku).trim(),
      String(b.name).trim(),
      String(b.nameUr ?? ''),
      String(b.category).trim(),
      String(b.subcategory ?? ''),
      String(b.brand || 'Riwaj'),
      b.storeType === 'prime_mart' ? 'prime_mart' : 'fashion',
      Number(b.purchasePrice ?? 0),
      Number(b.sellingPrice),
      b.discountPrice ? Number(b.discountPrice) : null,
      JSON.stringify(Array.isArray(b.sizes) && b.sizes.length ? b.sizes : ['Standard']),
      JSON.stringify(Array.isArray(b.colors) && b.colors.length ? b.colors : ['Default']),
      Number(b.stockQty ?? 0),
      Number(b.lowStockThreshold ?? 5),
      b.isFeatured ? 1 : 0,
      b.isBestseller ? 1 : 0,
      b.isNewArrival ? 1 : 0,
      b.isAvailable === false ? 0 : 1,
      JSON.stringify(safeImages),
      String(b.description ?? ''),
      String(b.descriptionUr ?? ''),
      id,
    );
    logActivity(req.user!.name, req.user!.role ?? 'staff', 'Product Updated', `${b.sku} - ${b.name}`);
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ product: mapProductRow(row) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireStaffPermission('products'), (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT sku, name FROM products WHERE id = ?').get(id) as
    | { sku: string; name: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Product Deleted', `${existing.sku} - ${existing.name}`);
  res.json({ ok: true });
});

// Inventory Adjustments
app.post('/api/admin/inventory/adjust', requireStaffPermission('inventory'), (req: AuthedRequest, res: Response) => {
  const { productId, changeType, quantity, note } = req.body ?? {};
  const pid = Number(productId);
  const qty = Number(quantity);
  if (!Number.isInteger(pid) || !Number.isInteger(qty) || qty <= 0 || !['in', 'out'].includes(changeType)) {
    res.status(400).json({ error: 'Valid product, changeType (in/out), and positive quantity required.' });
    return;
  }
  const pRow = db.prepare('SELECT * FROM products WHERE id = ?').get(pid) as Record<string, unknown> | undefined;
  if (!pRow) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const current = Number(pRow.stock_qty);
  const delta = changeType === 'in' ? qty : -qty;
  const nextQty = Math.max(0, current + delta);
  db.prepare('UPDATE products SET stock_qty = ? WHERE id = ?').run(nextQty, pid);
  db.prepare(
    `INSERT INTO stock_logs (product_id, product_name, sku, change_type, quantity_change, balance_after, note, actor_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(pid, String(pRow.name), String(pRow.sku), changeType, delta, nextQty, String(note ?? ''), req.user!.name);

  if (nextQty <= Number(pRow.low_stock_threshold)) {
    createNotification(
      'admin',
      'low_stock',
      `Low Stock Alert: ${String(pRow.name)}`,
      `SKU ${String(pRow.sku)} stock is ${nextQty} units.`,
    );
  }
  logActivity(req.user!.name, req.user!.role ?? 'staff', `Stock ${changeType.toUpperCase()}`, `${pRow.sku}: ${delta}`);
  res.json({ stockQty: nextQty });
});

app.get('/api/admin/inventory/logs', requireStaffPermission('inventory'), (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM stock_logs ORDER BY id DESC LIMIT 100').all() as Array<
    Record<string, unknown>
  >;
  res.json({
    logs: rows.map((l) => ({
      id: Number(l.id),
      productId: Number(l.product_id),
      productName: String(l.product_name),
      sku: String(l.sku),
      changeType: String(l.change_type),
      quantityChange: Number(l.quantity_change),
      balanceAfter: Number(l.balance_after),
      note: String(l.note ?? ''),
      actorName: String(l.actor_name),
      createdAt: String(l.created_at),
    })),
  });
});

// Orders Management
app.get('/api/admin/orders', requireStaffPermission('orders'), (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({ orders: hydrateOrders(rows) });
});

app.patch('/api/admin/orders/:id/status', requireStaffPermission('orders'), (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  const { orderStatus, paymentStatus } = req.body ?? {};
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const validStatuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Processing',
    'Dispatched',
    'Delivered',
    'Cancelled',
    'Returned',
  ];
  const nextOrderStatus: OrderStatus = validStatuses.includes(orderStatus)
    ? orderStatus
    : (String(existing.order_status) as OrderStatus);
  const nextPaymentStatus: PaymentStatus = paymentStatus || (String(existing.payment_status) as PaymentStatus);

  db.prepare(
    `UPDATE orders SET order_status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?`,
  ).run(nextOrderStatus, nextPaymentStatus, id);

  // Restore stock if newly Cancelled or Returned
  const prevStatus = String(existing.order_status);
  if (
    (nextOrderStatus === 'Cancelled' || nextOrderStatus === 'Returned') &&
    prevStatus !== 'Cancelled' &&
    prevStatus !== 'Returned'
  ) {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id) as Array<Record<string, unknown>>;
    for (const item of items) {
      const pRow = db.prepare('SELECT stock_qty, name, sku FROM products WHERE id = ?').get(Number(item.product_id)) as
        | { stock_qty: number; name: string; sku: string }
        | undefined;
      if (pRow) {
        const nextStock = Number(pRow.stock_qty) + Number(item.quantity);
        db.prepare('UPDATE products SET stock_qty = ? WHERE id = ?').run(nextStock, Number(item.product_id));
        db.prepare(
          `INSERT INTO stock_logs (product_id, product_name, sku, change_type, quantity_change, balance_after, note, actor_name)
           VALUES (?, ?, ?, 'return', ?, ?, ?, ?)`,
        ).run(
          Number(item.product_id),
          pRow.name,
          pRow.sku,
          Number(item.quantity),
          nextStock,
          `Order ${String(existing.order_number)} ${nextOrderStatus}`,
          req.user!.name,
        );
      }
    }
    createNotification(
      'admin',
      'order_cancelled',
      `Order ${String(existing.order_number)} ${nextOrderStatus}`,
      `Stock restored for order ${String(existing.order_number)}.`,
    );
  }

  if (existing.customer_id) {
    createNotification(
      'customer',
      'order_status',
      `Order ${String(existing.order_number)} Updated`,
      `Status is now ${nextOrderStatus} (Payment: ${nextPaymentStatus}).`,
      Number(existing.customer_id),
    );
  }

  logActivity(
    req.user!.name,
    req.user!.role ?? 'staff',
    'Order Status Updated',
    `${String(existing.order_number)} -> ${nextOrderStatus} / ${nextPaymentStatus}`,
  );
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
  res.json({ order: hydrateOrders([updated])[0] });
});

// Customers Management
app.get('/api/admin/customers', requireStaffPermission('customers'), (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.city, u.status, u.created_at,
              COUNT(o.id) as order_count,
              COALESCE(SUM(CASE WHEN o.order_status != 'Cancelled' THEN o.total_amount ELSE 0 END), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.customer_id = u.id
       WHERE u.account_type = 'customer'
       GROUP BY u.id
       ORDER BY u.id DESC`,
    )
    .all() as Array<Record<string, unknown>>;

  res.json({
    customers: rows.map((c) => ({
      id: Number(c.id),
      name: String(c.name),
      email: String(c.email),
      phone: String(c.phone),
      city: String(c.city ?? ''),
      status: String(c.status) as 'active' | 'disabled',
      orderCount: Number(c.order_count),
      totalSpent: Number(c.total_spent),
      createdAt: String(c.created_at),
    })),
  });
});

app.patch('/api/admin/customers/:id/status', requireStaffPermission('customers'), (req: AuthedRequest, res: Response) => {
  const status = req.body?.status === 'disabled' ? 'disabled' : 'active';
  db.prepare("UPDATE users SET status = ? WHERE id = ? AND account_type = 'customer'").run(
    status,
    Number(req.params.id),
  );
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Customer Status Changed', `ID ${req.params.id} -> ${status}`);
  res.json({ ok: true });
});

app.post('/api/admin/customers/:id/grant-admin', requireStaffPermission('staff'), (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Valid user ID required.' });
    return;
  }
  const existing = db.prepare('SELECT id, name, email, account_type, role FROM users WHERE id = ?').get(id) as
    | { id: number; name: string; email: string; account_type: string; role: string | null }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  db.prepare(
    `UPDATE users
     SET account_type = 'staff', role = 'admin', permissions_json = ?, status = 'active'
     WHERE id = ?`,
  ).run(JSON.stringify(DEFAULT_ROLE_PERMISSIONS.admin), id);

  createNotification(
    'customer',
    'new_customer',
    'Admin Access Granted',
    'Your account now has full Admin Portal access at /admin.',
    id,
  );
  logActivity(
    req.user!.name,
    req.user!.role ?? 'admin',
    'Customer Granted Admin Access',
    `${existing.name} (${existing.email}) promoted to Admin`,
  );
  res.json({ ok: true, staffId: id });
});

app.get('/api/admin/customers/:id/orders', requireStaffPermission('customers'), (req: Request, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY id DESC')
    .all(Number(req.params.id)) as Array<Record<string, unknown>>;
  res.json({ orders: hydrateOrders(rows) });
});

// Coupons CRUD
app.get('/api/admin/coupons', requireStaffPermission('coupons'), (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    coupons: rows.map((c) => ({
      id: Number(c.id),
      code: String(c.code),
      discountType: c.discount_type as 'percentage' | 'fixed',
      discountValue: Number(c.discount_value),
      minOrderAmount: Number(c.min_order_amount),
      maxUses: Number(c.max_uses),
      usedCount: Number(c.used_count),
      expiresAt: String(c.expires_at),
      isActive: Boolean(c.is_active),
    })),
  });
});

app.post('/api/admin/coupons', requireStaffPermission('coupons'), (req: AuthedRequest, res: Response) => {
  const { code, discountType, discountValue, minOrderAmount, maxUses, expiresAt, isActive } = req.body ?? {};
  const cleanCode = String(code ?? '').trim().toUpperCase();
  if (!cleanCode || Number(discountValue) <= 0 || !expiresAt) {
    res.status(400).json({ error: 'Valid coupon code, positive discount value, and expiry date required.' });
    return;
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_uses, expires_at, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        cleanCode,
        discountType === 'fixed' ? 'fixed' : 'percentage',
        Number(discountValue),
        Number(minOrderAmount ?? 0),
        Number(maxUses ?? 100),
        String(expiresAt),
        isActive === false ? 0 : 1,
      );
    logActivity(req.user!.name, req.user!.role ?? 'staff', 'Coupon Created', cleanCode);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  } catch {
    res.status(409).json({ error: 'Coupon code already exists.' });
  }
});

app.delete('/api/admin/coupons/:id', requireStaffPermission('coupons'), (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Coupon Deleted', `ID ${req.params.id}`);
  res.json({ ok: true });
});

// CMS Management
app.put('/api/admin/cms', requireStaffPermission('cms'), (req: AuthedRequest, res: Response) => {
  const nextCms = req.body as CmsContent;
  if (!nextCms || !nextCms.heroTitle) {
    res.status(400).json({ error: 'Invalid CMS payload.' });
    return;
  }
  setSetting('cms_content', nextCms);
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Website CMS Updated', 'Updated banners/content/settings');
  res.json({ cms: nextCms });
});

function detectImageExtensionFromMagicBytes(buf: Buffer): 'png' | 'jpg' | 'webp' | 'gif' | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // GIF: "GIF87a" or "GIF89a"
  const gifSig = buf.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return 'gif';
  }
  return null;
}

const UPLOAD_ALLOWED_PERMS: PermissionKey[] = ['products', 'primemart', 'cms', 'directory', 'joyland'];

app.post(
  '/api/admin/upload-image',
  jsonParserUpload,
  requireAuth,
  (req: AuthedRequest, res: Response) => {
    const user = req.user!;
    const canUpload =
      user.accountType === 'staff' &&
      (user.role === 'admin' || UPLOAD_ALLOWED_PERMS.some((p) => hasPermission(user.role, user.permissions, p)));
    if (!canUpload) {
      res.status(403).json({ error: 'Staff image upload permission required.' });
      return;
    }

    const rawData = String(req.body?.dataBase64 ?? '').trim();
    if (!rawData) {
      res.status(400).json({ error: 'Image file data is required.' });
      return;
    }

    const commaIdx = rawData.indexOf(',');
    const base64Payload = rawData.startsWith('data:') && commaIdx !== -1 ? rawData.slice(commaIdx + 1) : rawData;
    const buffer = Buffer.from(base64Payload, 'base64');

    const MAX_BYTES = 6 * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      res.status(400).json({ error: 'Image must be between 1 byte and 6 MB.' });
      return;
    }

    const ext = detectImageExtensionFromMagicBytes(buffer);
    if (!ext) {
      res.status(400).json({ error: 'Unsupported image format. Please upload a PNG, JPG, WebP, or GIF image.' });
      return;
    }

    const safeFileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const resolvedUploadRoot = path.resolve(UPLOAD_DIR);
    const targetPath = path.resolve(resolvedUploadRoot, safeFileName);
    if (!targetPath.startsWith(resolvedUploadRoot + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    logActivity(user.name, user.role ?? 'staff', 'Image Uploaded', safeFileName);
    res.status(201).json({ url: `/uploads/${safeFileName}`, filename: safeFileName });
  },
);

// Joyland Admin Management
app.get('/api/admin/joyland', requireStaffPermission('joyland'), (_req: Request, res: Response) => {
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  const rides = db.prepare('SELECT * FROM joyland_rides ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  const bookings = db.prepare('SELECT * FROM joyland_bookings ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    ticketPrice: cms.joylandTicketPrice ?? 500,
    rides: rides.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      nameUr: String(r.name_ur ?? ''),
      description: String(r.description),
      ageGroup: String(r.age_group),
      durationMinutes: Number(r.duration_minutes),
      isActive: Boolean(r.is_active),
    })),
    bookings: bookings.map((b) => ({
      id: Number(b.id),
      bookingRef: String(b.booking_ref),
      customerId: b.customer_id ? Number(b.customer_id) : null,
      visitorName: String(b.visitor_name),
      visitorPhone: String(b.visitor_phone),
      visitorEmail: String(b.visitor_email ?? ''),
      visitDate: String(b.visit_date),
      ticketCount: Number(b.ticket_count),
      pricePerTicket: Number(b.price_per_ticket),
      totalAmount: Number(b.total_amount),
      paymentMethod: String(b.payment_method),
      bookingStatus: String(b.booking_status),
      createdAt: String(b.created_at),
    })),
  });
});

app.put('/api/admin/joyland/price', requireStaffPermission('joyland'), (req: AuthedRequest, res: Response) => {
  const price = Number(req.body?.ticketPrice);
  if (!Number.isFinite(price) || price < 50) {
    res.status(400).json({ error: 'Ticket price must be at least Rs. 50.' });
    return;
  }
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  cms.joylandTicketPrice = price;
  setSetting('cms_content', cms);
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Joyland Ticket Price Updated', `Rs. ${price}`);
  res.json({ ticketPrice: price });
});

app.post('/api/admin/joyland/rides', requireStaffPermission('joyland'), (req: AuthedRequest, res: Response) => {
  const { name, nameUr, description, ageGroup, durationMinutes } = req.body ?? {};
  if (!name) {
    res.status(400).json({ error: 'Ride name is required.' });
    return;
  }
  const info = db
    .prepare(
      `INSERT INTO joyland_rides (name, name_ur, description, age_group, duration_minutes, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
    )
    .run(String(name), String(nameUr ?? ''), String(description ?? ''), String(ageGroup || 'All Ages'), Number(durationMinutes || 10));
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Joyland Ride Added', String(name));
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.delete('/api/admin/joyland/rides/:id', requireStaffPermission('joyland'), (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM joyland_rides WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

app.patch('/api/admin/joyland/bookings/:id', requireStaffPermission('joyland'), (req: AuthedRequest, res: Response) => {
  const status = ['Confirmed', 'Used', 'Cancelled'].includes(req.body?.bookingStatus)
    ? req.body.bookingStatus
    : 'Confirmed';
  db.prepare('UPDATE joyland_bookings SET booking_status = ? WHERE id = ?').run(status, Number(req.params.id));
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Joyland Booking Updated', `ID ${req.params.id} -> ${status}`);
  res.json({ ok: true });
});

// Mall Directory Admin CRUD
app.post('/api/admin/directory', requireStaffPermission('directory'), (req: AuthedRequest, res: Response) => {
  const { name, category, floor, unitNumber, description, phone, image, isOpen } = req.body ?? {};
  if (!name || !category || !floor || !unitNumber) {
    res.status(400).json({ error: 'Shop name, category, floor, and unit number are required.' });
    return;
  }
  const safeImage = image && isSafeUrl(String(image)) ? String(image) : '';
  const info = db
    .prepare(
      `INSERT INTO mall_shops (name, category, floor, unit_number, description, phone, image, is_open)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      String(name),
      String(category),
      String(floor),
      String(unitNumber),
      String(description ?? ''),
      String(phone ?? '0310-6123531'),
      safeImage,
      isOpen === false ? 0 : 1,
    );
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Mall Shop Added', `${name} (${floor})`);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.delete('/api/admin/directory/:id', requireStaffPermission('directory'), (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM mall_shops WHERE id = ?').run(Number(req.params.id));
  logActivity(req.user!.name, req.user!.role ?? 'staff', 'Mall Shop Removed', `ID ${req.params.id}`);
  res.json({ ok: true });
});

// Inquiries Admin
app.get('/api/admin/inquiries', requireStaffPermission('customers'), (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  res.json({
    inquiries: rows.map((i) => ({
      id: Number(i.id),
      name: String(i.name),
      phone: String(i.phone),
      email: String(i.email ?? ''),
      subject: String(i.subject),
      message: String(i.message),
      status: String(i.status),
      createdAt: String(i.created_at),
    })),
  });
});

app.patch('/api/admin/inquiries/:id', requireStaffPermission('customers'), (req: Request, res: Response) => {
  const status = ['New', 'Reviewed', 'Resolved'].includes(req.body?.status) ? req.body.status : 'Reviewed';
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  res.json({ ok: true });
});

// Staff & RBAC Management
app.get('/api/admin/staff', requireStaffPermission('staff'), (_req: Request, res: Response) => {
  const rows = db
    .prepare("SELECT id, name, email, phone, role, permissions_json, status, created_at FROM users WHERE account_type = 'staff' ORDER BY id ASC")
    .all() as Array<Record<string, unknown>>;
  res.json({
    staff: rows.map((s) => ({
      id: Number(s.id),
      name: String(s.name),
      email: String(s.email),
      phone: String(s.phone),
      role: String(s.role) as StaffRole,
      permissions: safeParseJson<PermissionKey[]>(s.permissions_json, []),
      status: String(s.status) as 'active' | 'disabled',
      createdAt: String(s.created_at),
    })),
  });
});

app.post('/api/admin/staff', requireStaffPermission('staff'), (req: AuthedRequest, res: Response) => {
  const { name, email, phone, password, role, permissions } = req.body ?? {};
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  const validRole: StaffRole = ['admin', 'manager', 'sales_staff', 'inventory_staff', 'accounts_staff'].includes(role)
    ? role
    : 'sales_staff';
  if (!name || !cleanEmail.includes('@') || !password || String(password).length < 6) {
    res.status(400).json({ error: 'Name, valid email, and password (6+ chars) required.' });
    return;
  }
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    res.status(409).json({ error: 'A user with this email already exists.' });
    return;
  }
  const resolvedPerms =
    Array.isArray(permissions) && permissions.length > 0 ? permissions : DEFAULT_ROLE_PERMISSIONS[validRole];

  const info = db
    .prepare(
      `INSERT INTO users (name, email, phone, password_hash, account_type, role, permissions_json, status)
       VALUES (?, ?, ?, ?, 'staff', ?, ?, 'active')`,
    )
    .run(
      String(name).trim(),
      cleanEmail,
      String(phone ?? '0310-6123531'),
      hashPassword(String(password)),
      validRole,
      JSON.stringify(resolvedPerms),
    );
  logActivity(req.user!.name, req.user!.role ?? 'admin', 'Staff Created', `${cleanEmail} (${validRole})`);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

app.patch('/api/admin/staff/:id', requireStaffPermission('staff'), (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  const { role, permissions, status } = req.body ?? {};
  const existing = db.prepare("SELECT * FROM users WHERE id = ? AND account_type = 'staff'").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Staff member not found.' });
    return;
  }
  const nextRole = role ?? existing.role;
  const nextPerms = Array.isArray(permissions)
    ? JSON.stringify(permissions)
    : String(existing.permissions_json ?? '[]');
  const nextStatus = status === 'disabled' ? 'disabled' : 'active';
  db.prepare('UPDATE users SET role = ?, permissions_json = ?, status = ? WHERE id = ?').run(
    nextRole,
    nextPerms,
    nextStatus,
    id,
  );
  logActivity(req.user!.name, req.user!.role ?? 'admin', 'Staff Permissions Updated', `${String(existing.email)} -> ${nextRole} (${nextStatus})`);
  res.json({ ok: true });
});

app.post('/api/admin/staff/:id/reset-password', requireStaffPermission('staff'), (req: AuthedRequest, res: Response) => {
  const newPassword = String(req.body?.password ?? '');
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ? AND account_type = 'staff'").run(
    hashPassword(newPassword),
    Number(req.params.id),
  );
  logActivity(req.user!.name, req.user!.role ?? 'admin', 'Staff Password Reset', `Staff ID ${req.params.id}`);
  res.json({ ok: true });
});

app.get('/api/admin/activity-logs', requireStaffPermission('staff'), (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100').all() as Array<
    Record<string, unknown>
  >;
  res.json({
    logs: rows.map((a) => ({
      id: Number(a.id),
      actorName: String(a.actor_name),
      actorRole: String(a.actor_role),
      action: String(a.action),
      details: String(a.details ?? ''),
      createdAt: String(a.created_at),
    })),
  });
});

// Reports & Accounting
app.get('/api/admin/reports', requireStaffPermission('reports'), (req: Request, res: Response) => {
  const range = String(req.query.range ?? 'monthly');
  let dateFilter = "created_at >= datetime('now', '-30 days')";
  if (range === 'daily') dateFilter = "date(created_at) = date('now')";
  if (range === 'weekly') dateFilter = "created_at >= datetime('now', '-7 days')";

  const orderRows = db
    .prepare(`SELECT * FROM orders WHERE ${dateFilter} ORDER BY id DESC`)
    .all() as Array<Record<string, unknown>>;

  const profitRow = db
    .prepare(
      `SELECT COALESCE(SUM(oi.line_total), 0) as gross_sales,
              COALESCE(SUM(oi.quantity * p.purchase_price), 0) as cost_of_goods
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.order_status != 'Cancelled' AND o.${dateFilter}`,
    )
    .get() as { gross_sales: number; cost_of_goods: number };

  const paymentSummary = db
    .prepare(
      `SELECT payment_method as method, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as amount
       FROM orders
       WHERE order_status != 'Cancelled' AND ${dateFilter}
       GROUP BY payment_method`,
    )
    .all() as Array<{ method: string; count: number; amount: number }>;

  res.json({
    range,
    orders: hydrateOrders(orderRows),
    grossSales: Number(profitRow.gross_sales),
    costOfGoods: Number(profitRow.cost_of_goods),
    estimatedProfit: Number(profitRow.gross_sales) - Number(profitRow.cost_of_goods),
    paymentSummary: paymentSummary.map((p) => ({
      method: p.method,
      count: Number(p.count),
      amount: Number(p.amount),
    })),
  });
});

// ---------------- AGENT-READY DISCOVERY, SSR & MCP ----------------

function buildAgentContext(req: Request): AgentSiteContext {
  const hostHeader = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
  const protoHeader = (req.headers['x-forwarded-proto'] || req.protocol) as string | undefined;
  const origin = resolveBaseOrigin(undefined, hostHeader, protoHeader);
  const cms = getSetting<CmsContent>('cms_content', DEFAULT_CMS);
  const productRows = db
    .prepare('SELECT * FROM products ORDER BY is_featured DESC, id DESC')
    .all() as Array<Record<string, unknown>>;
  const products = productRows.map(mapProductRow) as Product[];
  const shopRows = db
    .prepare('SELECT * FROM mall_shops ORDER BY floor ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  const shops: MallShop[] = shopRows.map((s) => ({
    id: Number(s.id),
    name: String(s.name),
    category: String(s.category),
    floor: String(s.floor),
    unitNumber: String(s.unit_number),
    description: String(s.description),
    phone: String(s.phone),
    image: String(s.image),
    isOpen: Boolean(s.is_open),
  }));
  const rideRows = db.prepare('SELECT * FROM joyland_rides ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  const rides: JoylandRide[] = rideRows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    nameUr: String(r.name_ur ?? ''),
    description: String(r.description),
    ageGroup: String(r.age_group),
    durationMinutes: Number(r.duration_minutes),
    isActive: Boolean(r.is_active),
  }));

  return { origin, cms, products, shops, rides };
}

app.get('/robots.txt', (req: Request, res: Response) => {
  const ctx = buildAgentContext(req);
  res.type('text/plain; charset=utf-8').send(buildRobotsTxt(ctx.origin));
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  const ctx = buildAgentContext(req);
  res.type('application/xml; charset=utf-8').send(buildSitemapXml(ctx.origin, ctx.products));
});

app.get('/llms.txt', (req: Request, res: Response) => {
  const ctx = buildAgentContext(req);
  res.type('text/plain; charset=utf-8').send(buildLlmsTxt(ctx));
});

app.get('/.well-known/mcp/server-card.json', (req: Request, res: Response) => {
  const ctx = buildAgentContext(req);
  res.type('application/json; charset=utf-8').json(buildMcpServerCard(ctx.origin));
});

app.post('/api/mcp', (req: Request, res: Response) => {
  const { jsonrpc, id, method, params } = req.body ?? {};
  const ctx = buildAgentContext(req);
  const rpcId = id ?? null;

  if (jsonrpc !== '2.0' || typeof method !== 'string') {
    res.status(400).json({ jsonrpc: '2.0', id: rpcId, error: { code: -32600, message: 'Invalid JSON-RPC request' } });
    return;
  }

  if (method === 'initialize') {
    res.json({
      jsonrpc: '2.0',
      id: rpcId,
      result: {
        protocolVersion: '2025-03-26',
        serverInfo: { name: 'mall-of-qadirabad', version: '1.0.0' },
        capabilities: { tools: { listChanged: false } },
      },
    });
    return;
  }

  if (method === 'tools/list') {
    res.json({ jsonrpc: '2.0', id: rpcId, result: { tools: buildMcpServerCard(ctx.origin).tools } });
    return;
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = (params?.arguments ?? {}) as Record<string, unknown>;
    if (toolName === 'search_products') {
      const items = filterAndSortProducts(ctx.products, {
        query: typeof args.query === 'string' ? args.query : '',
        category: typeof args.category === 'string' ? args.category : undefined,
        maxPrice: typeof args.maxPrice === 'number' ? args.maxPrice : undefined,
      })
        .slice(0, 12)
        .map((p) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          category: p.category,
          brand: p.brand,
          pricePKR: getEffectivePrice(p),
          formattedPrice: formatPKR(getEffectivePrice(p)),
          url: `${ctx.origin}/product/${p.id}`,
        }));
      res.json({ jsonrpc: '2.0', id: rpcId, result: { content: [{ type: 'text', text: JSON.stringify(items) }] } });
      return;
    }
    if (toolName === 'list_mall_directory') {
      res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: { content: [{ type: 'text', text: JSON.stringify(ctx.shops.filter((s) => s.isOpen)) }] },
      });
      return;
    }
    if (toolName === 'get_joyland_info') {
      res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ ticketPricePKR: ctx.cms.joylandTicketPrice, rides: ctx.rides.filter((r) => r.isActive) }),
            },
          ],
        },
      });
      return;
    }
    if (toolName === 'track_order') {
      const ref = typeof args.reference === 'string' ? args.reference.trim().toUpperCase() : '';
      const phone = typeof args.phone === 'string' ? args.phone.trim() : '';
      if (ref.startsWith('JL-')) {
        const booking = db
          .prepare('SELECT booking_ref, booking_status, visit_date, ticket_count, total_amount, created_at FROM joyland_bookings WHERE UPPER(booking_ref) = ? AND visitor_phone = ?')
          .get(ref, phone);
        res.json({
          jsonrpc: '2.0',
          id: rpcId,
          result: { content: [{ type: 'text', text: JSON.stringify(booking ?? { found: false }) }] },
        });
        return;
      }
      const order = db
        .prepare('SELECT order_number, order_status, payment_status, total_amount, created_at FROM orders WHERE UPPER(order_number) = ? AND customer_phone = ?')
        .get(ref, phone);
      res.json({
        jsonrpc: '2.0',
        id: rpcId,
        result: { content: [{ type: 'text', text: JSON.stringify(order ?? { found: false }) }] },
      });
      return;
    }
    res.status(404).json({ jsonrpc: '2.0', id: rpcId, error: { code: -32601, message: `Unknown tool: ${String(toolName)}` } });
    return;
  }

  res.status(404).json({ jsonrpc: '2.0', id: rpcId, error: { code: -32601, message: `Method not found: ${method}` } });
});

// ---------------- API 404 GUARD & VITE / STATIC SERVING ----------------

app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

function resolveAppRoot(): string {
  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFile);
  if (fs.existsSync(path.join(currentDir, 'package.json'))) {
    return currentDir;
  }
  if (fs.existsSync(path.join(process.cwd(), 'package.json'))) {
    return process.cwd();
  }
  return currentDir;
}

async function startServer() {
  const appRoot = resolveAppRoot();
  const currentFile = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFile);
  const { distDir, hasDistIndex } = resolveDistDirectory([
    path.join(currentDir, 'dist'),
    path.join(appRoot, 'dist'),
    path.resolve(process.cwd(), 'dist'),
    path.resolve('dist'),
  ]);
  const isProd = resolveServerMode({
    currentFile,
    nodeEnv: process.env.NODE_ENV,
    hasDistIndex,
  });

  const serveAgentReadyPage = async (
    req: Request,
    res: Response,
    getTemplate: () => Promise<string>,
  ) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'API endpoint not found.' });
      return;
    }
    const hasAssetExtension =
      /\.[a-zA-Z0-9]+$/.test(req.path) &&
      !req.path.toLowerCase().endsWith('.md') &&
      !req.path.toLowerCase().endsWith('.html');
    if (hasAssetExtension) {
      res.status(404).type('text/plain; charset=utf-8').send('Not Found');
      return;
    }

    const ctx = buildAgentContext(req);
    const meta = getRouteMeta(req.path, ctx);
    const wantsMarkdown =
      req.path.toLowerCase().endsWith('.md') ||
      (typeof req.headers.accept === 'string' && req.headers.accept.toLowerCase().includes('text/markdown'));

    res.setHeader('Vary', 'Accept');

    if (!meta.isValid) {
      if (wantsMarkdown) {
        res.status(404).type('text/markdown; charset=utf-8').send(buildMarkdownForRoute(req.path, ctx));
      } else {
        res.status(404).type('text/html; charset=utf-8').send(build404Html(ctx.origin, req.path));
      }
      return;
    }

    res.setHeader('Link', buildLinkHeader(ctx.origin));

    if (wantsMarkdown) {
      res.status(200).type('text/markdown; charset=utf-8').send(buildMarkdownForRoute(req.path, ctx));
      return;
    }

    const template = await getTemplate();
    const html = injectAgentReadyHtml(template, req.path, ctx);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.status(200).type('text/html; charset=utf-8').send(html);
  };

  if (isProd) {
    if (!hasDistIndex) {
      console.error(`[server] Missing production build at ${distDir}/index.html. Run "npm run build" before starting.`);
      app.get('*', (_req, res) => {
        res
          .status(503)
          .type('text/html; charset=utf-8')
          .send('<!doctype html><html><body><h1>Build Required</h1><p>Run npm run build to generate dist/index.html.</p></body></html>');
      });
    } else {
      const distIndexPath = path.join(distDir, 'index.html');
      let cachedProdTemplate: string | null = null;
      const getProdTemplate = async () => {
        if (!cachedProdTemplate) {
          cachedProdTemplate = fs.readFileSync(distIndexPath, 'utf-8');
        }
        return cachedProdTemplate;
      };

      app.use(
        express.static(distDir, {
          index: false,
          maxAge: '7d',
          setHeaders: (res, filePath) => {
            const base = path.basename(filePath).toLowerCase();
            if (base === 'sw.js' || base === 'manifest.webmanifest' || base.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            }
          },
        }),
      );
      app.get('*', async (req, res, next) => {
        try {
          await serveAgentReadyPage(req, res, getProdTemplate);
        } catch (err) {
          next(err);
        }
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      try {
        await serveAgentReadyPage(req, res, async () => {
          const raw = fs.readFileSync(path.join(appRoot, 'index.html'), 'utf-8');
          return vite.transformIndexHtml(req.originalUrl, raw);
        });
      } catch (err) {
        next(err);
      }
    });
  }

  // Ensure API errors always serialize as JSON
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    if (req.path.startsWith('/api/')) {
      const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
      const message = err instanceof Error ? err.message : 'Internal server error.';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  const listenTarget = resolveListenTarget(process.env.PORT, 3000);
  const onListening = () => {
    const displayTarget = typeof listenTarget === 'string' ? listenTarget : `http://localhost:${listenTarget}`;
    console.log(
      `Mall of Qadirabad server listening on ${displayTarget} (${isProd ? 'production' : 'development'})`,
    );
  };

  const httpServer =
    typeof listenTarget === 'string'
      ? app.listen(listenTarget, onListening)
      : app.listen(listenTarget, '0.0.0.0', onListening);

  httpServer.keepAliveTimeout = 65_000;
  httpServer.headersTimeout = 66_000;
  httpServer.on('error', (err) => {
    console.error('[server] HTTP listener error:', err);
  });
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
});
