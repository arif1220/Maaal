import type { CmsContent, JoylandRide, MallShop, Product } from '../src/types';
import { formatPKR, getEffectivePrice, pathToRoute } from '../src/utils/commerce';

export interface AgentSiteContext {
  origin: string;
  cms: CmsContent;
  products: Product[];
  shops: MallShop[];
  rides: JoylandRide[];
}

export interface RouteMeta {
  title: string;
  description: string;
  h1: string;
  canonicalPath: string;
  isValid: boolean;
  product?: Product;
}

const SAME_AS_PROFILES = [
  'https://www.facebook.com/mallofqadirabad',
  'https://www.instagram.com/mallofqadirabad',
  'https://wa.me/923106123531',
  'https://maps.google.com/?q=Main+Lari+Adda+Qadirabad+Pakistan',
];

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(text: string): string {
  return escapeHtml(text);
}

export function resolveBaseOrigin(reqOrigin?: string, host?: string, proto?: string): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  if (host) {
    const scheme = proto?.split(',')[0]?.trim() || (host.includes('localhost') ? 'http' : 'https');
    return `${scheme}://${host}`.replace(/\/+$/, '');
  }
  if (reqOrigin) return reqOrigin.replace(/\/+$/, '');
  return 'https://mallofqadirabad.com';
}

export function formatPhoneTel(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('0')) return `+92${digits.slice(1)}`;
  return digits || '+923106123531';
}

