import { useEffect, useState } from 'react';
import { Download, Printer, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import type {
  ActivityLog,
  CmsContent,
  Coupon,
  CustomerRecord,
  Inquiry,
  JoylandBooking,
  JoylandRide,
  MallShop,
  Order,
  PermissionKey,
  Product,
  StaffMember,
  StaffRole,
  StockLog,
} from '../../types';
import { DEFAULT_ROLE_PERMISSIONS, formatPKR } from '../../utils/commerce';
import { AdminImageUploader } from './AdminImageUploader';

// ---------------- INVENTORY PANEL ----------------
export function AdminInventoryPanel({
  products,
  stockLogs,
  onRefresh,
}: {
  products: Product[];
  stockLogs: StockLog[];
  onRefresh: () => void;
}) {
  const [selectedProductId, setSelectedProductId] = useState<number>(products[0]?.id ?? 0);
  const [changeType, setChangeType] = useState<'in' | 'out'>('in');
  const [quantity, setQuantity] = useState(5);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (products.length > 0 && !products.some((p) => p.id === selectedProductId)) {
      setSelectedProductId(products[0].id);
    }
  }, [products, selectedProductId]);

  const lowStock = products.filter((p) => p.stockQty <= p.lowStockThreshold);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    try {
      await api.adjustInventory({ productId: selectedProductId, changeType, quantity, note });
      setNote('');
      setMsg('Stock level updated and logged.');
      onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to adjust stock.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleAdjust} className="border border-stone-200 bg-white p-5 lg:col-span-5">
          <h3 className="font-display text-xl font-bold">Stock In / Stock Out</h3>
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="inv-prod" className="block text-xs font-semibold text-stone-600">Product</label>
              <select
                id="inv-prod"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
                className="mt-1 h-10 w-full border border-stone-300 px-2 text-xs"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name} (Stock: {p.stockQty})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="inv-type" className="block text-xs font-semibold text-stone-600">Movement</label>
                <select
                  id="inv-type"
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value as 'in' | 'out')}
                  className="mt-1 h-10 w-full border border-stone-300 px-2 text-xs"
                >
                  <option value="in">Stock In (+)</option>
                  <option value="out">Stock Out (-)</option>
                </select>
              </div>
              <div>
                <label htmlFor="inv-qty" className="block text-xs font-semibold text-stone-600">Quantity</label>
                <input
                  id="inv-qty"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="font-mono-tabular mt-1 h-10 w-full border border-stone-300 px-3 text-xs"
                />
              </div>
            </div>
            <input
              placeholder="Reference note (e.g. Supplier shipment #42)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 w-full border border-stone-300 px-3 text-xs"
            />
            {msg && <p className="text-xs font-semibold text-emerald-700">{msg}</p>}
            {err && <p role="alert" className="text-xs font-semibold text-red-700">{err}</p>}
            <button type="submit" className="h-10 w-full bg-[#7A1C33] text-xs font-bold uppercase text-white">
              Apply Stock Movement
            </button>
          </div>
        </form>

        <div className="border border-stone-200 bg-white p-5 lg:col-span-7">
          <h3 className="font-display text-xl font-bold text-[#7A1C33]">
            Low Stock Alerts ({lowStock.length})
          </h3>
          <div className="mt-3 divide-y divide-stone-100 text-xs">
            {lowStock.length === 0 ? (
              <p className="py-4 text-stone-500">All products are above threshold.</p>
            ) : (
              lowStock.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-[#1F1A17]">{p.name}</p>
                    <p className="font-mono-tabular text-stone-500">{p.sku} · Threshold: {p.lowStockThreshold}</p>
                  </div>
                  <span className="font-mono-tabular font-bold text-red-700">{p.stockQty} left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="border border-stone-200 bg-white p-5">
        <h3 className="font-display text-xl font-bold">Stock Movement History</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase">
                <th className="py-2">Date</th>
                <th className="py-2">SKU</th>
                <th className="py-2">Product</th>
                <th className="py-2">Type</th>
                <th className="py-2 text-right">Change</th>
                <th className="py-2 text-right">Balance</th>
                <th className="py-2">Actor / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {stockLogs.slice(0, 25).map((log) => (
                <tr key={log.id}>
                  <td className="font-mono-tabular py-2">{new Date(log.createdAt).toLocaleDateString()}</td>
                  <td className="font-mono-tabular py-2">{log.sku}</td>
                  <td className="py-2 font-medium">{log.productName}</td>
                  <td className="py-2 uppercase">{log.changeType}</td>
                  <td className={`font-mono-tabular py-2 text-right font-bold ${log.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {log.quantityChange > 0 ? `+${log.quantityChange}` : log.quantityChange}
                  </td>
                  <td className="font-mono-tabular py-2 text-right">{log.balanceAfter}</td>
                  <td className="py-2 text-stone-600">{log.actorName} · {log.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------- CUSTOMERS & INQUIRIES PANEL ----------------
export function AdminCustomersPanel({
  customers,
  inquiries,
  canGrantAdmin = false,
  onRefresh,
}: {
  customers: CustomerRecord[];
  inquiries: Inquiry[];
  canGrantAdmin?: boolean;
  onRefresh: () => void;
}) {
  const [selectedOrders, setSelectedOrders] = useState<Order[] | null>(null);
  const [selectedName, setSelectedName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const viewHistory = async (c: CustomerRecord) => {
    setErrMsg(null);
    try {
      const res = await api.getCustomerOrders(c.id);
      setSelectedName(c.name);
      setSelectedOrders(res.orders);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to load customer order history.');
    }
  };

  const handleGrantAdmin = async (c: CustomerRecord) => {
    setErrMsg(null);
    setStatusMsg(null);
    setBusyId(c.id);
    try {
      await api.grantCustomerAdmin(c.id);
      setStatusMsg(`Admin access granted to ${c.name} (${c.email}). They can now sign in at /admin and manage roles under Staff & Roles.`);
      onRefresh();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unable to grant admin access.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border border-stone-200 bg-white p-5">
        <h3 className="font-display text-xl font-bold">Registered Customers ({customers.length})</h3>
        {statusMsg && <p className="mt-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">{statusMsg}</p>}
        {errMsg && <p role="alert" className="mt-2 border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">{errMsg}</p>}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 uppercase text-stone-500">
                <th className="py-2 pr-3">Customer</th>
                <th className="px-3 py-2">Contact</th>
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2 text-right">Orders</th>
                <th className="px-3 py-2 text-right">Total Spent</th>
                <th className="px-3 py-2">Status</th>
                <th className="py-2 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3 font-semibold">{c.name}</td>
                  <td className="px-3 py-2.5">{c.email}<br /><span className="font-mono-tabular text-stone-500">{c.phone}</span></td>
                  <td className="px-3 py-2.5">{c.city}</td>
                  <td className="font-mono-tabular px-3 py-2.5 text-right">{c.orderCount}</td>
                  <td className="font-mono-tabular px-3 py-2.5 text-right font-semibold">{formatPKR(c.totalSpent)}</td>
                  <td className="px-3 py-2.5 uppercase">{c.status}</td>
                  <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                    {canGrantAdmin && (
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleGrantAdmin(c)}
                        aria-label={`Make ${c.name} Admin`}
                        className="bg-[#7A1C33] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#92243F] disabled:opacity-50"
                      >
                        {busyId === c.id ? 'Granting...' : 'Admin'}
                      </button>
                    )}
                    <button type="button" onClick={() => viewHistory(c)} className="text-[#7A1C33] font-semibold hover:underline">
                      History
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setErrMsg(null);
                        try {
                          await api.updateCustomerStatus(c.id, c.status === 'active' ? 'disabled' : 'active');
                          onRefresh();
                        } catch (err) {
                          setErrMsg(err instanceof Error ? err.message : 'Unable to update customer status.');
                        }
                      }}
                      className="text-stone-600 hover:underline"
                    >
                      {c.status === 'active' ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrders && (
        <div className="border border-[#B88B38] bg-white p-5">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-lg font-bold">Order History: {selectedName}</h4>
            <button type="button" onClick={() => setSelectedOrders(null)} className="text-xs font-semibold text-stone-500">Close</button>
          </div>
          {selectedOrders.length === 0 ? (
            <p className="mt-2 text-xs text-stone-500">No orders placed by this customer.</p>
          ) : (
            <div className="mt-3 space-y-2 text-xs">
              {selectedOrders.map((o) => (
                <div key={o.id} className="flex justify-between border-b border-stone-100 pb-2">
                  <span className="font-mono-tabular font-semibold">{o.orderNumber}</span>
                  <span>{o.orderStatus}</span>
                  <span className="font-mono-tabular font-bold">{formatPKR(o.totalAmount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="border border-stone-200 bg-white p-5">
        <h3 className="font-display text-xl font-bold">Customer Inquiries ({inquiries.length})</h3>
        <div className="mt-3 divide-y divide-stone-100 text-xs">
          {inquiries.length === 0 ? (
            <p className="py-3 text-stone-500">No customer inquiries submitted yet.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-[#1F1A17]">{inq.subject} — {inq.name} ({inq.phone})</p>
                  <p className="mt-0.5 text-stone-600">{inq.message}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={async (e) => {
                    setErrMsg(null);
                    try {
                      await api.updateInquiryStatus(inq.id, e.target.value as Inquiry['status']);
                      onRefresh();
                    } catch (err) {
                      setErrMsg(err instanceof Error ? err.message : 'Unable to update inquiry status.');
                    }
                  }}
                  className="h-8 border border-stone-300 px-2 text-xs"
                >
                  <option value="New">New</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------- COUPONS PANEL ----------------
export function AdminCouponsPanel({ coupons, onRefresh }: { coupons: Coupon[]; onRefresh: () => void }) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderAmount, setMinOrderAmount] = useState(3000);
  const [maxUses, setMaxUses] = useState(100);
  const [expiresAt, setExpiresAt] = useState('2028-12-31');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createCoupon({ code, discountType, discountValue, minOrderAmount, maxUses, expiresAt, isActive: true });
    setCode('');
    onRefresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handleAdd} className="border border-stone-200 bg-white p-5 lg:col-span-4 space-y-3">
        <h3 className="font-display text-xl font-bold">Create Coupon</h3>
        <input required placeholder="Code (e.g. EID20)" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="h-10 w-full border border-stone-300 px-3 text-xs uppercase" />
        <div className="grid grid-cols-2 gap-2">
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')} className="h-10 border border-stone-300 px-2 text-xs">
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed PKR</option>
          </select>
          <input type="number" min={1} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" min={0} placeholder="Min Order PKR" value={minOrderAmount} onChange={(e) => setMinOrderAmount(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
          <input type="number" min={1} placeholder="Max Uses" value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} className="font-mono-tabular h-10 border border-stone-300 px-3 text-xs" />
        </div>
        <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
        <button type="submit" className="h-10 w-full bg-[#7A1C33] text-xs font-bold uppercase text-white">Create Coupon</button>
      </form>

      <div className="border border-stone-200 bg-white p-5 lg:col-span-8">
        <h3 className="font-display text-xl font-bold">Active & Scheduled Coupons</h3>
        <div className="mt-3 divide-y divide-stone-100 text-xs">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-mono-tabular text-sm font-bold text-[#7A1C33]">{c.code}</p>
                <p className="text-stone-600">
                  {c.discountType === 'percentage' ? `${c.discountValue}% off` : `${formatPKR(c.discountValue)} off`} · Min {formatPKR(c.minOrderAmount)} · Used {c.usedCount}/{c.maxUses}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.deleteCoupon(c.id);
                  onRefresh();
                }}
                aria-label={`Delete coupon ${c.code}`}
                className="text-stone-400 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------- CMS CONTENT PANEL ----------------
export function AdminCmsPanel({ cms, onSaved }: { cms: CmsContent; onSaved: (c: CmsContent) => void }) {
  const [draft, setDraft] = useState<CmsContent>(cms);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(cms);
  }, [cms]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setErrMsg(null);
    try {
      const res = await api.updateCms(draft);
      onSaved(res.cms);
      setSavedMsg('Website content saved and published.');
    } catch (error) {
      setErrMsg(error instanceof Error ? error.message : 'Unable to save CMS changes.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 border border-stone-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold">Website Content & Storefront CMS</h3>
        <button type="submit" className="bg-[#7A1C33] px-5 py-2.5 text-xs font-bold uppercase text-white">
          Publish CMS Changes
        </button>
      </div>
      {savedMsg && <p className="text-xs font-semibold text-emerald-700">{savedMsg}</p>}
      {errMsg && <p role="alert" className="text-xs font-semibold text-red-700">{errMsg}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-stone-600">Hero Title (English)</label>
          <input value={draft.heroTitle} onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600">Hero Title (Urdu)</label>
          <input value={draft.heroTitleUr} onChange={(e) => setDraft({ ...draft, heroTitleUr: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-stone-600">Hero Subtitle</label>
          <input value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <AdminImageUploader
            label="Hero / Atrium Banner Image"
            values={draft.heroBannerImage ? [draft.heroBannerImage] : []}
            onChange={(urls) => setDraft({ ...draft, heroBannerImage: urls[0] ?? '' })}
          />
          <input
            placeholder="Hero Banner Image URL"
            value={draft.heroBannerImage}
            onChange={(e) => setDraft({ ...draft, heroBannerImage: e.target.value })}
            className="mt-2 h-9 w-full border border-stone-300 px-3 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <AdminImageUploader
            label="Joyland Park Banner Image"
            values={draft.joylandBannerImage ? [draft.joylandBannerImage] : []}
            onChange={(urls) => setDraft({ ...draft, joylandBannerImage: urls[0] ?? '' })}
          />
          <input
            placeholder="Joyland Banner Image URL"
            value={draft.joylandBannerImage ?? ''}
            onChange={(e) => setDraft({ ...draft, joylandBannerImage: e.target.value })}
            className="mt-2 h-9 w-full border border-stone-300 px-3 text-xs"
          />
        </div>
        {draft.sliders.length > 0 && (
          <div className="sm:col-span-2 space-y-3 border-t border-stone-200 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A1C33]">Homepage Wing Sliders</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {draft.sliders.map((slider, idx) => (
                <div key={slider.id} className="space-y-2 border border-stone-200 bg-[#FAF8F4] p-3">
                  <input
                    value={slider.title}
                    placeholder="Slider Title"
                    onChange={(e) => {
                      const next = [...draft.sliders];
                      next[idx] = { ...slider, title: e.target.value };
                      setDraft({ ...draft, sliders: next });
                    }}
                    className="h-9 w-full border border-stone-300 bg-white px-2.5 text-xs font-semibold"
                  />
                  <input
                    value={slider.subtitle}
                    placeholder="Slider Subtitle"
                    onChange={(e) => {
                      const next = [...draft.sliders];
                      next[idx] = { ...slider, subtitle: e.target.value };
                      setDraft({ ...draft, sliders: next });
                    }}
                    className="h-9 w-full border border-stone-300 bg-white px-2.5 text-xs"
                  />
                  <AdminImageUploader
                    label={`Slide ${idx + 1} Image`}
                    values={slider.image ? [slider.image] : []}
                    onChange={(urls) => {
                      const next = [...draft.sliders];
                      next[idx] = { ...slider, image: urls[0] ?? '' };
                      setDraft({ ...draft, sliders: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-stone-600">Top Announcement Banner Text</label>
          <input value={draft.promoStripText} onChange={(e) => setDraft({ ...draft, promoStripText: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600">Contact Phone</label>
          <input value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600">Contact Email</label>
          <input value={draft.contactEmail} onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })} className="mt-1 h-10 w-full border border-stone-300 px-3 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-stone-600">About Story</label>
          <textarea rows={3} value={draft.aboutStory} onChange={(e) => setDraft({ ...draft, aboutStory: e.target.value })} className="mt-1 w-full border border-stone-300 p-3 text-sm" />
        </div>
      </div>
    </form>
  );
}

// ---------------- REPORTS & ACCOUNTING PANEL ----------------
export function AdminReportsPanel() {
  const [range, setRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [reportError, setReportError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    orders: Order[];
    grossSales: number;
    costOfGoods: number;
    estimatedProfit: number;
    paymentSummary: Array<{ method: string; count: number; amount: number }>;
  } | null>(null);

  const load = async (r: 'daily' | 'weekly' | 'monthly') => {
    setRange(r);
    setReportError(null);
    try {
      const res = await api.getReports(r);
      setReport(res);
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Unable to generate financial report.');
    }
  };

  useEffect(() => {
    load('monthly');
  }, []);

  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ['Order Number', 'Date', 'Customer', 'Phone', 'Payment Method', 'Payment Status', 'Order Status', 'Total PKR'],
      ...report.orders.map((o) => [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.customerPhone,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        String(o.totalAmount),
      ]),
    ];
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mall-qadirabad-${range}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-200 bg-white p-5">
        <div className="flex gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => load(r)}
              className={`px-4 py-2 text-xs font-semibold uppercase ${
                range === r ? 'bg-[#7A1C33] text-white' : 'border border-stone-300 text-stone-700'
              }`}
            >
              {r} Report
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {!report && (
            <button type="button" onClick={() => load(range)} className="bg-[#7A1C33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92243F]">
              Generate Report
            </button>
          )}
          {report && (
            <>
              <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 border border-stone-300 px-4 py-2 text-xs font-semibold">
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 bg-[#7A1C33] px-4 py-2 text-xs font-semibold text-white">
                <Printer className="h-3.5 w-3.5" /> Print PDF
              </button>
            </>
          )}
        </div>
      </div>

      {reportError && <p role="alert" className="text-xs font-semibold text-red-700">{reportError}</p>}

      {report && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase text-stone-500">Gross Revenue</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-[#1F1A17]">{formatPKR(report.grossSales)}</p>
            </div>
            <div className="border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase text-stone-500">Cost of Goods</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-stone-700">{formatPKR(report.costOfGoods)}</p>
            </div>
            <div className="border border-stone-200 bg-white p-5">
              <p className="text-xs uppercase text-stone-500">Estimated Profit</p>
              <p className="font-mono-tabular mt-1 text-2xl font-bold text-emerald-700">{formatPKR(report.estimatedProfit)}</p>
            </div>
          </div>

          <div className="border border-stone-200 bg-white p-5">
            <h4 className="font-display text-lg font-bold">Payment Method Breakdown</h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              {report.paymentSummary.map((pm) => (
                <div key={pm.method} className="border border-stone-200 p-3 text-xs">
                  <p className="font-semibold">{pm.method}</p>
                  <p className="font-mono-tabular mt-1 text-base font-bold text-[#7A1C33]">{formatPKR(pm.amount)}</p>
                  <p className="text-stone-500">{pm.count} orders</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------- STAFF & RBAC PANEL ----------------
const ALL_PERMS: PermissionKey[] = [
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
];

export function AdminStaffPanel({
  staff,
  activityLogs,
  onRefresh,
}: {
  staff: StaffMember[];
  activityLogs: ActivityLog[];
  onRefresh: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<StaffRole>('sales_staff');
  const [perms, setPerms] = useState<PermissionKey[]>(DEFAULT_ROLE_PERMISSIONS.sales_staff);
  const [err, setErr] = useState<string | null>(null);
  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [staffStatusMsg, setStaffStatusMsg] = useState<string | null>(null);

  const handleRoleChange = (nextRole: StaffRole) => {
    setRole(nextRole);
    setPerms(DEFAULT_ROLE_PERMISSIONS[nextRole]);
  };

  const togglePerm = (p: PermissionKey) => {
    setPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await api.createStaff({ name, email, phone, password, role, permissions: perms });
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      onRefresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to create staff account.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="border border-stone-200 bg-white p-5 lg:col-span-5 space-y-3">
          <h3 className="font-display text-xl font-bold">Add Staff Member</h3>
          <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
          <input required type="email" placeholder="Staff Email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
            <input required type="password" minLength={6} placeholder="Initial Password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600">Role</label>
            <select value={role} onChange={(e) => handleRoleChange(e.target.value as StaffRole)} className="mt-1 h-10 w-full border border-stone-300 px-2 text-xs">
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="sales_staff">Sales Staff</option>
              <option value="inventory_staff">Inventory Staff</option>
              <option value="accounts_staff">Accounts Staff</option>
            </select>
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-600">Granular Permissions</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {ALL_PERMS.map((p) => (
                <label key={p} className="flex items-center gap-1.5 text-[11px] capitalize">
                  <input type="checkbox" checked={perms.includes(p)} onChange={() => togglePerm(p)} />
                  {p}
                </label>
              ))}
            </div>
          </div>
          {err && <p className="text-xs text-red-700">{err}</p>}
          <button type="submit" className="inline-flex h-10 w-full items-center justify-center gap-1.5 bg-[#7A1C33] text-xs font-bold uppercase text-white">
            <Plus className="h-4 w-4" /> Create Staff Account
          </button>
        </form>

        <div className="border border-stone-200 bg-white p-5 lg:col-span-7">
          <h3 className="font-display text-xl font-bold">Staff & Permissions</h3>
          {staffStatusMsg && <p className="mt-2 text-xs font-semibold text-emerald-700">{staffStatusMsg}</p>}
          <div className="mt-3 divide-y divide-stone-100 text-xs">
            {staff.map((s) => (
              <div key={s.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1F1A17]">{s.name} · <span className="uppercase text-[#7A1C33]">{s.role.replace('_', ' ')}</span></p>
                    <p className="text-stone-500">{s.email} · {s.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setErr(null);
                        try {
                          await api.updateStaff(s.id, { status: s.status === 'active' ? 'disabled' : 'active' });
                          onRefresh();
                        } catch (error) {
                          setErr(error instanceof Error ? error.message : 'Unable to update staff status.');
                        }
                      }}
                      className="border border-stone-300 px-2.5 py-1 hover:bg-stone-100"
                    >
                      {s.status === 'active' ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(resetTargetId === s.id ? null : s.id);
                        setResetPasswordValue('');
                        setStaffStatusMsg(null);
                        setErr(null);
                      }}
                      className="border border-[#7A1C33] px-2.5 py-1 text-[#7A1C33]"
                    >
                      Reset Password
                    </button>
                  </div>
                </div>
                {resetTargetId === s.id && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 bg-[#FAF8F4] p-2 border border-stone-200">
                    <input
                      type="password"
                      minLength={6}
                      placeholder="New password (6+ chars)"
                      value={resetPasswordValue}
                      onChange={(e) => setResetPasswordValue(e.target.value)}
                      className="h-8 flex-1 min-w-[160px] border border-stone-300 bg-white px-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (resetPasswordValue.length < 6) {
                          setErr('New password must be at least 6 characters.');
                          return;
                        }
                        try {
                          await api.resetStaffPassword(s.id, resetPasswordValue);
                          setResetTargetId(null);
                          setResetPasswordValue('');
                          setStaffStatusMsg(`Password updated for ${s.name}.`);
                        } catch (error) {
                          setErr(error instanceof Error ? error.message : 'Unable to reset password.');
                        }
                      }}
                      className="h-8 bg-[#7A1C33] px-3 text-xs font-semibold text-white"
                    >
                      Save Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(null);
                        setResetPasswordValue('');
                      }}
                      className="h-8 border border-stone-300 px-2.5 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <p className="mt-1 text-[11px] text-stone-500">
                  Permissions: {s.permissions.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-stone-200 bg-white p-5">
        <h3 className="font-display text-xl font-bold">Staff Activity Logs</h3>
        <div className="mt-3 divide-y divide-stone-100 text-xs">
          {activityLogs.slice(0, 20).map((log) => (
            <div key={log.id} className="flex flex-wrap justify-between py-2">
              <span><strong>{log.actorName}</strong> ({log.actorRole}) — {log.action}: {log.details}</span>
              <span className="font-mono-tabular text-stone-400">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------- JOYLAND & DIRECTORY ADMIN PANELS ----------------
export function AdminJoylandPanel({
  ticketPrice,
  rides,
  bookings,
  cms,
  onUpdateCms,
  onRefresh,
}: {
  ticketPrice: number;
  rides: JoylandRide[];
  bookings: JoylandBooking[];
  cms?: CmsContent;
  onUpdateCms?: (c: CmsContent) => Promise<void>;
  onRefresh: () => void;
}) {
  const [priceDraft, setPriceDraft] = useState(ticketPrice);
  const [rideName, setRideName] = useState('');
  const [rideDesc, setRideDesc] = useState('');
  const [bannerDraft, setBannerDraft] = useState(cms?.joylandBannerImage || '/assets/aistudio/U_1b6032ff.png');
  const [bannerSaved, setBannerSaved] = useState<string | null>(null);

  useEffect(() => {
    setPriceDraft(ticketPrice);
  }, [ticketPrice]);

  useEffect(() => {
    if (cms?.joylandBannerImage) {
      setBannerDraft(cms.joylandBannerImage);
    }
  }, [cms?.joylandBannerImage]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 border border-stone-200 bg-white p-5 lg:col-span-5">
          <h3 className="font-display text-xl font-bold">Ticket Pricing</h3>
          <div className="flex gap-2">
            <input
              type="number"
              min={50}
              value={priceDraft}
              onChange={(e) => setPriceDraft(Number(e.target.value))}
              className="font-mono-tabular h-10 flex-1 border border-stone-300 px-3 text-sm"
            />
            <button
              type="button"
              onClick={async () => {
                await api.updateJoylandPrice(priceDraft);
                onRefresh();
              }}
              className="h-10 bg-[#7A1C33] px-4 text-xs font-bold uppercase text-white hover:bg-[#92243F]"
            >
              Save Price
            </button>
          </div>

          {cms && onUpdateCms && (
            <div className="space-y-2.5 border-t border-[#E6DFD3] pt-4">
              <h4 className="font-display text-lg font-bold">Joyland Banner Image</h4>
              <div className="aspect-[4/3] overflow-hidden border border-[#E6DFD3] bg-[#FAF8F4] p-1">
                <img src={bannerDraft} alt="Joyland Park Banner" className="h-full w-full object-contain" />
              </div>
              <AdminImageUploader
                label="Upload New Joyland Artwork"
                values={bannerDraft ? [bannerDraft] : []}
                onChange={async (urls) => {
                  const nextUrl = urls[0] ?? '/assets/aistudio/U_1b6032ff.png';
                  setBannerDraft(nextUrl);
                  setBannerSaved(null);
                  await onUpdateCms({ ...cms, joylandBannerImage: nextUrl });
                  setBannerSaved('Joyland banner image updated.');
                }}
              />
              {bannerSaved && <p className="text-xs font-semibold text-emerald-700">{bannerSaved}</p>}
            </div>
          )}

          <h4 className="font-display border-t border-[#E6DFD3] pt-4 text-lg font-bold">Add Attraction</h4>
          <input placeholder="Ride Name" value={rideName} onChange={(e) => setRideName(e.target.value)} className="h-10 w-full border border-[#D8CEBE] px-3 text-xs" />
          <input placeholder="Short Description" value={rideDesc} onChange={(e) => setRideDesc(e.target.value)} className="h-10 w-full border border-[#D8CEBE] px-3 text-xs" />
          <button
            type="button"
            onClick={async () => {
              if (!rideName.trim()) return;
              await api.addJoylandRide({ name: rideName, nameUr: '', description: rideDesc, ageGroup: 'All Ages', durationMinutes: 10 });
              setRideName('');
              setRideDesc('');
              onRefresh();
            }}
            className="h-10 w-full bg-[#7A1C33] text-xs font-bold uppercase text-white hover:bg-[#92243F]"
          >
            Add Ride
          </button>
          <div className="divide-y divide-stone-100 text-xs">
            {rides.map((r) => (
              <div key={r.id} className="flex justify-between py-2">
                <span>{r.name}</span>
                <button type="button" onClick={async () => { await api.deleteJoylandRide(r.id); onRefresh(); }} className="text-red-700">Delete</button>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-stone-200 bg-white p-5 lg:col-span-7">
          <h3 className="font-display text-xl font-bold">Joyland Bookings ({bookings.length})</h3>
          <div className="mt-3 divide-y divide-stone-100 text-xs">
            {bookings.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-mono-tabular font-bold text-[#7A1C33]">{b.bookingRef} · {b.visitorName}</p>
                  <p className="text-stone-500">{b.visitorPhone} · {b.visitDate} · {b.ticketCount} Passes ({formatPKR(b.totalAmount)})</p>
                </div>
                <select
                  value={b.bookingStatus}
                  onChange={async (e) => {
                    await api.updateJoylandBooking(b.id, e.target.value as JoylandBooking['bookingStatus']);
                    onRefresh();
                  }}
                  className="h-8 border border-stone-300 px-2 text-xs"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Used">Used</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminDirectoryPanel({ shops, onRefresh }: { shops: MallShop[]; onRefresh: () => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [floor, setFloor] = useState('1st Floor');
  const [unitNumber, setUnitNumber] = useState('');
  const [phone, setPhone] = useState('0310-6123531');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.addDirectoryShop({
      name,
      category,
      floor,
      unitNumber,
      phone,
      description,
      image,
      isOpen: true,
    });
    setName('');
    setCategory('');
    setUnitNumber('');
    setDescription('');
    setImage('');
    onRefresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handleAdd} className="space-y-3 border border-stone-200 bg-white p-5 lg:col-span-5">
        <h3 className="font-display text-xl font-bold">Add Mall Shop</h3>
        <input required placeholder="Shop Name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
        <input required placeholder="Category (e.g. Footwear, Watches)" value={category} onChange={(e) => setCategory(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
        <div className="grid grid-cols-2 gap-2">
          <select value={floor} onChange={(e) => setFloor(e.target.value)} className="h-10 border border-stone-300 px-2 text-xs">
            <option value="Ground Floor">Ground Floor</option>
            <option value="1st Floor">1st Floor</option>
            <option value="2nd Floor">2nd Floor</option>
            <option value="3rd Floor">3rd Floor</option>
          </select>
          <input required placeholder="Unit (e.g. F-112)" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} className="h-10 border border-stone-300 px-3 text-xs" />
        </div>
        <input placeholder="Contact Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 w-full border border-stone-300 px-3 text-xs" />
        <AdminImageUploader
          label="Shop Storefront Image"
          values={image ? [image] : []}
          onChange={(urls) => setImage(urls[0] ?? '')}
        />
        <textarea rows={2} placeholder="Shop Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-stone-300 p-2 text-xs" />
        <button type="submit" className="h-10 w-full bg-[#7A1C33] text-xs font-bold uppercase text-white hover:bg-[#92243F]">Add Shop to Directory</button>
      </form>

      <div className="border border-stone-200 bg-white p-5 lg:col-span-7">
        <h3 className="font-display text-xl font-bold">Directory Listings ({shops.length})</h3>
        <div className="mt-3 divide-y divide-stone-100 text-xs">
          {shops.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-bold">{s.name}</p>
                <p className="text-stone-500">{s.floor} · Unit {s.unitNumber} · {s.category}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.deleteDirectoryShop(s.id);
                  onRefresh();
                }}
                className="text-red-700 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
