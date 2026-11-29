import { useEffect, useState } from 'react';
import { Bell, Heart, LogOut, MapPin, Package, Plus, Sparkles, Trash2, User } from 'lucide-react';
import { api } from '../api/client';
import type {
  CustomerAddress,
  JoylandBooking,
  Language,
  NotificationItem,
  Order,
  PageRoute,
  Product,
  UserSession,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatPKR } from '../utils/commerce';
import { InvoiceModal } from './InvoiceModal';
import { ProductCard } from './ProductCard';

interface AuthViewProps {
  lang: Language;
  onAuthenticated: (token: string, user: UserSession) => void;
  onNavigate: (route: PageRoute) => void;
}

export function AuthView({ lang, onAuthenticated, onNavigate }: AuthViewProps) {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Qadirabad');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password, portal: 'customer' });
        onAuthenticated(res.token, res.user);
        onNavigate(res.user.accountType === 'staff' ? 'admin' : 'account');
      } else {
        const res = await api.register({ name, email, phone, password, city, address });
        onAuthenticated(res.token, res.user);
        onNavigate('account');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="luxury-3d-shadow border border-stone-200 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">
          {t.brandName} · Member Access
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold text-[#111114]">
          {mode === 'login' ? t.loginTitle : t.registerTitle}
        </h1>

        <div className="mt-5 grid grid-cols-2 border border-stone-300 bg-[#FAF8F5] p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2 text-xs font-semibold transition ${
              mode === 'login' ? 'bg-[#4A0E17] text-white' : 'text-stone-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2 text-xs font-semibold transition ${
              mode === 'register' ? 'bg-[#4A0E17] text-white' : 'text-stone-600'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-stone-600">Full Name *</label>
                <input
                  id="auth-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-phone" className="block text-xs font-semibold text-stone-600">Phone *</label>
                  <input
                    id="auth-phone"
                    required
                    placeholder="03XX-XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-city" className="block text-xs font-semibold text-stone-600">City</label>
                  <input
                    id="auth-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="auth-address" className="block text-xs font-semibold text-stone-600">Delivery Address</label>
                <input
                  id="auth-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-stone-600">Email Address *</label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-stone-600">Password *</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm outline-none focus:border-[#4A0E17]"
            />
          </div>

          {error && (
            <p role="alert" className="border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full bg-[#4A0E17] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#631420] disabled:opacity-50"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 border-t border-stone-200 pt-4 text-center">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="text-xs font-semibold text-[#4A0E17] hover:underline"
          >
            Staff or Management? Open Admin Portal
          </button>
        </div>
      </div>
    </div>
  );
}

interface AccountViewProps {
  user: UserSession;
  products: Product[];
  favoriteIds: number[];
  lang: Language;
  onUserUpdate: (u: UserSession) => void;
  onToggleFavorite: (id: number) => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onLogout: () => void;
}

export function AccountView({
  user,
  products,
  favoriteIds,
  lang,
  onUserUpdate,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
  onLogout,
}: AccountViewProps) {
  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses' | 'favorites' | 'joyland' | 'notifications'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [bookings, setBookings] = useState<JoylandBooking[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city ?? '');
  const [address, setAddress] = useState(user.address ?? '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('Qadirabad');
  const [newAddrPostal, setNewAddrPostal] = useState('50490');

  const loadAccountData = async () => {
    try {
      const [meRes, ordRes, joyRes, notifRes] = await Promise.all([
        api.getMe(),
        api.getMyOrders(),
        api.getMyJoylandBookings(),
        api.getNotifications(),
      ]);
      setAddresses(meRes.addresses);
      setOrders(ordRes.orders);
      setBookings(joyRes.bookings);
      setNotifications(notifRes.notifications);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    loadAccountData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await api.updateProfile({ name, phone, city, address });
    onUserUpdate(res.user);
    setProfileMsg('Profile updated successfully.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLine.trim()) return;
    await api.addAddress({
      label: newAddrLabel,
      recipientName: user.name,
      phone: user.phone,
      city: newAddrCity,
      addressLine: newAddrLine,
      postalCode: newAddrPostal,
      isDefault: addresses.length === 0,
    });
    setNewAddrLine('');
    loadAccountData();
  };

  const handleDeleteAddress = async (id: number) => {
    await api.deleteAddress(id);
    loadAccountData();
  };

  const favProducts = products.filter((p) => favoriteIds.includes(p.id));
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">Customer Account</p>
          <h1 className="font-display mt-1 text-4xl font-bold text-[#111114]">{user.name}</h1>
          <p className="text-xs text-stone-500">{user.email} · {user.phone}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:border-[#4A0E17] hover:text-[#4A0E17]"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'favorites', label: `Saved Items (${favProducts.length})`, icon: Heart },
            { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
            { id: 'joyland', label: `Joyland (${bookings.length})`, icon: Sparkles },
            { id: 'notifications', label: `Alerts (${unreadCount})`, icon: Bell },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-[#4A0E17] text-white'
                  : 'border border-stone-300 bg-white text-[#111114] hover:border-[#4A0E17]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="border border-stone-200 bg-white p-8 text-center text-sm text-stone-600">
                You have not placed any orders yet.
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="border border-stone-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <p className="font-mono-tabular text-sm font-bold text-[#4A0E17]">{o.orderNumber}</p>
                      <p className="text-xs text-stone-500">{new Date(o.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-semibold text-stone-700">{o.orderStatus}</span>
                      <span className="font-mono-tabular text-sm font-bold">{formatPKR(o.totalAmount)}</span>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(o)}
                        className="border border-[#4A0E17] px-3 py-1.5 text-xs font-semibold text-[#4A0E17] hover:bg-[#4A0E17] hover:text-white"
                      >
                        Invoice
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-stone-600">
                    {o.items.map((it, i) => (
                      <span key={i} className="mr-4">
                        {it.productName} ({it.size}) × {it.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'favorites' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favProducts.length === 0 ? (
              <p className="text-sm text-stone-600">No favourite products saved yet.</p>
            ) : (
              favProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  lang={lang}
                  isFavorite={true}
                  onToggleFavorite={onToggleFavorite}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {addresses.map((a) => (
                <div key={a.id} className="flex items-start justify-between border border-stone-200 bg-white p-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4A0E17]">{a.label}</p>
                    <p className="mt-1 text-sm font-semibold">{a.recipientName} · {a.phone}</p>
                    <p className="text-xs text-stone-600">{a.addressLine}, {a.city} {a.postalCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a.id)}
                    aria-label="Delete address"
                    className="text-stone-400 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddAddress} className="border border-stone-200 bg-white p-5 lg:col-span-5">
              <h2 className="font-display text-xl font-bold">Add Delivery Address</h2>
              <div className="mt-4 space-y-3">
                <input
                  value={newAddrLabel}
                  onChange={(e) => setNewAddrLabel(e.target.value)}
                  placeholder="Label (Home, Office)"
                  className="h-10 w-full border border-stone-300 px-3 text-sm"
                />
                <input
                  required
                  value={newAddrLine}
                  onChange={(e) => setNewAddrLine(e.target.value)}
                  placeholder="Street Address *"
                  className="h-10 w-full border border-stone-300 px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={newAddrCity}
                    onChange={(e) => setNewAddrCity(e.target.value)}
                    placeholder="City"
                    className="h-10 border border-stone-300 px-3 text-sm"
                  />
                  <input
                    value={newAddrPostal}
                    onChange={(e) => setNewAddrPostal(e.target.value)}
                    placeholder="Postal Code"
                    className="h-10 border border-stone-300 px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#4A0E17] text-xs font-bold uppercase text-white"
                >
                  <Plus className="h-4 w-4" /> Save Address
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === 'joyland' && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <p className="text-sm text-stone-600">No Joyland Park bookings yet.</p>
            ) : (
              bookings.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between border border-stone-200 bg-white p-4">
                  <div>
                    <p className="font-mono-tabular text-sm font-bold text-[#4A0E17]">{b.bookingRef}</p>
                    <p className="text-xs text-stone-600">Visit Date: {b.visitDate} · {b.ticketCount} Tickets</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-tabular font-bold">{formatPKR(b.totalAmount)}</p>
                    <p className="text-xs text-emerald-700">{b.bookingStatus}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  await api.markAllNotificationsRead();
                  loadAccountData();
                }}
                className="text-xs font-semibold text-[#4A0E17] hover:underline"
              >
                Mark all as read
              </button>
            </div>
            {notifications.map((n) => (
              <div key={n.id} className={`border p-4 ${n.isRead ? 'border-stone-200 bg-white' : 'border-[#C8A24E] bg-[#FAF8F5]'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#111114]">{n.title}</p>
                    <p className="mt-0.5 text-xs text-stone-600">{n.message}</p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.markNotificationRead(n.id);
                        loadAccountData();
                      }}
                      className="text-xs font-semibold text-[#4A0E17] hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-lg border border-stone-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold">Personal Details</h2>
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-stone-600">Name</label>
              <input id="prof-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold text-stone-600">Phone</label>
              <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-xs font-semibold text-stone-600">City</label>
              <input id="prof-city" value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="prof-addr" className="block text-xs font-semibold text-stone-600">Primary Address</label>
              <input id="prof-addr" value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 h-11 w-full border border-stone-300 px-3 text-sm" />
            </div>
            {profileMsg && <p className="text-xs font-semibold text-emerald-700">{profileMsg}</p>}
            <button type="submit" className="h-11 bg-[#4A0E17] px-6 text-xs font-bold uppercase tracking-wider text-white">
              Save Changes
            </button>
          </form>
        )}
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}