export function getRouteMeta(pathname: string, ctx: AgentSiteContext): RouteMeta {
  const cleanPath = pathname.split('?')[0].replace(/\.md$/i, '').replace(/\/+$/, '') || '/';
  const { route, productId } = pathToRoute(cleanPath);

  if (!route) {
    return {
      title: 'Page Not Found (404) — Mall of Qadirabad by Riwaj',
      description: 'The requested page could not be found on Mall of Qadirabad by Riwaj.',
      h1: '404 — Page Not Found',
      canonicalPath: cleanPath,
      isValid: false,
    };
  }

  if (route === 'product') {
    const prod = ctx.products.find((p) => p.id === productId);
    if (!prod) {
      return {
        title: 'Product Not Found (404) — Mall of Qadirabad by Riwaj',
        description: 'The requested product was not found in Mall of Qadirabad catalog.',
        h1: '404 — Product Not Found',
        canonicalPath: cleanPath,
        isValid: false,
      };
    }
    return {
      title: `${prod.name} — Mall of Qadirabad by Riwaj`,
      description: prod.description || `${prod.name} (${prod.brand}) available at Mall of Qadirabad by Riwaj for ${formatPKR(getEffectivePrice(prod))}.`,
      h1: prod.name,
      canonicalPath: `/product/${prod.id}`,
      isValid: true,
      product: prod,
    };
  }

  const routeInfo: Record<string, { title: string; h1: string; description: string }> = {
    home: {
      title: 'Mall of Qadirabad by Riwaj — Fashion Beyond Trends',
      description:
        'Fashion Beyond Trends — Luxury Pakistani fashion by Riwaj, Prime Mart daily essentials, Joyland Park bookings, and Mall Directory at Main Lari Adda, Qadirabad.',
      h1: ctx.cms.heroTitle || 'Mall of Qadirabad by Riwaj',
    },
    mens: {
      title: "Men's Wear — Mall of Qadirabad by Riwaj",
      description: 'Explore Riwaj embroidered sherwanis, bespoke waistcoats, and stitched kurtas at Mall of Qadirabad.',
      h1: "Men's Wear Collection",
    },
    womens: {
      title: "Women's Wear — Mall of Qadirabad by Riwaj",
      description: 'Explore Riwaj luxury bridal formals, velvet ensembles, and pret wear in Qadirabad, Pakistan.',
      h1: "Women's Wear & Couture",
    },
    kids: {
      title: 'Kids Collection — Mall of Qadirabad by Riwaj',
      description: 'Shop festive boys kurta sets and embroidered kids couture at Mall of Qadirabad by Riwaj.',
      h1: 'Kids Festive Collection',
    },
    accessories: {
      title: 'Luxury Accessories — Mall of Qadirabad by Riwaj',
      description: 'Pashmina shawls, heritage bridal clutches, leather footwear, and fine accessories.',
      h1: 'Accessories & Finishing Touches',
    },
    'new-arrivals': {
      title: 'New Arrivals — Mall of Qadirabad by Riwaj',
      description: 'Latest seasonal luxury releases from Riwaj Fashion House and Prime Mart.',
      h1: 'New Seasonal Arrivals',
    },
    'best-sellers': {
      title: 'Best Sellers — Mall of Qadirabad by Riwaj',
      description: 'Most requested couture, menswear, and daily essentials at Mall of Qadirabad.',
      h1: 'Patron Best Sellers',
    },
    sale: {
      title: 'Sale & Discounts — Mall of Qadirabad by Riwaj',
      description: 'Seasonal markdowns and privilege offers across Mall of Qadirabad.',
      h1: 'Sale & Exclusive Discounts',
    },
    'shop-all': {
      title: 'Shop All Catalog — Mall of Qadirabad by Riwaj',
      description: 'Browse all luxury apparel, accessories, and Prime Mart groceries in PKR.',
      h1: 'Complete Storefront Catalog',
    },
    'prime-mart': {
      title: 'Prime Mart Supermarket — Mall of Qadirabad',
      description: 'Ground floor supermarket for basmati rice, cooking oil, dry fruits, tea, and household essentials.',
      h1: 'Prime Mart Grocery & Daily Essentials',
    },
    joyland: {
      title: 'Joyland Family Park — Mall of Qadirabad',
      description: `Book 3rd-floor Joyland indoor family amusement rides and passes from ${formatPKR(ctx.cms.joylandTicketPrice || 500)}.`,
      h1: 'Joyland Indoor Family Amusement Park',
    },
    directory: {
      title: 'Mall Directory — Mall of Qadirabad by Riwaj',
      description: 'Floor-by-floor store guide for Riwaj Flagship, Prime Mart, Joyland Park, and dining.',
      h1: 'Mall of Qadirabad Floor Directory',
    },
    'track-order': {
      title: 'Track Order & Booking — Mall of Qadirabad by Riwaj',
      description: 'Track your e-commerce delivery status or Joyland Park pass by reference number.',
      h1: 'Track Order & Joyland Pass',
    },
    cart: {
      title: 'Shopping Bag — Mall of Qadirabad by Riwaj',
      description: 'Review your Mall of Qadirabad shopping bag before checkout.',
      h1: 'Your Shopping Bag',
    },
    checkout: {
      title: 'Secure Checkout — Mall of Qadirabad by Riwaj',
      description: 'Checkout with Cash on Delivery, JazzCash, Easypaisa, or Bank Transfer across Pakistan.',
      h1: 'Checkout & Delivery',
    },
    login: {
      title: 'Customer Sign In — Mall of Qadirabad by Riwaj',
      description: 'Sign in or create your customer account at Mall of Qadirabad.',
      h1: 'Customer Sign In & Registration',
    },
    account: {
      title: 'My Account — Mall of Qadirabad by Riwaj',
      description: 'Manage saved delivery addresses, favorites, orders, and Joyland passes.',
      h1: 'My Customer Account',
    },
    about: {
      title: 'About Us — Mall of Qadirabad by Riwaj',
      description:
        'Founded under Ch. Moazzam Shahzad at Main Lari Adda, Qadirabad — home to Riwaj Couture, Prime Mart, and Joyland Park.',
      h1: 'About Mall of Qadirabad by Riwaj',
    },
    contact: {
      title: 'Contact Us — Mall of Qadirabad by Riwaj',
      description: `Contact Mall of Qadirabad concierge at ${ctx.cms.contactPhone} or ${ctx.cms.contactEmail}.`,
      h1: 'Contact Mall of Qadirabad',
    },
    terms: {
      title: 'Terms & Conditions — Mall of Qadirabad by Riwaj',
      description: 'Pricing in PKR, Cash on Delivery / JazzCash / Easypaisa payments, 7-day returns, and Joyland booking terms.',
      h1: 'Terms & Conditions',
    },
    privacy: {
      title: 'Privacy Policy — Mall of Qadirabad by Riwaj',
      description: 'How Mall of Qadirabad protects customer personal, order, and booking records.',
      h1: 'Privacy Policy',
    },
    admin: {
      title: 'Management Portal — Mall of Qadirabad by Riwaj',
      description: 'Authorized staff and administration management console.',
      h1: 'Staff & Admin Portal',
    },
  };

  const info = routeInfo[route] ?? routeInfo.home;
  return {
    title: info.title,
    description: info.description,
    h1: info.h1,
    canonicalPath: cleanPath === '/' ? '/' : cleanPath,
    isValid: true,
  };
}

