#!/usr/bin/env node

/**
 * Lua Mae Jewelry — Shopify Store Setup Script
 *
 * This script uses the Shopify Admin REST API to programmatically create:
 *   - Collections (Necklaces, Earrings, Rings, Bracelets, Gift Cards)
 *   - Products with variants and descriptions
 *   - Pages (About, Contact/Custom Orders, Portfolio)
 *   - Navigation menus
 *
 * Usage:
 *   1. Install dependencies:  npm install node-fetch@2
 *   2. Set environment variables:
 *        export SHOPIFY_STORE=your-store.myshopify.com
 *        export SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx
 *   3. Run:  node setup-store.js
 *
 * To get an access token, create a custom app in your Shopify admin:
 *   Settings > Apps and sales channels > Develop apps > Create an app
 *   Grant scopes: write_products, write_themes, write_content,
 *                 write_script_tags, read_products
 */

const fetch = require('node-fetch');

const STORE = process.env.SHOPIFY_STORE;
const TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;

if (!STORE || !TOKEN) {
  console.error('Missing env vars. Set SHOPIFY_STORE and SHOPIFY_ACCESS_TOKEN');
  process.exit(1);
}

const BASE = `https://${STORE}/admin/api/2024-01`;
const HEADERS = {
  'Content-Type': 'application/json',
  'X-Shopify-Access-Token': TOKEN,
};

