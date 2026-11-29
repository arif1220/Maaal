import test from 'node:test';
import assert from 'node:assert/strict';
import {
  build404Html,
  buildJsonLdGraph,
  buildLinkHeader,
  buildLlmsTxt,
  buildMarkdownForRoute,
  buildMcpServerCard,
  buildRobotsTxt,
  buildSitemapXml,
  getRouteMeta,
  injectAgentReadyHtml,
} from './agentReady';
import { DEFAULT_CMS } from './seed';
import type { JoylandRide, MallShop, Product } from '../src/types';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1,
    sku: 'RWJ-SHW-001',
    articleNumber: 'ART-101',
    name: 'Maroon Zardozi Velvet Sherwani',
    nameUr: 'میرون زردوزی ویلوٹ شیروانی',
    category: "Men's Wear",
    subcategory: 'Bridal & Groom',
    brand: 'Riwaj Royal',
    storeType: 'fashion',
    purchasePrice: 18000,
    sellingPrice: 32000,
    discountPrice: 28500,
    sizes: ['M', 'L', 'XL'],
    colors: ['Maroon', 'Gold'],
    stockQty: 12,
    lowStockThreshold: 5,
    description: 'Hand-embellished velvet groom sherwani.',
    descriptionUr: 'ہاتھ سے کڑھائی کی گئی ویلوٹ شیروانی۔',
    images: ['/src/assets/images/product_mens_sherwani_1795959112769.jpg'],
    isFeatured: true,
    isBestseller: true,
    isNewArrival: true,
    isAvailable: true,
    createdAt: '2026-01-01T00:00:00Z',
  },
];

const SAMPLE_SHOPS: MallShop[] = [
  {
    id: 1,
    name: 'Riwaj Couture Flagship',
    category: 'Luxury Fashion',
    floor: '1st Floor',
    unitNumber: 'F-101',
    description: 'Bridal & menswear flagship.',
    phone: '0310-6123531',
    image: '',
    isOpen: true,
  },
];

const SAMPLE_RIDES: JoylandRide[] = [
  {
    id: 1,
    name: 'Golden Royal Carousel',
    nameUr: 'گولڈن کیروسل',
    description: 'Classic double-tier family carousel.',
    ageGroup: 'All Ages',
    durationMinutes: 8,
    isActive: true,
  },
];

const CTX = {
  origin: 'https://mallofqadirabad.com',
  cms: DEFAULT_CMS,
  products: SAMPLE_PRODUCTS,
  shops: SAMPLE_SHOPS,
  rides: SAMPLE_RIDES,
};

test('robots.txt declares Content-Signal and Sitemap URL', () => {
  const txt = buildRobotsTxt(CTX.origin);
  assert.match(txt, /Content-Signal:\s*search=yes,\s*ai-train=no/);
  assert.match(txt, /Sitemap:\s*https:\/\/mallofqadirabad\.com\/sitemap\.xml/);
});

test('sitemap.xml includes storefront routes and active products', () => {
  const xml = buildSitemapXml(CTX.origin, SAMPLE_PRODUCTS);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /https:\/\/mallofqadirabad\.com\/about/);
  assert.match(xml, /https:\/\/mallofqadirabad\.com\/product\/1/);
});

test('llms.txt follows standard heading, blockquote summary, and markdown links', () => {
  const llms = buildLlmsTxt(CTX);
  assert.ok(llms.startsWith('# Mall of Qadirabad by Riwaj'));
  assert.match(llms, /^>\s+Fashion Beyond Trends/m);
  assert.match(llms, /\[About Us\]\(https:\/\/mallofqadirabad\.com\/about\)/);
  assert.match(llms, /\[MCP Server Card\]\(https:\/\/mallofqadirabad\.com\/\.well-known\/mcp\/server-card\.json\)/);
});

test('MCP Server Card conforms to SEP-1649 metadata and tools', () => {
  const card = buildMcpServerCard(CTX.origin);
  assert.equal(card.name, 'mall-of-qadirabad');
  assert.equal(card.endpoint, 'https://mallofqadirabad.com/api/mcp');
  assert.ok(Array.isArray(card.tools) && card.tools.length >= 3);
});

test('JSON-LD graph covers Organization, LocalBusiness, sameAs, contactPoint, and multiple types', () => {
  const parsed = JSON.parse(buildJsonLdGraph('/', CTX));
  const types = parsed['@graph'].flatMap((n: Record<string, unknown>) =>
    Array.isArray(n['@type']) ? n['@type'] : [n['@type']],
  );
  assert.ok(types.includes('Organization'));
  assert.ok(types.includes('LocalBusiness'));
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('GroceryStore'));
  assert.ok(types.includes('AmusementPark'));
  const org = parsed['@graph'].find((n: Record<string, unknown>) =>
    Array.isArray(n['@type']) && n['@type'].includes('Organization'),
  );
  assert.ok(Array.isArray(org.sameAs) && org.sameAs.length >= 3);
  assert.equal(org.email, 'qadirabadmall@gmail.com');
  assert.ok(org.telephone);
});

test('SSR HTML injection provides readable content, single h1, canonical, and policy/contact links', () => {
  const template = '<!doctype html><html><head><title>x</title><meta name="description" content="y" /></head><body><div id="root"></div></body></html>';
  const html = injectAgentReadyHtml(template, '/', CTX);
  assert.match(html, /<link rel="canonical" href="https:\/\/mallofqadirabad\.com\/" \/>/);
  assert.match(html, /<h1>Mall of Qadirabad by Riwaj<\/h1>/);
  assert.match(html, /href="\/about"/);
  assert.match(html, /href="\/contact"/);
  assert.match(html, /href="\/terms"/);
  assert.match(html, /href="mailto:qadirabadmall@gmail\.com"/);
  assert.match(html, /href="tel:\+923106123531"/);
});

test('Markdown representation, Link header, and 404 route detection behave accurately', () => {
  const md = buildMarkdownForRoute('/', CTX);
  assert.match(md, /^# Mall of Qadirabad by Riwaj/m);
  assert.match(md, /Maroon Zardozi Velvet Sherwani/);

  const link = buildLinkHeader(CTX.origin);
  assert.match(link, /rel="alternate"; type="text\/plain"/);
  assert.match(link, /rel="alternate"; type="text\/markdown"/);

  const missing = getRouteMeta('/non-existent-page-xyz', CTX);
  assert.equal(missing.isValid, false);
  const notFoundHtml = build404Html(CTX.origin, '/non-existent-page-xyz');
  assert.match(notFoundHtml, /404/);
});