export function buildLinkHeader(origin: string): string {
  return [
    `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
    `<${origin}/index.md>; rel="alternate"; type="text/markdown"`,
    `<${origin}/.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"`,
  ].join(', ');
}

export function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/admin/',
    '',
    'Content-Signal: search=yes, ai-train=no',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(origin: string, products: Product[]): string {
  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'daily' },
    { path: '/shop-all', priority: '0.9', changefreq: 'daily' },
    { path: '/mens', priority: '0.8', changefreq: 'daily' },
    { path: '/womens', priority: '0.8', changefreq: 'daily' },
    { path: '/kids', priority: '0.8', changefreq: 'weekly' },
    { path: '/accessories', priority: '0.8', changefreq: 'weekly' },
    { path: '/new-arrivals', priority: '0.8', changefreq: 'daily' },
    { path: '/best-sellers', priority: '0.8', changefreq: 'daily' },
    { path: '/sale', priority: '0.8', changefreq: 'daily' },
    { path: '/prime-mart', priority: '0.9', changefreq: 'daily' },
    { path: '/joyland', priority: '0.9', changefreq: 'weekly' },
    { path: '/directory', priority: '0.8', changefreq: 'weekly' },
    { path: '/track-order', priority: '0.6', changefreq: 'monthly' },
    { path: '/about', priority: '0.7', changefreq: 'monthly' },
    { path: '/contact', priority: '0.7', changefreq: 'monthly' },
    { path: '/terms', priority: '0.5', changefreq: 'yearly' },
    { path: '/privacy', priority: '0.5', changefreq: 'yearly' },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const urlEntries = [
    ...staticPaths.map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(`${origin}${u.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    ),
    ...products
      .filter((p) => p.isAvailable)
      .map(
        (p) =>
          `  <url>\n    <loc>${escapeXml(`${origin}/product/${p.id}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
      ),
  ];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlEntries,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildLlmsTxt(ctx: AgentSiteContext): string {
  const { origin, cms, products, shops, rides } = ctx;
  const featured = products.filter((p) => p.isAvailable).slice(0, 8);

  return [
    `# ${cms.heroTitle || 'Mall of Qadirabad by Riwaj'}`,
    '',
    `> Fashion Beyond Trends — Flagship Pakistani fashion house by Riwaj, Prime Mart supermarket, and Joyland indoor family amusement park at ${cms.contactAddress}. Owned by Ch. Moazzam Shahzad. Currency: PKR.`,
    '',
    '## Storefront & Shopping',
    '',
    `- [Homepage](${origin}/): Overview of Riwaj Couture, Prime Mart, Joyland Park, and current seasonal offers.`,
    `- [Shop All Catalog](${origin}/shop-all): Complete catalog of men's, women's, kids', accessories, and grocery items in PKR.`,
    `- [Men's Wear](${origin}/mens): Embroidered velvet sherwanis, bespoke waistcoats, and stitched kurtas.`,
    `- [Women's Wear](${origin}/womens): Bridal zardozi formals, velvet ensembles, and seasonal couture.`,
    `- [Kids Collection](${origin}/kids): Festive embroidered kids outfits.`,
    `- [Accessories](${origin}/accessories): Heritage shawls, bridal clutches, and fine accessories.`,
    `- [New Arrivals](${origin}/new-arrivals): Latest seasonal releases.`,
    `- [Best Sellers](${origin}/best-sellers): Most popular items across Riwaj and Prime Mart.`,
    `- [Sale & Discounts](${origin}/sale): Active promotional discounts and seasonal markdowns.`,
    '',
    '## Mall Wings & Customer Services',
    '',
    `- [Prime Mart Supermarket](${origin}/prime-mart): Ground floor daily groceries, basmati rice, cooking oil, dry fruits, and household items (${products.filter((p) => p.storeType === 'prime_mart').length} listed products).`,
    `- [Joyland Family Park](${origin}/joyland): 3rd floor indoor family amusement rides (${rides.length} attractions), tickets starting ${formatPKR(cms.joylandTicketPrice || 500)}.`,
    `- [Mall Directory](${origin}/directory): Floor-by-floor directory featuring ${shops.length} active units and boutiques.`,
    `- [Track Order](${origin}/track-order): Live order delivery and Joyland booking status lookup.`,
    '',
    '## Featured Products',
    '',
    ...featured.map(
      (p) =>
        `- [${p.name}](${origin}/product/${p.id}): ${p.category} by ${p.brand} — ${formatPKR(getEffectivePrice(p))} (SKU: ${p.sku})`,
    ),
    '',
    '## About, Contact & Policies',
    '',
    `- [About Us](${origin}/about): Story and leadership of Mall of Qadirabad by Riwaj.`,
    `- [Contact Us](${origin}/contact): Phone ${cms.contactPhone}, Email ${cms.contactEmail}, Address ${cms.contactAddress}.`,
    `- [Terms & Conditions](${origin}/terms): Ordering, PKR pricing, COD/JazzCash/Easypaisa/Bank Transfer payments, and 7-day exchanges.`,
    `- [Privacy Policy](${origin}/privacy): Customer privacy and account data protection commitments.`,
    '',
    '## Machine-Readable Agent Resources',
    '',
    `- [Sitemap XML](${origin}/sitemap.xml): Full index of storefront pages and product URLs.`,
    `- [Robots & Content Signals](${origin}/robots.txt): Crawler rules and Content-Signal declarations.`,
    `- [MCP Server Card](${origin}/.well-known/mcp/server-card.json): Model Context Protocol server capabilities and tools.`,
    '',
  ].join('\n');
}

export function buildMcpServerCard(origin: string) {
  return {
    $schema: 'https://modelcontextprotocol.io/schemas/server-card/v1.json',
    name: 'mall-of-qadirabad',
    title: 'Mall of Qadirabad by Riwaj',
    version: '1.0.0',
    description:
      'Official MCP server card for Mall of Qadirabad by Riwaj — luxury Pakistani fashion, Prime Mart grocery essentials, Joyland Park ticketing, mall directory, and order tracking.',
    endpoint: `${origin}/api/mcp`,
    documentationUrl: `${origin}/llms.txt`,
    serverInfo: {
      name: 'mall-of-qadirabad',
      title: 'Mall of Qadirabad by Riwaj',
      version: '1.0.0',
    },
    transport: {
      type: 'streamable-http',
      endpoint: `${origin}/api/mcp`,
    },
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false },
    },
    tools: [
      {
        name: 'search_products',
        description: 'Search Mall of Qadirabad fashion and Prime Mart products by keyword, SKU, category, or max price in PKR.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search text, SKU, color, or brand' },
            category: { type: 'string', description: 'Optional category filter' },
            maxPrice: { type: 'number', description: 'Maximum price in PKR' },
          },
        },
      },
      {
        name: 'list_mall_directory',
        description: 'List shops, floors, and unit numbers inside Mall of Qadirabad.',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'get_joyland_info',
        description: 'Get Joyland Family Park ticket price in PKR and available indoor rides.',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'track_order',
        description: 'Look up public order status or Joyland booking status by order/booking reference and phone number.',
        inputSchema: {
          type: 'object',
          required: ['reference', 'phone'],
          properties: {
            reference: { type: 'string', description: 'Order number (MQ-...) or Joyland booking reference (JYL-...)' },
            phone: { type: 'string', description: 'Customer phone number' },
          },
        },
      },
    ],
  };
}

