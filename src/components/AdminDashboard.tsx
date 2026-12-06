import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  ClipboardList,
  Edit3,
  FileText,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Printer,
  Shield,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Users,
  Warehouse,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  ActivityLog,
  CmsContent,
  Coupon,
  CustomerRecord,
  DashboardSummary,
  Inquiry,
  JoylandBooking,
  JoylandRide,
  MallShop,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentStatus,
  PermissionKey,
  Product,
  StaffMember,
  StockLog,
  UserSession,
} from '../types';
import { formatPKR, hasPermission } from '../utils/commerce';
import { InvoiceModal } from './InvoiceModal';
import { AdminImageUploader } from './admin/AdminImageUploader';
import {
  AdminCmsPanel,
  AdminCouponsPanel,
  AdminCustomersPanel,
  AdminDirectoryPanel,
  AdminInventoryPanel,
  AdminJoylandPanel,
  AdminReportsPanel,
  AdminStaffPanel,
} from './admin/AdminSubPanels';

interface AdminDashboardProps {
  user: UserSession | null;
  cms: CmsContent;
  products: Product[];
  shops: MallShop[];
  onAuthenticated: (token: string, user: UserSession) => void;
  onLogout: () => void;
  onRefreshGlobalData: () => void;
  onUpdateCmsGlobal: (c: CmsContent) => void;
  onBackToStorefront: () => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'primemart'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'cms'
  | 'coupons'
  | 'reports'
  | 'staff'
  | 'joyland'
  | 'directory'
  | 'notifications';

export function AdminDashboard({
  user,
  cms,
  products,
  shops,
  onAuthenticated,
  onLogout,
  onRefreshGlobalData,
  onUpdateCmsGlobal,
  onBackToStorefront,
}: AdminDashboardProps) {
  const [bootstrap, setBootstrap] = useState<{ hasClaimedAdmin: boolean; hasEnvPasscode: boolean } | null>(null);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [claimName, setClaimName] = useState('Ch. Moazzam Shahzad');
  const [claimEmail, setClaimEmail] = useState('qadirabadmall@gmail.com');
  const [claimPhone, setClaimPhone] = useState('0310-6123531');
  const [claimPass, setClaimPass] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [joylandAdmin, setJoylandAdmin] = useState<{
    ticketPrice: number;
    rides: JoylandRide[];
    bookings: JoylandBooking[];
  }>({ ticketPrice: 500, rides: [], bookings: [] });

  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Order filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Product Form Modal/Inline state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodSku, setProdSku] = useState('');
  const [prodArticle, setProdArticle] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodNameUr, setProdNameUr] = useState('');
  const [prodCat, setProdCat] = useState("Men's Wear");
  const [prodSubcat, setProdSubcat] = useState('Formal');
  const [prodBrand, setProdBrand] = useState('Riwaj');
  const [prodStoreType, setProdStoreType] = useState<'fashion' | 'prime_mart'>('fashion');
  const [prodPurchase, setProdPurchase] = useState(0);
  const [prodSelling, setProdSelling] = useState(0);
  const [prodDiscount, setProdDiscount] = useState<string>('');
  const [prodSizes, setProdSizes] = useState('S, M, L, XL');
  const [prodColors, setProdColors] = useState('Maroon, Black');
  const [prodStock, setProdStock] = useState(10);
  const [prodImages, setProdImages] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodDescUr, setProdDescUr] = useState('');
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodBestseller, setProdBestseller] = useState(false);
  const [prodNew, setProdNew] = useState(true);

  const isStaff = Boolean(user && user.accountType === 'staff');

  useEffect(() => {
    if (!isStaff) {
      api
        .getBootstrapStatus()
        .then((res) => {
          setBootstrap(res);
          setBootstrapError(null);
        })
        .catch((err) => {
          setBootstrapError(err instanceof Error ? err.message : 'Unable to reach server API.');
        });
    }
  }, [isStaff]);

  const loadAdminModules = async () => {
    if (!user || user.accountType !== 'staff') return;
    try {
      const [dashRes, notifRes] = await Promise.all([api.getDashboard(), api.getNotifications()]);
      setSummary(dashRes.summary);
      setNotifications(notifRes.notifications);

      if (hasPermission(user.role, user.permissions, 'orders')) {
        api.getAdminOrders().then((r) => setOrders(r.orders)).catch(() => {});
      }
      if (hasPermission(user.role, user.permissions, 'customers')) {
        api.getCustomers().then((r) => setCustomers(r.customers)).catch(() => {});
        api.getInquiries().then((r) => setInquiries(r.inquiries)).catch(() => {});
      }
      if (hasPermission(user.role, user.permissions, 'inventory')) {
        api.getStockLogs().then((r) => setStockLogs(r.logs)).catch(() => {});
      }
      if (hasPermission(user.role, user.permissions, 'coupons')) {
        api.getCoupons().then((r) => setCoupons(r.coupons)).catch(() => {});
      }
      if (hasPermission(user.role, user.permissions, 'staff')) {
        api.getStaff().then((r) => setStaff(r.staff)).catch(() => {});
        api.getActivityLogs().then((r) => setActivityLogs(r.logs)).catch(() => {});
      }
      if (hasPermission(user.role, user.permissions, 'joyland')) {
        api.getAdminJoyland().then(setJoylandAdmin).catch(() => {});
      }
      setActionError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load admin workspace data.';
      if (/unauthorized|expired|authentication required|401/i.test(message)) {
        onLogout();
        return;
      }
      setActionError(message);
    }
  };

  useEffect(() => {
    if (isStaff) {
      loadAdminModules();
    }
  }, [isStaff, user?.id]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.claimAdmin({
        name: claimName,
        email: claimEmail,
        phone: claimPhone,
        password: claimPass,
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await api.login({ email: loginEmail, password: loginPass, portal: 'staff' });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid staff credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const openNewProductForm = (storeType: 'fashion' | 'prime_mart') => {
    setEditingProduct(null);
    setProdSku('');
    setProdArticle('');
    setProdName('');
    setProdNameUr('');
    setProdCat(storeType === 'prime_mart' ? 'Grains & Staples' : "Men's Wear");
    setProdSubcat(storeType === 'prime_mart' ? 'Essentials' : 'Formal');
    setProdBrand(storeType === 'prime_mart' ? 'Prime Mart' : 'Riwaj');
    setProdStoreType(storeType);
    setProdPurchase(0);
    setProdSelling(0);
    setProdDiscount('');
    setProdSizes(storeType === 'prime_mart' ? '1 kg' : 'S, M, L, XL');
    setProdColors(storeType === 'prime_mart' ? 'Natural' : 'Maroon, Black');
    setProdStock(20);
    setProdImages('');
    setProdDesc('');
    setProdDescUr('');
    setProdFeatured(false);
    setProdBestseller(false);
    setProdNew(true);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct(p);
    setProdSku(p.sku);
    setProdArticle(p.articleNumber);
    setProdName(p.name);
    setProdNameUr(p.nameUr);
    setProdCat(p.category);
    setProdSubcat(p.subcategory);
    setProdBrand(p.brand);
    setProdStoreType(p.storeType);
    setProdPurchase(p.purchasePrice);
    setProdSelling(p.sellingPrice);
    setProdDiscount(p.discountPrice ? String(p.discountPrice) : '');
    setProdSizes(p.sizes.join(', '));
    setProdColors(p.colors.join(', '));
    setProdStock(p.stockQty);
    setProdImages(p.images.join(', '));
    setProdDesc(p.description);
    setProdDescUr(p.descriptionUr);
    setProdFeatured(p.isFeatured);
    setProdBestseller(p.isBestseller);
    setProdNew(p.isNewArrival);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    const payload: Partial<Product> = {
      sku: prodSku,
      articleNumber: prodArticle || prodSku,
      name: prodName,
      nameUr: prodNameUr,
      category: prodCat,
      subcategory: prodSubcat,
      brand: prodBrand,
      storeType: prodStoreType,
      purchasePrice: Number(prodPurchase),
      sellingPrice: Number(prodSelling),
      discountPrice: prodDiscount ? Number(prodDiscount) : null,
      sizes: prodSizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: prodColors.split(',').map((c) => c.trim()).filter(Boolean),
      stockQty: Number(prodStock),
      images: prodImages.split(',').map((u) => u.trim()).filter(Boolean),
      description: prodDesc,
      descriptionUr: prodDescUr,
      isFeatured: prodFeatured,
      isBestseller: prodBestseller,
      isNewArrival: prodNew,
      isAvailable: true,
    };

    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setShowProductForm(false);
      onRefreshGlobalData();
      loadAdminModules();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  // ---------------- UNAUTHENTICATED STAFF / ADMIN GATE ----------------
  if (!user || user.accountType !== 'staff') {
    const showClaimForm = bootstrap && !bootstrap.hasClaimedAdmin && !bootstrap.hasEnvPasscode;
    return (
      <div className="flex min-h-screen items-center bg-[#FAF8F4] px-4 py-14 text-[#1F1A17]">
        <div className="luxury-light-3d-shadow mx-auto w-full max-w-md border border-[#D8CEBE] bg-white p-8">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-12 w-12 shrink-0 rounded-full border border-[#D8CEBE] bg-white object-contain p-0.5"
            />
            <div>
              <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A1C33]">
                Mall of Qadirabad by Riwaj
              </p>
              <h1 className="font-display mt-1 text-3xl font-semibold text-[#1F1A17]">
                {showClaimForm ? 'Initial Admin Account Setup' : 'Staff & Admin Portal'}
              </h1>
            </div>
          </div>
          <p className="mt-2 text-xs text-[#645A52]">
            {showClaimForm
              ? 'Create the primary Administrator account to initialize role-based access control.'
              : 'Sign in with your authorized staff or administrator credentials.'}
          </p>

          {bootstrapError && (
            <p className="mt-3 border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              API Connection Notice: {bootstrapError}
            </p>
          )}

          {showClaimForm ? (
            <form onSubmit={handleClaimAdmin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="claim-name" className="block text-xs font-semibold text-[#4A423C]">Owner / Admin Name</label>
                <input id="claim-name" required value={claimName} onChange={(e) => setClaimName(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              <div>
                <label htmlFor="claim-email" className="block text-xs font-semibold text-[#4A423C]">Admin Email</label>
                <input id="claim-email" type="email" required value={claimEmail} onChange={(e) => setClaimEmail(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              <div>
                <label htmlFor="claim-phone" className="block text-xs font-semibold text-[#4A423C]">Phone</label>
                <input id="claim-phone" required value={claimPhone} onChange={(e) => setClaimPhone(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              <div>
                <label htmlFor="claim-pass" className="block text-xs font-semibold text-[#4A423C]">Choose Admin Password (8+ chars)</label>
                <input id="claim-pass" type="password" required minLength={8} value={claimPass} onChange={(e) => setClaimPass(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              {authError && <p role="alert" className="text-xs text-red-700">{authError}</p>}
              <button type="submit" disabled={authLoading} className="h-12 w-full bg-[#7A1C33] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]">
                {authLoading ? 'Claiming...' : 'Claim Primary Admin Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStaffLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="staff-email" className="block text-xs font-semibold text-[#4A423C]">Staff Email</label>
                <input id="staff-email" type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              <div>
                <label htmlFor="staff-pass" className="block text-xs font-semibold text-[#4A423C]">Password</label>
                <input id="staff-pass" type="password" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className="mt-1 h-11 w-full border border-[#D8CEBE] bg-[#FAF8F4] px-3 text-sm text-[#1F1A17]" />
              </div>
              {authError && <p role="alert" className="text-xs text-red-700">{authError}</p>}
              <button type="submit" disabled={authLoading} className="h-12 w-full bg-[#7A1C33] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#92243F]">
                {authLoading ? 'Signing In...' : 'Enter Management Console'}
              </button>
            </form>
          )}

          <button type="button" onClick={onBackToStorefront} className="mt-5 w-full text-center text-xs font-medium text-[#645A52] hover:text-[#7A1C33]">
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  // ---------------- AUTHORIZED ADMIN CONSOLE ----------------
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; perm?: PermissionKey }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Fashion Products', icon: ShoppingBag, perm: 'products' },
    { id: 'primemart', label: 'Prime Mart', icon: Package, perm: 'primemart' },
    { id: 'orders', label: 'Orders & Invoices', icon: ClipboardList, perm: 'orders' },
    { id: 'customers', label: 'Customers & Inbox', icon: Users, perm: 'customers' },
    { id: 'inventory', label: 'Inventory', icon: Warehouse, perm: 'inventory' },
    { id: 'cms', label: 'Website CMS', icon: Edit3, perm: 'cms' },
    { id: 'coupons', label: 'Coupons', icon: Tag, perm: 'coupons' },
    { id: 'reports', label: 'Reports & Accounts', icon: BarChart3, perm: 'reports' },
    { id: 'joyland', label: 'Joyland Park', icon: Sparkles, perm: 'joyland' },
    { id: 'directory', label: 'Mall Directory', icon: Building2, perm: 'directory' },
    { id: 'staff', label: 'Staff & Roles', icon: Shield, perm: 'staff' },
    { id: 'notifications', label: `Notifications (${unreadNotifs})`, icon: Bell, perm: 'notifications' },
  ];

  const visibleNav = navItems.filter(
    (item) => !item.perm || hasPermission(user.role, user.permissions, item.perm),
  );

  const visibleProducts = products.filter((p) =>
    activeTab === 'primemart' ? p.storeType === 'prime_mart' : p.storeType === 'fashion',
  );

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'All' && o.orderStatus !== orderStatusFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.trim().toLowerCase();
      return `${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.city}`.toLowerCase().includes(q);
    }
    return true;
  });

  const maxRev = Math.max(1, ...(summary?.salesSeries.map((s) => s.revenue) ?? [1]));

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1F1A17]">
      <div className="flex flex-col lg:flex-row">
        {/* Light Luxury Sidebar */}
        <aside className="no-print w-full shrink-0 border-b border-[#E6DFD3] bg-white text-[#1F1A17] lg:min-h-screen lg:w-64 lg:border-r lg:border-b-0">
          <div className="flex items-center gap-3 border-b border-[#E6DFD3] p-5">
            <img
              src="/assets/aistudio/Mall1_b5aaafad.png"
              alt="Mall of Qadirabad Logo"
              className="h-10 w-10 shrink-0 rounded-full border border-[#D8CEBE] bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="font-royal truncate text-base font-bold tracking-[0.06em] text-[#7A1C33]">Mall of Qadirabad</p>
              <p className="mt-0.5 truncate text-xs text-[#645A52]">
                {user.name} · <span className="uppercase">{user.role?.replace('_', ' ')}</span>
              </p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-1 p-3 lg:flex-col">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium transition ${
                    activeTab === item.id
                      ? 'bg-[#7A1C33] text-white'
                      : 'text-[#4A423C] hover:bg-[#F3EFE7] hover:text-[#7A1C33]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="border-t border-[#E6DFD3] p-4 space-y-2">
            <button type="button" onClick={onBackToStorefront} className="w-full border border-[#D8CEBE] bg-[#FAF8F4] py-2 text-xs font-medium text-[#1F1A17] hover:border-[#7A1C33] hover:text-[#7A1C33]">
              View Storefront
            </button>
            <button type="button" onClick={onLogout} className="flex w-full items-center justify-center gap-1.5 border border-red-200 bg-red-50 py-2 text-xs font-medium text-red-800 hover:bg-red-100">
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 p-4 sm:p-8">
          {/* Top Bar with Notification Bell */}
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
            <div>
              <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A1C33]">Management Console</p>
              <h1 className="font-display text-3xl font-semibold capitalize">
                {visibleNav.find((n) => n.id === activeTab)?.label ?? 'Dashboard'}
              </h1>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifDropdownOpen((v) => !v)}
                aria-label="Toggle admin notifications"
                className="relative inline-flex h-10 items-center gap-2 border border-stone-300 bg-white px-4 text-xs font-semibold hover:border-[#7A1C33]"
              >
                <Bell className="h-4 w-4 text-[#7A1C33]" />
                <span>Alerts</span>
                <span className="font-mono-tabular bg-[#7A1C33] px-1.5 py-0.5 text-[11px] text-white">
                  {unreadNotifs}
                </span>
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 z-30 mt-2 w-80 border border-stone-300 bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                    <span className="text-xs font-bold uppercase">Recent Alerts</span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.markAllNotificationsRead();
                          loadAdminModules();
                        } catch (err) {
                          setActionError(err instanceof Error ? err.message : 'Unable to mark notifications read.');
                        }
                      }}
                      className="text-xs font-semibold text-[#7A1C33] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-64 divide-y divide-stone-100 overflow-y-auto text-xs">
                    {notifications.slice(0, 8).map((n) => (
                      <div key={n.id} className="py-2">
                        <p className={`font-semibold ${n.isRead ? 'text-stone-600' : 'text-[#7A1C33]'}`}>{n.title}</p>
                        <p className="text-stone-500">{n.message}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifDropdownOpen(false);
                      setActiveTab('notifications');
                    }}
                    className="mt-3 w-full border border-stone-300 py-1.5 text-xs font-semibold hover:bg-stone-50"
                  >
                    View All Notifications
                  </button>
                </div>
              )}
            </div>
          </div>

          {actionError && (
            <div role="alert" className="no-print mb-5 flex items-center justify-between border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="ml-4 font-bold uppercase text-red-700 hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && summary && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Sales (incl. Joyland)', val: formatPKR(summary.totalSales) },
                  { label: "Today's Sales", val: formatPKR(summary.todaySales) },
                  { label: 'Monthly Sales', val: formatPKR(summary.monthlySales) },
                  { label: 'Total Orders', val: `${summary.totalOrders} (${summary.pendingOrders} Pending)` },
                  { label: 'Delivered Orders', val: String(summary.deliveredOrders) },
                  { label: 'Registered Customers', val: String(summary.totalCustomers) },
                  { label: 'Active Products', val: String(summary.totalProducts) },
                  { label: 'Low Stock Alerts', val: String(summary.lowStockProducts) },
                ].map((kpi) => (
                  <div key={kpi.label} className="border border-stone-200 bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-stone-500">{kpi.label}</p>
                    <p className="font-mono-tabular mt-2 text-2xl font-bold text-[#1F1A17]">{kpi.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Revenue Bar Chart */}
                <div className="border border-stone-200 bg-white p-6 lg:col-span-7">
                  <h2 className="font-display text-xl font-bold">14-Day Sales Trend</h2>
                  {summary.salesSeries.length === 0 ? (
                    <p className="mt-4 text-xs text-stone-500">Orders placed today will appear in this trend chart.</p>
                  ) : (
                    <div className="mt-6 flex h-52 items-end gap-4 border-b border-stone-200 pb-2">
                      {summary.salesSeries.map((pt) => {
                        const barPx = Math.max(16, Math.round((pt.revenue / maxRev) * 140));
                        return (
                          <div key={pt.date} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                            <span className="font-mono-tabular text-[11px] font-medium text-stone-600">{formatPKR(pt.revenue)}</span>
                            <div
                              style={{ height: `${barPx}px` }}
                              className="w-full max-w-[44px] bg-[#7A1C33] transition-all hover:bg-[#92243F]"
                              title={`${pt.date}: ${formatPKR(pt.revenue)}`}
                            />
                            <span className="font-mono-tabular text-[11px] text-stone-500">{pt.date.slice(5)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recent Activities */}
                <div className="border border-stone-200 bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-xl font-bold">Recent Activities</h2>
                  <div className="mt-3 divide-y divide-stone-100 text-xs">
                    {summary.recentActivities.slice(0, 8).map((act) => (
                      <div key={act.id} className="py-2.5">
                        <p className="font-semibold text-[#1F1A17]">{act.action} — {act.actorName}</p>
                        <p className="text-stone-500">{act.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PRODUCTS / PRIME MART */}
          {(activeTab === 'products' || activeTab === 'primemart') && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-600">
                  Managing {visibleProducts.length} {activeTab === 'primemart' ? 'Prime Mart' : 'Fashion'} products
                </p>
                <button
                  type="button"
                  onClick={() => openNewProductForm(activeTab === 'primemart' ? 'prime_mart' : 'fashion')}
                  className="inline-flex items-center gap-2 bg-[#7A1C33] px-4 py-2.5 text-xs font-bold uppercase text-white"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>

              {showProductForm && (
                <form onSubmit={handleSaveProduct} className="space-y-4 border border-[#B88B38] bg-white p-6">
                  <h3 className="font-display text-2xl font-bold">
                    {editingProduct ? `Edit ${editingProduct.name}` : 'New Product'}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input required placeholder="SKU (e.g. MQ-MN-105)" value={prodSku} onChange={(e) => setProdSku(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input placeholder="Article #" value={prodArticle} onChange={(e) => setProdArticle(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input required placeholder="Brand" value={prodBrand} onChange={(e) => setProdBrand(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input required placeholder="Product Name (English)" value={prodName} onChange={(e) => setProdName(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs sm:col-span-2" />
                    <input placeholder="Product Name (Urdu)" value={prodNameUr} onChange={(e) => setProdNameUr(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input required placeholder="Category" value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input placeholder="Subcategory" value={prodSubcat} onChange={(e) => setProdSubcat(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <select value={prodStoreType} onChange={(e) => setProdStoreType(e.target.value as 'fashion' | 'prime_mart')} className="h-10 border border-stone-300 px-2 text-xs">
                      <option value="fashion">Fashion Store</option>
                      <option value="prime_mart">Prime Mart</option>
                    </select>
                    <input type="number" min={0} placeholder="Purchase Price PKR" value={prodPurchase} onChange={(e) => setProdPurchase(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
                    <input required type="number" min={1} placeholder="Selling Price PKR" value={prodSelling} onChange={(e) => setProdSelling(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
                    <input type="number" min={0} placeholder="Discount Price (optional)" value={prodDiscount} onChange={(e) => setProdDiscount(e.target.value)} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
                    <input placeholder="Sizes (comma separated)" value={prodSizes} onChange={(e) => setProdSizes(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input placeholder="Colors (comma separated)" value={prodColors} onChange={(e) => setProdColors(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
                    <input type="number" min={0} placeholder="Stock Qty" value={prodStock} onChange={(e) => setProdStock(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
                    <div className="sm:col-span-3 space-y-2">
                      <AdminImageUploader
                        label="Product Images"
                        multiple
                        values={prodImages.split(',').map((u) => u.trim()).filter(Boolean)}
                        onChange={(urls) => setProdImages(urls.join(', '))}
                      />
                      <input placeholder="Image URLs (comma separated)" value={prodImages} onChange={(e) => setProdImages(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
                    </div>
                    <textarea rows={3} placeholder="Product description (English)" value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} className="border border-stone-300 p-2 text-xs sm:col-span-3" />
                    <textarea rows={2} placeholder="Product description (Urdu)" value={prodDescUr} onChange={(e) => setProdDescUr(e.target.value)} className="border border-stone-300 p-2 text-xs sm:col-span-3" />
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={prodFeatured} onChange={(e) => setProdFeatured(e.target.checked)} /> Featured</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={prodBestseller} onChange={(e) => setProdBestseller(e.target.checked)} /> Bestseller</label>
                    <label className="flex items-center gap-1.5"><input type="checkbox" checked={prodNew} onChange={(e) => setProdNew(e.target.checked)} /> New Arrival</label>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="bg-[#7A1C33] px-5 py-2 text-xs font-bold uppercase text-white hover:bg-[#92243F]">Save Product</button>
                    <button type="button" onClick={() => setShowProductForm(false)} className="border border-stone-300 px-5 py-2 text-xs">Cancel</button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-stone-200 bg-white p-4">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 uppercase text-stone-500">
                      <th className="py-2">SKU</th>
                      <th className="py-2">Product</th>
                      <th className="py-2">Category</th>
                      <th className="py-2 text-right">Price</th>
                      <th className="py-2 text-right">Stock</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {visibleProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="font-mono-tabular py-2.5">{p.sku}</td>
                        <td className="py-2.5 font-semibold">{p.name}</td>
                        <td className="py-2.5">{p.category}</td>
                        <td className="font-mono-tabular py-2.5 text-right">{formatPKR(p.discountPrice ?? p.sellingPrice)}</td>
                        <td className={`font-mono-tabular py-2.5 text-right font-bold ${p.stockQty <= p.lowStockThreshold ? 'text-red-700' : ''}`}>
                          {p.stockQty}
                        </td>
                        <td className="py-2.5 text-right space-x-3">
                          <button type="button" onClick={() => openEditProductForm(p)} className="font-semibold text-[#7A1C33] hover:underline">Edit</button>
                          <button
                            type="button"
                            onClick={async () => {
                              setActionError(null);
                              try {
                                await api.deleteProduct(p.id);
                                onRefreshGlobalData();
                                loadAdminModules();
                              } catch (err) {
                                setActionError(err instanceof Error ? err.message : 'Unable to delete product.');
                              }
                            }}
                            aria-label={`Delete ${p.name}`}
                            className="text-stone-400 hover:text-red-700"
                          >
                            <Trash2 className="inline h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <input
                  placeholder="Search order #, customer, phone..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="h-10 min-w-[240px] flex-1 border border-stone-300 bg-white px-3 text-xs"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="h-10 border border-stone-300 bg-white px-3 text-xs"
                >
                  <option value="All">All Statuses</option>
                  {['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned'].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto border border-stone-200 bg-white p-4">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 uppercase text-stone-500">
                      <th className="py-2">Order #</th>
                      <th className="py-2">Customer</th>
                      <th className="py-2">Payment</th>
                      <th className="py-2">Order Status</th>
                      <th className="py-2 text-right">Total</th>
                      <th className="py-2 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="font-mono-tabular py-3 font-bold text-[#7A1C33]">{o.orderNumber}</td>
                        <td className="py-3">{o.customerName}<br /><span className="text-stone-500">{o.customerPhone} · {o.city}</span></td>
                        <td className="py-3">
                          <span className="block font-medium">{o.paymentMethod}</span>
                          <select
                            aria-label={`Payment status for ${o.orderNumber}`}
                            value={o.paymentStatus}
                            onChange={async (e) => {
                              setActionError(null);
                              try {
                                await api.updateOrderStatus(o.id, { paymentStatus: e.target.value as PaymentStatus });
                                loadAdminModules();
                              } catch (err) {
                                setActionError(err instanceof Error ? err.message : 'Unable to update payment status.');
                              }
                            }}
                            className="mt-1 border border-stone-300 px-1.5 py-0.5 text-[11px]"
                          >
                            {['Unpaid', 'Pending Verification', 'Paid', 'Refunded'].map((ps) => (
                              <option key={ps} value={ps}>{ps}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3">
                          <select
                            aria-label={`Order status for ${o.orderNumber}`}
                            value={o.orderStatus}
                            onChange={async (e) => {
                              setActionError(null);
                              try {
                                await api.updateOrderStatus(o.id, { orderStatus: e.target.value as OrderStatus });
                                loadAdminModules();
                                onRefreshGlobalData();
                              } catch (err) {
                                setActionError(err instanceof Error ? err.message : 'Unable to update order status.');
                              }
                            }}
                            className="h-8 border border-stone-300 px-2 text-xs font-semibold"
                          >
                            {['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled', 'Returned'].map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="font-mono-tabular py-3 text-right font-bold">{formatPKR(o.totalAmount)}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(o)}
                            className="inline-flex items-center gap-1 border border-[#7A1C33] px-2.5 py-1 text-xs font-semibold text-[#7A1C33]"
                          >
                            <Printer className="h-3 w-3" /> Print
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <AdminInventoryPanel
              products={products}
              stockLogs={stockLogs}
              onRefresh={() => {
                onRefreshGlobalData();
                loadAdminModules();
              }}
            />
          )}

          {activeTab === 'customers' && (
            <AdminCustomersPanel
              customers={customers}
              inquiries={inquiries}
              canGrantAdmin={hasPermission(user.role, user.permissions, 'staff')}
              onRefresh={loadAdminModules}
            />
          )}

          {activeTab === 'coupons' && (
            <AdminCouponsPanel coupons={coupons} onRefresh={loadAdminModules} />
          )}

          {activeTab === 'cms' && (
            <AdminCmsPanel
              cms={cms}
              onSaved={(next) => {
                onUpdateCmsGlobal(next);
                loadAdminModules();
              }}
            />
          )}

          {activeTab === 'reports' && <AdminReportsPanel />}

          {activeTab === 'staff' && (
            <AdminStaffPanel staff={staff} activityLogs={activityLogs} onRefresh={loadAdminModules} />
          )}

          {activeTab === 'joyland' && (
            <AdminJoylandPanel
              ticketPrice={joylandAdmin.ticketPrice}
              rides={joylandAdmin.rides}
              bookings={joylandAdmin.bookings}
              cms={cms}
              onUpdateCms={async (next) => {
                const res = await api.updateCms(next);
                onUpdateCmsGlobal(res.cms);
                onRefreshGlobalData();
              }}
              onRefresh={() => {
                onRefreshGlobalData();
                loadAdminModules();
              }}
            />
          )}

          {activeTab === 'directory' && (
            <AdminDirectoryPanel shops={shops} onRefresh={onRefreshGlobalData} />
          )}

          {activeTab === 'notifications' && (
            <div className="border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <h2 className="font-display text-2xl font-bold">Notification History</h2>
                <button
                  type="button"
                  onClick={async () => {
                    await api.markAllNotificationsRead();
                    loadAdminModules();
                  }}
                  className="bg-[#7A1C33] px-4 py-2 text-xs font-semibold text-white"
                >
                  Mark All Read
                </button>
              </div>
              <div className="mt-4 divide-y divide-stone-100 text-xs">
                {notifications.map((n) => (
                  <div key={n.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className={`text-sm font-bold ${n.isRead ? 'text-stone-700' : 'text-[#7A1C33]'}`}>
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-stone-600">{n.message}</p>
                      <p className="font-mono-tabular mt-1 text-[11px] text-stone-400">
                        <FileText className="mr-1 inline h-3 w-3" />
                        {n.type} · {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.markNotificationRead(n.id);
                          loadAdminModules();
                        }}
                        className="shrink-0 border border-[#7A1C33] px-3 py-1 font-semibold text-[#7A1C33]"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}
