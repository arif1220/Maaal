export type Language = 'en' | 'ur';

export type PageRoute =
  | 'home'
  | 'mens'
  | 'womens'
  | 'kids'
  | 'accessories'
  | 'new-arrivals'
  | 'best-sellers'
  | 'sale'
  | 'shop-all'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'login'
  | 'account'
  | 'track-order'
  | 'joyland'
  | 'prime-mart'
  | 'directory'
  | 'about'
  | 'contact'
  | 'terms'
  | 'privacy'
  | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'Bank Transfer'
  | 'Easypaisa'
  | 'JazzCash';

export type PaymentStatus = 'Unpaid' | 'Pending Verification' | 'Paid' | 'Refunded';

export type StaffRole =
  | 'admin'
  | 'manager'
  | 'sales_staff'
  | 'inventory_staff'
  | 'accounts_staff';

export type PermissionKey =
  | 'products'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'cms'
  | 'coupons'
  | 'reports'
  | 'staff'
  | 'joyland'
  | 'primemart'
  | 'directory'
  | 'notifications';

export interface Product {
  id: number;
  sku: string;
  articleNumber: string;
  name: string;
  nameUr: string;
  category: string;
  subcategory: string;
  brand: string;
  storeType: 'fashion' | 'prime_mart';
  purchasePrice: number;
  sellingPrice: number;
  discountPrice: number | null;
  sizes: string[];
  colors: string[];
  stockQty: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isAvailable: boolean;
  images: string[];
  description: string;
  descriptionUr: string;
  createdAt?: string;
}

export interface CartItem {
  productId: number;
  sku: string;
  name: string;
  nameUr: string;
  brand: string;
  storeType: 'fashion' | 'prime_mart';
  unitPrice: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export interface CustomerAddress {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  addressLine: string;
  postalCode: string;
  isDefault: boolean;
}

export interface UserSession {
  id: number;
  name: string;
  email: string;
  phone: string;
  accountType: 'customer' | 'staff';
  role?: StaffRole;
  permissions?: PermissionKey[];
  status: 'active' | 'disabled';
  city?: string;
  address?: string;
}

export interface OrderItemRecord {
  id?: number;
  productId: number;
  sku: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  couponCode: string | null;
  totalAmount: number;
  notes: string;
  items: OrderItemRecord[];
  createdAt: string;
  updatedAt?: string;
}

export interface Coupon {
  id: number;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface JoylandRide {
  id: number;
  name: string;
  nameUr: string;
  description: string;
  ageGroup: string;
  durationMinutes: number;
  isActive: boolean;
}

export interface JoylandBooking {
  id: number;
  bookingRef: string;
  customerId: number | null;
  visitorName: string;
  visitorPhone: string;
  visitorEmail: string;
  visitDate: string;
  ticketCount: number;
  pricePerTicket: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  bookingStatus: 'Confirmed' | 'Used' | 'Cancelled';
  createdAt: string;
}

export interface MallShop {
  id: number;
  name: string;
  category: string;
  floor: string;
  unitNumber: string;
  description: string;
  phone: string;
  image: string;
  isOpen: boolean;
}

export interface NotificationItem {
  id: number;
  targetScope: 'admin' | 'staff' | 'customer';
  targetUserId: number | null;
  type:
    | 'new_customer'
    | 'new_order'
    | 'new_payment'
    | 'order_status'
    | 'low_stock'
    | 'order_cancelled'
    | 'inquiry'
    | 'joyland_booking';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface StockLog {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  changeType: 'in' | 'out' | 'order' | 'return';
  quantityChange: number;
  balanceAfter: number;
  note: string;
  actorName: string;
  createdAt: string;
}

export interface ActivityLog {
  id: number;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface CmsContent {
  heroTitle: string;
  heroTitleUr: string;
  heroSubtitle: string;
  heroSubtitleUr: string;
  heroBannerImage: string;
  joylandBannerImage?: string;
  promoStripText: string;
  promoStripEnabled: boolean;
  joylandTicketPrice: number;
  freeShippingThreshold: number;
  standardDeliveryFee: number;
  aboutStory: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  sliders: Array<{ id: string; title: string; subtitle: string; ctaLabel: string; route: PageRoute; image: string }>;
  offers: Array<{ id: string; title: string; code: string; summary: string }>;
  testimonials: Array<{ id: string; name: string; city: string; role: string; quote: string }>;
  gallery: Array<{ id: string; title: string; caption: string; image: string }>;
}

export interface Inquiry {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'Reviewed' | 'Resolved';
  createdAt: string;
}

export interface StaffMember {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  permissions: PermissionKey[];
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface CustomerRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  status: 'active' | 'disabled';
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface DashboardSummary {
  totalSales: number;
  todaySales: number;
  monthlySales: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  joylandRevenue: number;
  joylandBookingsCount: number;
  recentActivities: ActivityLog[];
  salesSeries: Array<{ date: string; revenue: number; orders: number }>;
  paymentBreakdown: Array<{ method: string; total: number; count: number }>;
}