export function buildJsonLdGraph(pathname: string, ctx: AgentSiteContext): string {
  const { origin, cms } = ctx;
  const meta = getRouteMeta(pathname, ctx);
  const canonicalUrl = `${origin}${meta.canonicalPath}`;
  const tel = formatPhoneTel(cms.contactPhone || '0310-6123531');

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': ['Organization', 'LocalBusiness', 'ShoppingCenter'],
      '@id': `${origin}/#organization`,
      name: 'Mall of Qadirabad by Riwaj',
      alternateName: 'Mall of Qadirabad',
      slogan: 'Fashion Beyond Trends',
      url: origin,
      logo: `${origin}/assets/aistudio/Mall1_b5aaafad.png`,
      image: `${origin}/src/assets/images/hero_mall_atrium_1795959113376.jpg`,
      description: cms.aboutStory || meta.description,
      telephone: tel,
      email: cms.contactEmail || 'qadirabadmall@gmail.com',
      priceRange: 'PKR 500 - PKR 150000',
      currenciesAccepted: 'PKR',
      paymentAccepted: 'Cash on Delivery, Bank Transfer, Easypaisa, JazzCash',
      founder: {
        '@type': 'Person',
        name: 'Ch. Moazzam Shahzad',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Main Lari Adda',
        addressLocality: 'Qadirabad',
        addressRegion: 'Punjab',
        addressCountry: 'PK',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: tel,
          email: cms.contactEmail || 'qadirabadmall@gmail.com',
          contactType: 'customer service',
          areaServed: 'PK',
          availableLanguage: ['English', 'Urdu'],
        },
      ],
      sameAs: SAME_AS_PROFILES,
    },
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: origin,
      name: 'Mall of Qadirabad by Riwaj',
      inLanguage: ['en', 'ur'],
      publisher: { '@id': `${origin}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/shop-all?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
    },
    {
      '@type': 'GroceryStore',
      '@id': `${origin}/prime-mart#store`,
      name: 'Prime Mart Supermarket — Mall of Qadirabad',
      url: `${origin}/prime-mart`,
      telephone: tel,
      parentOrganization: { '@id': `${origin}/#organization` },
    },
    {
      '@type': 'AmusementPark',
      '@id': `${origin}/joyland#park`,
      name: 'Joyland Indoor Family Park — Mall of Qadirabad',
      url: `${origin}/joyland`,
      telephone: tel,
      parentOrganization: { '@id': `${origin}/#organization` },
    },
  ];

  if (meta.product) {
    const p = meta.product;
    graph.push({
      '@type': 'Product',
      name: p.name,
      sku: p.sku,
      brand: { '@type': 'Brand', name: p.brand },
      category: p.category,
      description: p.description,
      image: p.images.map((img) => (img.startsWith('http') ? img : `${origin}${img}`)),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: getEffectivePrice(p),
        availability:
          p.isAvailable && p.stockQty > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        url: canonicalUrl,
      },
    });
  } else {
    const featured = ctx.products.filter((p) => p.isAvailable).slice(0, 6);
    if (featured.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: 'Featured Catalog — Mall of Qadirabad by Riwaj',
        itemListElement: featured.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${origin}/product/${p.id}`,
          name: p.name,
        })),
      });
    }
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

export function buildMarkdownForRoute(pathname: string, ctx: AgentSiteContext): string {
  const { origin, cms, products, shops, rides } = ctx;
  const meta = getRouteMeta(pathname, ctx);
  const tel = formatPhoneTel(cms.contactPhone || '0310-6123531');

  if (!meta.isValid) {
    return `# 404 — Page Not Found\n\nThe requested page \`${pathname}\` was not found on Mall of Qadirabad by Riwaj.\n\n- [Return to Homepage](${origin}/)\n- [Browse Full Catalog](${origin}/shop-all)\n`;
  }

  const headerNav = [
    `[Home](${origin}/)`,
    `[Collections](${origin}/shop-all)`,
    `[Prime Mart](${origin}/prime-mart)`,
    `[Joyland Park](${origin}/joyland)`,
    `[Directory](${origin}/directory)`,
    `[About](${origin}/about)`,
    `[Contact](${origin}/contact)`,
    `[Terms](${origin}/terms)`,
    `[Privacy](${origin}/privacy)`,
  ].join(' | ');

  if (meta.product) {
    const p = meta.product;
    return [
      `# ${p.name}`,
      '',
      `> ${p.brand} · ${p.category} · SKU: ${p.sku} · Price: ${formatPKR(getEffectivePrice(p))}`,
      '',
      headerNav,
      '',
      p.description,
      '',
      `- **Availability:** ${p.isAvailable && p.stockQty > 0 ? `In Stock (${p.stockQty})` : 'Out of Stock'}`,
      `- **Sizes:** ${p.sizes.join(', ')}`,
      `- **Colors:** ${p.colors.join(', ')}`,
      `- **Contact & Orders:** [${cms.contactPhone}](tel:${tel}) · [${cms.contactEmail}](mailto:${cms.contactEmail})`,
      '',
    ].join('\n');
  }

  const activeProducts = products.filter((p) => p.isAvailable);
  const pathClean = meta.canonicalPath;
  let scopedProducts = activeProducts;
  if (pathClean === '/mens') scopedProducts = activeProducts.filter((p) => p.category === "Men's Wear");
  else if (pathClean === '/womens') scopedProducts = activeProducts.filter((p) => p.category === "Women's Wear");
  else if (pathClean === '/kids') scopedProducts = activeProducts.filter((p) => p.category === 'Kids Collection');
  else if (pathClean === '/accessories') scopedProducts = activeProducts.filter((p) => p.category === 'Accessories');
  else if (pathClean === '/prime-mart') scopedProducts = activeProducts.filter((p) => p.storeType === 'prime_mart');
  else if (pathClean === '/new-arrivals') scopedProducts = activeProducts.filter((p) => p.isNewArrival);
  else if (pathClean === '/best-sellers') scopedProducts = activeProducts.filter((p) => p.isBestseller);

  const lines = [
    `# ${meta.h1}`,
    '',
    `> ${meta.description}`,
    '',
    headerNav,
    '',
    `## Business Details`,
    `- **Name:** Mall of Qadirabad by Riwaj (Owned by Ch. Moazzam Shahzad)`,
    `- **Address:** ${cms.contactAddress}`,
    `- **Phone:** [${cms.contactPhone}](tel:${tel})`,
    `- **Email:** [${cms.contactEmail}](mailto:${cms.contactEmail})`,
    `- **Payments:** Cash on Delivery, Bank Transfer, Easypaisa, JazzCash (PKR)`,
    '',
  ];

  if (pathClean === '/joyland') {
    lines.push(`## Joyland Park Rides (Ticket: ${formatPKR(cms.joylandTicketPrice || 500)})`);
    for (const r of rides.filter((x) => x.isActive)) {
      lines.push(`- **${r.name}** (${r.ageGroup}, ${r.durationMinutes} min): ${r.description}`);
    }
    lines.push('');
  } else if (pathClean === '/directory') {
    lines.push('## Mall Floor Directory');
    for (const s of shops.filter((x) => x.isOpen)) {
      lines.push(`- **${s.name}** (${s.floor}, Unit ${s.unitNumber}, ${s.category}): ${s.description}`);
    }
    lines.push('');
  } else if (pathClean === '/about') {
    lines.push('## Our Heritage', cms.aboutStory, '');
  } else if (pathClean === '/terms') {
    lines.push(
      '## Ordering, Payment & Returns',
      '1. All prices are quoted in Pakistani Rupees (PKR).',
      '2. Payments accepted: Cash on Delivery, Bank Transfer, Easypaisa, and JazzCash.',
      '3. Unworn Riwaj garments with original tags can be exchanged within 7 days.',
      '',
    );
  } else if (pathClean === '/privacy') {
    lines.push(
      '## Privacy Commitment',
      `Customer order, address, and Joyland booking data is protected and never sold to third parties. Contact ${cms.contactEmail} for inquiries.`,
      '',
    );
  } else {
    lines.push('## Featured Products');
    for (const p of scopedProducts.slice(0, 12)) {
      lines.push(
        `- [${p.name}](${origin}/product/${p.id}) — ${formatPKR(getEffectivePrice(p))} (${p.category}, SKU: ${p.sku})`,
      );
    }
    lines.push('');
  }

  lines.push(
    '## Key Links',
    `- [About Us](${origin}/about)`,
    `- [Contact Us](${origin}/contact)`,
    `- [Terms & Conditions](${origin}/terms)`,
    `- [Privacy Policy](${origin}/privacy)`,
    `- [LLMs Summary](${origin}/llms.txt)`,
    '',
  );

  return lines.join('\n');
}