async function api(method, path, body) {
  const url = `${BASE}${path}`;
  const opts = { method, headers: HEADERS };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  const data = await res.json();

  if (!res.ok) {
    console.error(`API Error ${res.status} ${method} ${path}:`, JSON.stringify(data, null, 2));
    return null;
  }
  return data;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ─── Collections ───────────────────────────────────────────

const COLLECTIONS = [
  {
    title: 'Necklaces',
    body_html: '<p>Handcrafted artisan necklaces, each one uniquely made.</p>',
    sort_order: 'best-selling',
  },
  {
    title: 'Earrings',
    body_html: '<p>Handcrafted artisan earrings designed to catch the light.</p>',
    sort_order: 'best-selling',
  },
  {
    title: 'Rings',
    body_html: '<p>Handcrafted artisan rings — each one uniquely yours.</p>',
    sort_order: 'best-selling',
  },
  {
    title: 'Bracelets',
    body_html: '<p>Handcrafted artisan bracelets for everyday elegance.</p>',
    sort_order: 'best-selling',
  },
  {
    title: 'Gift Cards',
    body_html: '<p>Give the gift of handcrafted jewelry.</p>',
    sort_order: 'created-desc',
  },
];

// ─── Products ──────────────────────────────────────────────

const PRODUCTS = [
  {
    title: 'Golden Vine Necklace',
    body_html: '<p>Inspired by the delicate tendrils of climbing vines, this hand-formed necklace features organically shaped gold-filled wire that gently curves along the collarbone. Each vine detail is individually hammered and shaped, making every piece one of a kind.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Length:</strong> 18 inches with 2-inch extender</p><p><strong>Care:</strong> Store in provided pouch. Avoid contact with water and chemicals.</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Necklace',
    tags: 'necklace, gold, handmade, artisan',
    variants: [{ price: '128.00', sku: 'LM-N001', inventory_quantity: 5 }],
    collection: 'Necklaces',
  },
  {
    title: 'Amber Pendant Necklace',
    body_html: '<p>A warm, glowing amber stone cradled in hand-formed gold wire. This pendant catches the light beautifully and sits perfectly at the collarbone.</p><p><strong>Materials:</strong> Natural amber, 14k gold-filled wire</p><p><strong>Length:</strong> 16 inches with 2-inch extender</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Necklace',
    tags: 'necklace, amber, gold, handmade, artisan',
    variants: [{ price: '145.00', sku: 'LM-N002', inventory_quantity: 4 }],
    collection: 'Necklaces',
  },
  {
    title: 'Layered Chain Necklace',
    body_html: '<p>Delicate layers of hand-linked chain create an effortlessly elegant look. Three strands at varying lengths add dimension and movement.</p><p><strong>Materials:</strong> 14k gold-filled chain</p><p><strong>Length:</strong> 16, 18, and 20 inches</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Necklace',
    tags: 'necklace, gold, layered, chain, handmade, artisan',
    variants: [{ price: '98.00', sku: 'LM-N003', inventory_quantity: 6 }],
    collection: 'Necklaces',
  },
  {
    title: 'Crescent Moon Earrings',
    body_html: '<p>Hand-hammered crescent shapes catch the light with every movement. Lightweight and comfortable for all-day wear.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Length:</strong> 1.5 inches</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Earrings',
    tags: 'earrings, gold, crescent, moon, handmade, artisan',
    variants: [{ price: '86.00', sku: 'LM-E001', inventory_quantity: 8 }],
    collection: 'Earrings',
  },
  {
    title: 'Hammered Gold Hoops',
    body_html: '<p>Classic hoops with artisan character. Each pair is individually hammered for a beautiful textured finish that\'s uniquely yours.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Diameter:</strong> 1.25 inches</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Earrings',
    tags: 'earrings, gold, hoops, hammered, handmade, artisan',
    variants: [{ price: '72.00', sku: 'LM-E002', inventory_quantity: 10 }],
    collection: 'Earrings',
  },
  {
    title: 'Leaf Drop Earrings',
    body_html: '<p>Delicate leaf shapes dangle from minimal ear wires. Inspired by the first leaves of spring, these earrings bring organic beauty to any outfit.</p><p><strong>Materials:</strong> Sterling silver wire</p><p><strong>Length:</strong> 2 inches</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Earrings',
    tags: 'earrings, silver, leaf, drop, handmade, artisan',
    variants: [{ price: '64.00', sku: 'LM-E003', inventory_quantity: 7 }],
    collection: 'Earrings',
  },
  {
    title: 'Woven Silver Ring',
    body_html: '<p>Sterling silver wire woven into an intricate band. The organic texture makes each ring truly one of a kind.</p><p><strong>Materials:</strong> Sterling silver wire</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Ring',
    tags: 'ring, silver, woven, handmade, artisan',
    variants: [
      { price: '95.00', sku: 'LM-R001-6', option1: '6', inventory_quantity: 3 },
      { price: '95.00', sku: 'LM-R001-7', option1: '7', inventory_quantity: 3 },
      { price: '95.00', sku: 'LM-R001-8', option1: '8', inventory_quantity: 3 },
    ],
    options: [{ name: 'Size' }],
    collection: 'Rings',
  },
  {
    title: 'Twisted Band Ring',
    body_html: '<p>A graceful twist of gold-filled wire creates a minimalist statement ring. Comfortable enough for everyday wear.</p><p><strong>Materials:</strong> 14k gold-filled wire</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Ring',
    tags: 'ring, gold, twisted, band, handmade, artisan',
    variants: [
      { price: '78.00', sku: 'LM-R002-6', option1: '6', inventory_quantity: 4 },
      { price: '78.00', sku: 'LM-R002-7', option1: '7', inventory_quantity: 4 },
      { price: '78.00', sku: 'LM-R002-8', option1: '8', inventory_quantity: 4 },
    ],
    options: [{ name: 'Size' }],
    collection: 'Rings',
  },
  {
    title: 'Pearl Drop Bracelet',
    body_html: '<p>Freshwater pearls strung along a delicate gold chain. Simple elegance that transitions from day to evening effortlessly.</p><p><strong>Materials:</strong> Freshwater pearls, 14k gold-filled chain</p><p><strong>Length:</strong> 7 inches with 1-inch extender</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Bracelet',
    tags: 'bracelet, pearl, gold, handmade, artisan',
    variants: [{ price: '112.00', sku: 'LM-B001', inventory_quantity: 5 }],
    collection: 'Bracelets',
  },
  {
    title: 'Delicate Chain Bracelet',
    body_html: '<p>An everyday essential — a fine gold-filled chain with a tiny hammered disc charm. Dainty, minimal, and endlessly wearable.</p><p><strong>Materials:</strong> 14k gold-filled chain and charm</p><p><strong>Length:</strong> 7 inches with 1-inch extender</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Bracelet',
    tags: 'bracelet, gold, chain, delicate, handmade, artisan',
    variants: [{ price: '68.00', sku: 'LM-B002', inventory_quantity: 8 }],
    collection: 'Bracelets',
  },
  {
    title: 'Gift Card — $50',
    body_html: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Gift Card',
    tags: 'gift card',
    variants: [{ price: '50.00', sku: 'LM-GC-50', requires_shipping: false }],
    collection: 'Gift Cards',
  },
  {
    title: 'Gift Card — $100',
    body_html: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Gift Card',
    tags: 'gift card',
    variants: [{ price: '100.00', sku: 'LM-GC-100', requires_shipping: false }],
    collection: 'Gift Cards',
  },
  {
    title: 'Gift Card — $200',
    body_html: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    vendor: 'Lua Mae Jewelry',
    product_type: 'Gift Card',
    tags: 'gift card',
    variants: [{ price: '200.00', sku: 'LM-GC-200', requires_shipping: false }],
    collection: 'Gift Cards',
  },
];

// ─── Pages ─────────────────────────────────────────────────

const PAGES = [
  {
    title: 'About',
    handle: 'about',
    template_suffix: 'about',
    body_html: '',
  },
  {
    title: 'Custom Orders',
    handle: 'contact',
    template_suffix: 'contact',
    body_html: '',
  },
  {
    title: 'Portfolio',
    handle: 'portfolio',
    template_suffix: 'portfolio',
    body_html: '',
  },
];

// ─── Main ──────────────────────────────────────────────────

async function main() {
  console.log('=== Lua Mae Jewelry — Shopify Store Setup ===\n');

  // 1. Create collections
  console.log('--- Creating collections ---');
  const collectionMap = {};
  for (const col of COLLECTIONS) {
    const res = await api('POST', '/custom_collections.json', {
      custom_collection: {
        title: col.title,
        body_html: col.body_html,
        sort_order: col.sort_order,
        published: true,
      },
    });
    if (res && res.custom_collection) {
      collectionMap[col.title] = res.custom_collection.id;
      console.log(`  Created collection: ${col.title} (${res.custom_collection.id})`);
    }
    await sleep(500); // rate limiting
  }

  // 2. Create products
  console.log('\n--- Creating products ---');
  for (const prod of PRODUCTS) {
    const productData = {
      title: prod.title,
      body_html: prod.body_html,
      vendor: prod.vendor,
      product_type: prod.product_type,
      tags: prod.tags,
      published: true,
      variants: prod.variants,
    };
    if (prod.options) productData.options = prod.options;

    const res = await api('POST', '/products.json', { product: productData });
    if (res && res.product) {
      console.log(`  Created product: ${prod.title} (${res.product.id})`);

      // Add to collection
      if (prod.collection && collectionMap[prod.collection]) {
        await api('POST', '/collects.json', {
          collect: {
            product_id: res.product.id,
            collection_id: collectionMap[prod.collection],
          },
        });
      }
    }
    await sleep(500);
  }

  // 3. Create pages
  console.log('\n--- Creating pages ---');
  for (const page of PAGES) {
    const res = await api('POST', '/pages.json', {
      page: {
        title: page.title,
        handle: page.handle,
        template_suffix: page.template_suffix,
        body_html: page.body_html,
        published: true,
      },
    });
    if (res && res.page) {
      console.log(`  Created page: ${page.title} (${res.page.id}) — template: page.${page.template_suffix}`);
    }
    await sleep(500);
  }

  // 4. Create navigation menus
  console.log('\n--- Creating navigation menus ---');

  // Main menu
  const mainMenuRes = await api('POST', '/menus.json', {
    menu: {
      title: 'Main menu',
      handle: 'main-menu',
      links: [
        { title: 'Home', url: '/' },
        { title: 'Shop', url: '/collections/all' },
        { title: 'Portfolio', url: '/pages/portfolio' },
        { title: 'About', url: '/pages/about' },
        { title: 'Custom Orders', url: '/pages/contact' },
      ],
    },
  });
  if (mainMenuRes) {
    console.log('  Created main menu');
  } else {
    console.log('  Note: Navigation menus may need to be created manually in Shopify admin');
    console.log('  (The Menus API may not be available on all plans)');
  }

  // Footer shop menu
  await api('POST', '/menus.json', {
    menu: {
      title: 'Footer - Shop',
      handle: 'footer-shop',
      links: [
        { title: 'Necklaces', url: '/collections/necklaces' },
        { title: 'Earrings', url: '/collections/earrings' },
        { title: 'Rings', url: '/collections/rings' },
        { title: 'Bracelets', url: '/collections/bracelets' },
        { title: 'Gift Cards', url: '/collections/gift-cards' },
      ],
    },
  });

  // Footer more menu
  await api('POST', '/menus.json', {
    menu: {
      title: 'Footer - More',
      handle: 'footer-more',
      links: [
        { title: 'Portfolio', url: '/pages/portfolio' },
        { title: 'About', url: '/pages/about' },
        { title: 'Custom Orders', url: '/pages/contact' },
      ],
    },
  });

  console.log('\n=== Setup complete! ===');
  console.log('\nNext steps:');
  console.log('  1. Upload the theme: cd shopify-theme && shopify theme push');
  console.log('  2. Upload product images in Shopify admin');
  console.log('  3. Upload logo images in theme editor (Customize > Header/Footer)');
  console.log('  4. Add portfolio gallery images in theme editor (Portfolio page)');
  console.log('  5. Set social media links in theme settings');
  console.log('  6. Configure navigation menus if not auto-created');
}

main().catch(console.error);
