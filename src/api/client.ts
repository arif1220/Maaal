import type {
  CmsContent,
  Coupon,
  CustomerAddress,
  CustomerRecord,
  DashboardSummary,
  Inquiry,
  JoylandBooking,
  JoylandRide,
  MallShop,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PermissionKey,
  Product,
  StaffMember,
  StaffRole,
  StockLog,
  ActivityLog,
  UserSession,
} from '../types';

function resolveApiBase(): string {
  const raw = (import.meta.env.VITE_API_BASE as string | undefined)?.trim().replace(/\/+$/, '') ?? '';
  if (!raw || raw === '/api') return '';

  // Guard against stale localhost overrides on live production domains
  if (typeof window !== 'undefined') {
    const isLocalHost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isLocalHost && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(raw)) {
      return '';
    }
  }

  return raw.replace(/\/(index\.php|api\.php|api)$/i, '');
}

const API_BASE = resolveApiBase();

let authTokenInMemory: string | null = null;

export function setAuthToken(token: string | null) {
  authTokenInMemory = token;
}

export function getAuthToken(): string | null {
  return authTokenInMemory;
}

async function fetchJsonResponse<T>(url: string, options: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (authTokenInMemory) {
    headers.Authorization = `Bearer ${authTokenInMemory}`;
  }
  const res = await fetch(url, {
    ...options,
    headers,
  });
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    const err = new Error(`Unexpected response from server (${res.status} on ${url})`);
    (err as Error & { isNonJson404?: boolean }).isNonJson404 = res.status === 404;
    throw err;
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const primaryUrl = `${API_BASE}${path}`;
  try {
    return await fetchJsonResponse<T>(primaryUrl, options);
  } catch (err) {
    // If a custom VITE_API_BASE override fails or 404s, automatically fall back to same-origin Express /api
    if (API_BASE && primaryUrl !== path) {
      return fetchJsonResponse<T>(path, options);
    }
    throw err;
  }
}