export function buildSsrBodyHtml(pathname: string, ctx: AgentSiteContext): string {
  const { cms, products, shops, rides } = ctx;
  const meta = getRouteMeta(pathname, ctx);
  const tel = formatPhoneTel(cms.contactPhone || '0310-6123531');
  const activeProducts = products.filter((p) => p.isAvailable);

  let sectionHtml = '';
  if (meta.product) {
    const p = meta.product;
    sectionHtml = `
      <section>
        <p>${escapeHtml(p.brand)} &middot; ${escapeHtml(p.category)} &middot; SKU ${escapeHtml(p.sku)}</p>
        <p>Price: <strong>${escapeHtml(formatPKR(getEffectivePrice(p)))}</strong></p>
        <p>${escapeHtml(p.description)}</p>
        <p>Sizes: ${escapeHtml(p.sizes.join(', '))} &middot; Colors: ${escapeHtml(p.colors.join(', '))}</p>
      </section>`;
  } else if (meta.canonicalPath === '/joyland') {
    sectionHtml = `
      <section>
        <h2>Joyland Park Rides &amp; Passes (${escapeHtml(formatPKR(cms.joylandTicketPrice || 500))} per pass)</h2>
        <ul>
          ${rides
            .filter((r) => r.isActive)
            .map(
              (r) =>
                `<li><strong>${escapeHtml(r.name)}</strong> (${escapeHtml(r.ageGroup)}, ${r.durationMinutes} min) &mdash; ${escapeHtml(r.description)}</li>`,
            )
            .join('\n')}
        </ul>
      </section>`;
  } else if (meta.canonicalPath === '/directory') {
    sectionHtml = `
      <section>
        <h2>Mall Floor Guide</h2>
        <ul>
          ${shops
            .filter((s) => s.isOpen)
            .map(
              (s) =>
                `<li><strong>${escapeHtml(s.name)}</strong> &mdash; ${escapeHtml(s.floor)}, Unit ${escapeHtml(s.unitNumber)} (${escapeHtml(s.category)}): ${escapeHtml(s.description)}</li>`,
            )
            .join('\n')}
        </ul>
      </section>`;
  } else if (meta.canonicalPath === '/about') {
    sectionHtml = `
      <section>
        <h2>About Mall of Qadirabad by Riwaj</h2>
        <p>${escapeHtml(cms.aboutStory)}</p>
        <p>Owner &amp; Managing Director: Ch. Moazzam Shahzad. Located at ${escapeHtml(cms.contactAddress)}.</p>
      </section>`;
  } else if (meta.canonicalPath === '/contact') {
    sectionHtml = `
      <section>
        <h2>Direct Concierge Contact</h2>
        <p>Address: ${escapeHtml(cms.contactAddress)}</p>
        <p>Phone: <a href="tel:${escapeHtml(tel)}">${escapeHtml(cms.contactPhone)}</a></p>
        <p>Email: <a href="mailto:${escapeHtml(cms.contactEmail)}">${escapeHtml(cms.contactEmail)}</a></p>
      </section>`;
  } else if (meta.canonicalPath === '/terms') {
    sectionHtml = `
      <section>
        <h2>Terms &amp; Conditions</h2>
        <p>All prices are in Pakistani Rupees (PKR). We accept Cash on Delivery, Bank Transfer, Easypaisa, and JazzCash. Unworn Riwaj garments may be exchanged within 7 days.</p>
      </section>`;
  } else if (meta.canonicalPath === '/privacy') {
    sectionHtml = `
      <section>
        <h2>Privacy Policy</h2>
        <p>Customer contact details, addresses, and booking references are used strictly to fulfill orders and Joyland passes. Contact <a href="mailto:${escapeHtml(cms.contactEmail)}">${escapeHtml(cms.contactEmail)}</a> for data inquiries.</p>
      </section>`;
  } else {
    sectionHtml = `
      <section>
        <h2>Three Luxury Wings Under One Roof</h2>
        <p>${escapeHtml(cms.aboutStory)}</p>
        <ul>
          <li><a href="/shop-all">Riwaj Fashion House</a>: Luxury bridal couture, men's sherwanis, kids festive wear, and accessories.</li>
          <li><a href="/prime-mart">Prime Mart Supermarket</a>: Ground-floor groceries, basmati rice, cooking oil, dry fruits, and daily essentials.</li>
          <li><a href="/joyland">Joyland Family Park</a>: 3rd-floor indoor family amusement rides starting at ${escapeHtml(formatPKR(cms.joylandTicketPrice || 500))}.</li>
        </ul>
      </section>
      <section>
        <h2>Featured Products</h2>
        <ul>
          ${activeProducts
            .slice(0, 10)
            .map(
              (p) =>
                `<li><a href="/product/${p.id}">${escapeHtml(p.name)}</a> &mdash; ${escapeHtml(formatPKR(getEffectivePrice(p)))} (${escapeHtml(p.category)}, SKU: ${escapeHtml(p.sku)})</li>`,
            )
            .join('\n')}
        </ul>
      </section>`;
  }

  return `
    <div data-ssr-shell="true">
      <header>
        <nav aria-label="Primary Navigation">
          <a href="/">Mall of Qadirabad by Riwaj</a>
          <a href="/shop-all">Collections</a>
          <a href="/mens">Men's Wear</a>
          <a href="/womens">Women's Wear</a>
          <a href="/kids">Kids Collection</a>
          <a href="/accessories">Accessories</a>
          <a href="/prime-mart">Prime Mart</a>
          <a href="/joyland">Joyland Park</a>
          <a href="/directory">Mall Directory</a>
          <a href="/track-order">Track Order</a>
        </nav>
      </header>
      <main>
        <h1>${escapeHtml(meta.h1)}</h1>
        <p>${escapeHtml(meta.description)}</p>
        ${sectionHtml}
      </main>
      <footer>
        <p>Mall of Qadirabad by Riwaj &middot; Owned by Ch. Moazzam Shahzad &middot; ${escapeHtml(cms.contactAddress)}</p>
        <p>Phone: <a href="tel:${escapeHtml(tel)}">${escapeHtml(cms.contactPhone)}</a> &middot; Email: <a href="mailto:${escapeHtml(cms.contactEmail)}">${escapeHtml(cms.contactEmail)}</a></p>
        <nav aria-label="Footer Links">
          <a href="/about">About Us</a>
          <a href="/contact">Contact Us</a>
          <a href="/terms">Terms &amp; Conditions</a>
          <a href="/privacy">Privacy Policy</a>
        </nav>
      </footer>
    </div>`.trim();
}

