import type { JoylandRide, MallShop, PageRoute, Product } from '../types';
import { filterAndSortProducts, formatPKR, getEffectivePrice, pathToRoute } from './commerce';
import { api } from '../api/client';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextNavigator extends Navigator {
  modelContext?: {
    registerTool?: (tool: WebMcpToolDefinition) => void;
    unregisterTool?: (name: string) => void;
  };
}

interface WebMcpContextData {
  getProducts: () => Product[];
  getShops: () => MallShop[];
  getJoyland: () => { ticketPrice: number; rides: JoylandRide[] };
  onNavigate: (route: PageRoute, product?: Product) => void;
  onGlobalSearch: (query: string) => void;
}

let registeredOnce = false;

export function registerWebMcpTools(ctx: WebMcpContextData): void {
  if (typeof window === 'undefined' || registeredOnce) return;
  const nav = window.navigator as ModelContextNavigator;
  const register = nav.modelContext?.registerTool;
  if (typeof register !== 'function') return;

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'search_products',
      description:
        'Search Mall of Qadirabad luxury fashion and Prime Mart grocery products by keyword, SKU, category, color, size, or max price in PKR.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keyword, product name, SKU, or brand' },
          category: { type: 'string', description: 'Optional category name' },
          maxPrice: { type: 'number', description: 'Maximum PKR price' },
        },
      },
      execute: (args) => {
        const query = typeof args?.query === 'string' ? args.query : '';
        const category = typeof args?.category === 'string' ? args.category : undefined;
        const maxPrice = typeof args?.maxPrice === 'number' ? args.maxPrice : undefined;
        const matches = filterAndSortProducts(ctx.getProducts(), { query, category, maxPrice });
        if (query) {
          ctx.onGlobalSearch(query);
          ctx.onNavigate('shop-all');
        }
        return {
          count: matches.length,
          currency: 'PKR',
          items: matches.slice(0, 12).map((p) => ({
            id: p.id,
            sku: p.sku,
            name: p.name,
            brand: p.brand,
            category: p.category,
            pricePKR: getEffectivePrice(p),
            formattedPrice: formatPKR(getEffectivePrice(p)),
            inStock: p.isAvailable && p.stockQty > 0,
            url: `/product/${p.id}`,
          })),
        };
      },
    },
    {
      name: 'list_mall_directory',
      description: 'List shops, floor levels, and unit numbers inside Mall of Qadirabad.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        const shops = ctx.getShops().filter((s) => s.isOpen);
        return {
          address: 'Main Lari Adda, Qadirabad, Pakistan',
          shops: shops.map((s) => ({
            name: s.name,
            floor: s.floor,
            unitNumber: s.unitNumber,
            category: s.category,
            phone: s.phone,
          })),
        };
      },
    },
    {
      name: 'get_joyland_info',
      description: 'Retrieve Joyland Family Park ticket pricing and active indoor rides.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        const joy = ctx.getJoyland();
        return {
          ticketPricePKR: joy.ticketPrice,
          formattedTicketPrice: formatPKR(joy.ticketPrice),
          rides: joy.rides.filter((r) => r.isActive),
        };
      },
    },
    {
      name: 'track_order',
      description: 'Look up public order delivery or Joyland booking status by reference number and phone.',
      inputSchema: {
        type: 'object',
        required: ['reference', 'phone'],
        properties: {
          reference: { type: 'string', description: 'Order number (MQ-...) or Joyland booking code (JL-...)' },
          phone: { type: 'string', description: 'Customer phone number' },
        },
      },
      execute: async (args) => {
        const ref = typeof args?.reference === 'string' ? args.reference.trim().toUpperCase() : '';
        const phone = typeof args?.phone === 'string' ? args.phone.trim() : '';
        if (!ref || !phone) {
          return { error: 'Both reference and phone are required.' };
        }
        if (ref.startsWith('JL-')) {
          return api.lookupJoylandBooking(ref, phone);
        }
        return api.trackOrder(ref, phone);
      },
    },
    {
      name: 'navigate_page',
      description: 'Navigate the Mall of Qadirabad storefront to a specific path such as /mens, /womens, /prime-mart, /joyland, /directory, /about, or /contact.',
      inputSchema: {
        type: 'object',
        required: ['path'],
        properties: {
          path: { type: 'string', description: 'Target storefront path' },
        },
      },
      execute: (args) => {
        const path = typeof args?.path === 'string' ? args.path : '/';
        const parsed = pathToRoute(path);
        if (!parsed.route) {
          return { navigated: false, error: `Unknown storefront path: ${path}` };
        }
        const prod = parsed.productId
          ? ctx.getProducts().find((p) => p.id === parsed.productId)
          : undefined;
        ctx.onNavigate(parsed.route, prod);
        return { navigated: true, path };
      },
    },
  ];

  try {
    for (const tool of tools) {
      register.call(nav.modelContext, tool);
    }
    registeredOnce = true;
  } catch {
    // Graceful no-op if browser runtime throws
  }
}
