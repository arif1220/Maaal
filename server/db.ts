import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT =
  path.basename(MODULE_DIR) === 'server' ? path.resolve(MODULE_DIR, '..') : path.resolve(MODULE_DIR);

function resolveDatabaseCandidates(): string[] {
  const candidates: string[] = [];
  const explicitPath = process.env.SQLITE_PATH?.trim();
  if (explicitPath) {
    candidates.push(path.resolve(explicitPath));
  }
  candidates.push(
    path.resolve(APP_ROOT, 'data', 'mall_qadirabad.db'),
    path.resolve(process.cwd(), 'data', 'mall_qadirabad.db'),
    path.join(os.tmpdir(), 'mall-qadirabad-data', 'mall_qadirabad.db'),
  );
  return Array.from(new Set(candidates));
}

function openResilientDatabase(): { dbPath: string; dbInstance: DatabaseSync } {
  let lastError: unknown = null;
  for (const candidate of resolveDatabaseCandidates()) {
    try {
      const dir = path.dirname(candidate);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      const instance = new DatabaseSync(candidate);
      try {
        instance.exec('PRAGMA busy_timeout = 5000;');
      } catch {
        // Ignore if unsupported
      }
      try {
        instance.exec('PRAGMA journal_mode = WAL;');
      } catch {
        try {
          instance.exec('PRAGMA journal_mode = DELETE;');
        } catch {
          // Proceed with SQLite default journal mode when shared FS locks WAL/DELETE pragma
        }
      }
      try {
        instance.exec('PRAGMA synchronous = NORMAL;');
      } catch {
        // Non-fatal
      }
      instance.exec('SELECT 1;');
      return { dbPath: candidate, dbInstance: instance };
    } catch (err) {
      lastError = err;
    }
  }

  console.error('[db] All disk SQLite paths failed, falling back to in-memory SQLite:', lastError);
  return { dbPath: ':memory:', dbInstance: new DatabaseSync(':memory:') };
}

function resolveWritableUploadDir(dbPath: string): string {
  const candidates = [
    ...(dbPath !== ':memory:' ? [path.join(path.dirname(dbPath), 'uploads')] : []),
    path.resolve(APP_ROOT, 'data', 'uploads'),
    path.resolve(process.cwd(), 'data', 'uploads'),
    path.join(os.tmpdir(), 'mall-qadirabad-uploads'),
  ];
  for (const dir of candidates) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.accessSync(dir, fs.constants.W_OK);
      return dir;
    } catch {
      // Try next upload directory candidate
    }
  }
  return os.tmpdir();
}

const opened = openResilientDatabase();
export const DB_PATH = opened.dbPath;
export const UPLOAD_DIR = resolveWritableUploadDir(DB_PATH);
export const db = opened.dbInstance;

try {
  db.exec('PRAGMA foreign_keys = ON;');
} catch {
  // Non-fatal
}

function execSchemaWithRetry(sql: string, attempts = 3): void {
  for (let i = 0; i < attempts; i += 1) {
    try {
      db.exec(sql);
      return;
    } catch (err) {
      if (i === attempts - 1) {
        console.error('[db] Schema initialization warning:', err);
        return;
      }
    }
  }
}