export function injectAgentReadyHtml(templateHtml: string, pathname: string, ctx: AgentSiteContext): string {
  const meta = getRouteMeta(pathname, ctx);
  const canonicalUrl = `${ctx.origin}${meta.canonicalPath}`;
  const jsonLd = buildJsonLdGraph(pathname, ctx);
  const ssrBody = buildSsrBodyHtml(pathname, ctx);

  let html = templateHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );

  const headInjections = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<link rel="alternate" type="text/plain" href="${escapeHtml(`${ctx.origin}/llms.txt`)}" title="LLMs Summary" />`,
    `<link rel="alternate" type="text/markdown" href="${escapeHtml(`${ctx.origin}/index.md`)}" title="Markdown Representation" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');

  // Remove static canonical/ld+json placeholders before injecting dynamic per-route head metadata
  html = html.replace(/<link\s+rel="canonical"[^>]*\/?>/gi, '');
  html = html.replace(/<meta\s+property="og:url"[^>]*\/?>/gi, '');
  html = html.replace(/<link\s+rel="alternate"[^>]*title="(?:LLMs Summary|Markdown Representation)"[^>]*\/?>/gi, '');
  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `    ${headInjections}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${ssrBody}</div>`);
  return html;
}

export function build404Html(origin: string, requestedPath: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 Page Not Found — Mall of Qadirabad by Riwaj</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${escapeHtml(`${origin}${requestedPath}`)}" />
  </head>
  <body>
    <main>
      <h1>404 — Page Not Found</h1>
      <p>The requested URL (${escapeHtml(requestedPath)}) does not exist on Mall of Qadirabad by Riwaj.</p>
      <p><a href="/">Return to Homepage</a> &middot; <a href="/shop-all">Browse Collections</a> &middot; <a href="/contact">Contact Support</a></p>
    </main>
  </body>
</html>`;
}