export const api = {
  // Auth
  getBootstrapStatus: () =>
    request<{ hasClaimedAdmin: boolean; hasEnvPasscode: boolean }>('/api/auth/bootstrap-status'),
  claimAdmin: (payload: { name: string; email: string; phone: string; password: string }) =>
    request<{ token: string; user: UserSession }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city?: string;
    address?: string;
  }) =>
    request<{ token: string; user: UserSession }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string; portal?: 'customer' | 'staff' }) =>
    request<{ token: string; user: UserSession }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () =>
    request<{ user: UserSession; addresses: CustomerAddress[]; favoriteIds: number[] }>('/api/auth/me'),

  // Account
  updateProfile: (payload: { name: string; phone: string; city: string; address: string }) =>
    request<{ user: UserSession }>('/api/account/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  addAddress: (payload: Omit<CustomerAddress, 'id'>) =>
    request<{ id: number }>('/api/account/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteAddress: (id: number) =>
    request<{ ok: boolean }>(`/api/account/addresses/${id}`, { method: 'DELETE' }),
  toggleFavorite: (productId: number) =>
    request<{ favoriteIds: number[] }>('/api/account/favorites/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),
  getMyOrders: () => request<{ orders: Order[] }>('/api/account/orders'),
  getMyJoylandBookings: () => request<{ bookings: JoylandBooking[] }>('/api/account/joyland-bookings'),

  // Public storefront
  getProducts: () => request<{ products: Product[] }>('/api/products'),
  getCms: () => request<{ cms: CmsContent }>('/api/cms'),
  getDirectory: () => request<{ shops: MallShop[] }>('/api/directory'),
  getJoyland: () => request<{ ticketPrice: number; rides: JoylandRide[] }>('/api/joyland'),
  bookJoyland: (payload: {
    visitorName: string;
    visitorPhone: string;
    visitorEmail?: string;
    visitDate: string;
    ticketCount: number;
    paymentMethod: PaymentMethod;
  }) =>
    request<{ booking: JoylandBooking }>('/api/joyland/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookupJoylandBooking: (ref: string, phone: string) =>
    request<{ booking: JoylandBooking }>(
      `/api/joyland/bookings/lookup?ref=${encodeURIComponent(ref)}&phone=${encodeURIComponent(phone)}`,
    ),
  submitInquiry: (payload: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }) =>
    request<{ id: number; ok: boolean }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  validateCoupon: (code: string, subtotal: number) =>
    request<{ coupon: Coupon; discountAmount: number }>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  createOrder: (payload: {
    customerName: string;
    customerEmail?: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    postalCode?: string;
    paymentMethod: PaymentMethod;
    couponCode?: string | null;
    notes?: string;
    items: Array<{ productId: number; size: string; color: string; quantity: number }>;
  }) =>
    request<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackOrder: (orderNumber: string, phone: string) =>
    request<{ order: Order }>(
      `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`,
    ),

  // Notifications
  getNotifications: () => request<{ notifications: NotificationItem[] }>('/api/notifications'),
  markNotificationRead: (id: number) =>
    request<{ ok: boolean }>(`/api/notifications/${id}/read`, { method: 'POST' }),
  markAllNotificationsRead: () =>
    request<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' }),

  // Admin
  getDashboard: () => request<{ summary: DashboardSummary }>('/api/admin/dashboard'),
  createProduct: (payload: Partial<Product>) =>
    request<{ product: Product }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateProduct: (id: number, payload: Partial<Product>) =>
    request<{ product: Product }>(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/products/${id}`, { method: 'DELETE' }),
  uploadAdminImage: async (file: File): Promise<{ url: string; filename: string }> => {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Unable to read image file.'));
      reader.readAsDataURL(file);
    });
    return request<{ url: string; filename: string }>('/api/admin/upload-image', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        dataBase64,
      }),
    });
  },
  adjustInventory: (payload: { productId: number; changeType: 'in' | 'out'; quantity: number; note: string }) =>
    request<{ stockQty: number }>('/api/admin/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getStockLogs: () => request<{ logs: StockLog[] }>('/api/admin/inventory/logs'),
  getAdminOrders: () => request<{ orders: Order[] }>('/api/admin/orders'),
  updateOrderStatus: (id: number, payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }) =>
    request<{ order: Order }>(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getCustomers: () => request<{ customers: CustomerRecord[] }>('/api/admin/customers'),
  updateCustomerStatus: (id: number, status: 'active' | 'disabled') =>
    request<{ ok: boolean }>(`/api/admin/customers/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  grantCustomerAdmin: (id: number) =>
    request<{ ok: boolean; staffId: number }>(`/api/admin/customers/${id}/grant-admin`, {
      method: 'POST',
    }),
  getCustomerOrders: (id: number) => request<{ orders: Order[] }>(`/api/admin/customers/${id}/orders`),
  getCoupons: () => request<{ coupons: Coupon[] }>('/api/admin/coupons'),
  createCoupon: (payload: Omit<Coupon, 'id' | 'usedCount'>) =>
    request<{ id: number }>('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteCoupon: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/coupons/${id}`, { method: 'DELETE' }),
  updateCms: (cms: CmsContent) =>
    request<{ cms: CmsContent }>('/api/admin/cms', {
      method: 'PUT',
      body: JSON.stringify(cms),
    }),
  getAdminJoyland: () =>
    request<{ ticketPrice: number; rides: JoylandRide[]; bookings: JoylandBooking[] }>('/api/admin/joyland'),
  updateJoylandPrice: (ticketPrice: number) =>
    request<{ ticketPrice: number }>('/api/admin/joyland/price', {
      method: 'PUT',
      body: JSON.stringify({ ticketPrice }),
    }),
  addJoylandRide: (payload: Omit<JoylandRide, 'id' | 'isActive'>) =>
    request<{ id: number }>('/api/admin/joyland/rides', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteJoylandRide: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/joyland/rides/${id}`, { method: 'DELETE' }),
  updateJoylandBooking: (id: number, bookingStatus: JoylandBooking['bookingStatus']) =>
    request<{ ok: boolean }>(`/api/admin/joyland/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ bookingStatus }),
    }),
  addDirectoryShop: (payload: Omit<MallShop, 'id'>) =>
    request<{ id: number }>('/api/admin/directory', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteDirectoryShop: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/directory/${id}`, { method: 'DELETE' }),
  getInquiries: () => request<{ inquiries: Inquiry[] }>('/api/admin/inquiries'),
  updateInquiryStatus: (id: number, status: Inquiry['status']) =>
    request<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getStaff: () => request<{ staff: StaffMember[] }>('/api/admin/staff'),
  createStaff: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: StaffRole;
    permissions: PermissionKey[];
  }) =>
    request<{ id: number }>('/api/admin/staff', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStaff: (id: number, payload: { role?: StaffRole; permissions?: PermissionKey[]; status?: 'active' | 'disabled' }) =>
    request<{ ok: boolean }>(`/api/admin/staff/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  resetStaffPassword: (id: number, password: string) =>
    request<{ ok: boolean }>(`/api/admin/staff/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  getActivityLogs: () => request<{ logs: ActivityLog[] }>('/api/admin/activity-logs'),
  getReports: (range: 'daily' | 'weekly' | 'monthly') =>
    request<{
      range: string;
      orders: Order[];
      grossSales: number;
      costOfGoods: number;
      estimatedProfit: number;
      paymentSummary: Array<{ method: string; count: number; amount: number }>;
    }>(`/api/admin/reports?range=${range}`),
};