execSchemaWithRetry(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    account_type TEXT NOT NULL CHECK(account_type IN ('customer', 'staff')),
    role TEXT DEFAULT NULL,
    permissions_json TEXT DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'disabled')),
    city TEXT DEFAULT '',
    address TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customer_addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    address_line TEXT NOT NULL,
    postal_code TEXT DEFAULT '',
    is_default INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS customer_favorites (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, product_id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT NOT NULL UNIQUE,
    article_number TEXT NOT NULL,
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    subcategory TEXT NOT NULL DEFAULT '',
    brand TEXT NOT NULL DEFAULT 'Riwaj',
    store_type TEXT NOT NULL DEFAULT 'fashion' CHECK(store_type IN ('fashion', 'prime_mart')),
    purchase_price REAL NOT NULL DEFAULT 0,
    selling_price REAL NOT NULL,
    discount_price REAL DEFAULT NULL,
    sizes_json TEXT NOT NULL DEFAULT '["Standard"]',
    colors_json TEXT NOT NULL DEFAULT '["Default"]',
    stock_qty INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_bestseller INTEGER NOT NULL DEFAULT 0,
    is_new_arrival INTEGER NOT NULL DEFAULT 0,
    is_available INTEGER NOT NULL DEFAULT 1,
    images_json TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL DEFAULT '',
    description_ur TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    discount_type TEXT NOT NULL CHECK(discount_type IN ('percentage', 'fixed')),
    discount_value REAL NOT NULL,
    min_order_amount REAL NOT NULL DEFAULT 0,
    max_uses INTEGER NOT NULL DEFAULT 100,
    used_count INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    customer_id INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    customer_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    city TEXT NOT NULL,
    postal_code TEXT DEFAULT '',
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Unpaid',
    order_status TEXT NOT NULL DEFAULT 'Pending',
    subtotal REAL NOT NULL,
    delivery_charge REAL NOT NULL DEFAULT 0,
    discount_amount REAL NOT NULL DEFAULT 0,
    coupon_code TEXT DEFAULT NULL,
    total_amount REAL NOT NULL,
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL,
    sku TEXT NOT NULL,
    product_name TEXT NOT NULL,
    size TEXT NOT NULL DEFAULT 'Standard',
    color TEXT NOT NULL DEFAULT 'Default',
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    line_total REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS stock_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    sku TEXT NOT NULL,
    change_type TEXT NOT NULL CHECK(change_type IN ('in', 'out', 'order', 'return')),
    quantity_change INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    actor_name TEXT NOT NULL DEFAULT 'System',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target_scope TEXT NOT NULL CHECK(target_scope IN ('admin', 'staff', 'customer')),
    target_user_id INTEGER DEFAULT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS joyland_rides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    age_group TEXT NOT NULL DEFAULT 'All Ages',
    duration_minutes INTEGER NOT NULL DEFAULT 10,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS joyland_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT NOT NULL UNIQUE,
    customer_id INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
    visitor_name TEXT NOT NULL,
    visitor_phone TEXT NOT NULL,
    visitor_email TEXT NOT NULL DEFAULT '',
    visit_date TEXT NOT NULL,
    ticket_count INTEGER NOT NULL,
    price_per_ticket REAL NOT NULL,
    total_amount REAL NOT NULL,
    payment_method TEXT NOT NULL,
    booking_status TEXT NOT NULL DEFAULT 'Confirmed' CHECK(booking_status IN ('Confirmed', 'Used', 'Cancelled')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS mall_shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    floor TEXT NOT NULL,
    unit_number TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    is_open INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS cms_settings (
    setting_key TEXT PRIMARY KEY,
    setting_value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New' CHECK(status IN ('New', 'Reviewed', 'Resolved')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function getSetting<T>(key: string, fallback: T): T {
  const row = db.prepare('SELECT setting_value FROM cms_settings WHERE setting_key = ?').get(key) as
    | { setting_value: string }
    | undefined;
  if (!row) return fallback;
  try {
    return JSON.parse(row.setting_value) as T;
  } catch {
    return fallback;
  }
}

export function setSetting(key: string, value: unknown): void {
  db.prepare(
    `INSERT INTO cms_settings (setting_key, setting_value)
     VALUES (?, ?)
     ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value`,
  ).run(key, JSON.stringify(value));
}

export function createNotification(
  targetScope: 'admin' | 'staff' | 'customer',
  type: string,
  title: string,
  message: string,
  targetUserId: number | null = null,
): void {
  db.prepare(
    `INSERT INTO notifications (target_scope, target_user_id, type, title, message)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(targetScope, targetUserId, type, title, message);
}

export function logActivity(actorName: string, actorRole: string, action: string, details = ''): void {
  db.prepare(
    `INSERT INTO activity_logs (actor_name, actor_role, action, details)
     VALUES (?, ?, ?, ?)`,
  ).run(actorName, actorRole, action, details);
}
