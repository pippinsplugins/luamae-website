#!/usr/bin/env node

/**
 * Setup script using the Shopify CLI's stored auth token.
 * Creates collections, products, pages, and menus.
 */

const fs = require('fs');
const path = require('path');

const STORE = 'jg6zrm-ii.myshopify.com';
const API_VERSION = '2024-10';
const GQL_URL = `https://${STORE}/admin/api/${API_VERSION}/graphql.json`;

// Read the CLI's stored session token
const configPath = path.join(
  process.env.HOME,
  'Library/Preferences/shopify-cli-kit-nodejs/config.json'
);
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const sessionStore = JSON.parse(config.sessionStore);
const session = Object.values(sessionStore['accounts.shopify.com'])[0];
const ACCESS_TOKEN = session.identity.accessToken;

async function gql(query, variables = {}) {
  const res = await fetch(GQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (data.errors) {
    console.error('GraphQL errors:', JSON.stringify(data.errors, null, 2));
  }
  return data;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── Collections ───────────────────────────────────────────
const COLLECTIONS = [
  { title: 'Necklaces', desc: 'Handcrafted artisan necklaces, each one uniquely made.', ruleColumn: 'TYPE', ruleCondition: 'Necklace' },
  { title: 'Earrings', desc: 'Handcrafted artisan earrings designed to catch the light.', ruleColumn: 'TYPE', ruleCondition: 'Earrings' },
  { title: 'Rings', desc: 'Handcrafted artisan rings — each one uniquely yours.', ruleColumn: 'TYPE', ruleCondition: 'Ring' },
  { title: 'Bracelets', desc: 'Handcrafted artisan bracelets for everyday elegance.', ruleColumn: 'TYPE', ruleCondition: 'Bracelet' },
  { title: 'Gift Cards', desc: 'Give the gift of handcrafted jewelry.', ruleColumn: 'TAG', ruleCondition: 'gift card' },
];

async function createCollections() {
  console.log('\n--- Creating smart collections ---');
  for (const col of COLLECTIONS) {
    const query = `
      mutation collectionCreate($input: CollectionInput!) {
        collectionCreate(input: $input) {
          collection { id title handle }
          userErrors { field message }
        }
      }
    `;
    const input = {
      title: col.title,
      descriptionHtml: `<p>${col.desc}</p>`,
      ruleSet: {
        appliedDisjunctively: false,
        rules: [{ column: col.ruleColumn, relation: 'EQUALS', condition: col.ruleCondition }],
      },
    };
    const res = await gql(query, { input });
    if (res.data?.collectionCreate?.collection) {
      console.log(`  Created: ${res.data.collectionCreate.collection.title} (${res.data.collectionCreate.collection.handle})`);
    } else {
      console.log(`  Error creating ${col.title}:`, res.data?.collectionCreate?.userErrors || res.errors);
    }
    await sleep(500);
  }
}

// ─── Products ──────────────────────────────────────────────
const PRODUCTS = [
  {
    title: 'Golden Vine Necklace',
    descriptionHtml: '<p>Inspired by the delicate tendrils of climbing vines, this hand-formed necklace features organically shaped gold-filled wire that gently curves along the collarbone. Each vine detail is individually hammered and shaped, making every piece one of a kind.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Length:</strong> 18 inches with 2-inch extender</p><p><strong>Care:</strong> Store in provided pouch. Avoid contact with water and chemicals.</p>',
    productType: 'Necklace',
    tags: ['necklace', 'gold', 'handmade', 'artisan'],
    variants: [{ price: '128.00', sku: 'LM-N001' }],
  },
  {
    title: 'Amber Pendant Necklace',
    descriptionHtml: '<p>A warm, glowing amber stone cradled in hand-formed gold wire. This pendant catches the light beautifully and sits perfectly at the collarbone.</p><p><strong>Materials:</strong> Natural amber, 14k gold-filled wire</p><p><strong>Length:</strong> 16 inches with 2-inch extender</p>',
    productType: 'Necklace',
    tags: ['necklace', 'amber', 'gold', 'handmade', 'artisan'],
    variants: [{ price: '145.00', sku: 'LM-N002' }],
  },
  {
    title: 'Layered Chain Necklace',
    descriptionHtml: '<p>Delicate layers of hand-linked chain create an effortlessly elegant look. Three strands at varying lengths add dimension and movement.</p><p><strong>Materials:</strong> 14k gold-filled chain</p><p><strong>Length:</strong> 16, 18, and 20 inches</p>',
    productType: 'Necklace',
    tags: ['necklace', 'gold', 'layered', 'chain', 'handmade', 'artisan'],
    variants: [{ price: '98.00', sku: 'LM-N003' }],
  },
  {
    title: 'Crescent Moon Earrings',
    descriptionHtml: '<p>Hand-hammered crescent shapes catch the light with every movement. Lightweight and comfortable for all-day wear.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Length:</strong> 1.5 inches</p>',
    productType: 'Earrings',
    tags: ['earrings', 'gold', 'crescent', 'moon', 'handmade', 'artisan'],
    variants: [{ price: '86.00', sku: 'LM-E001' }],
  },
  {
    title: 'Hammered Gold Hoops',
    descriptionHtml: '<p>Classic hoops with artisan character. Each pair is individually hammered for a beautiful textured finish that\'s uniquely yours.</p><p><strong>Materials:</strong> 14k gold-filled wire, hand-hammered</p><p><strong>Diameter:</strong> 1.25 inches</p>',
    productType: 'Earrings',
    tags: ['earrings', 'gold', 'hoops', 'hammered', 'handmade', 'artisan'],
    variants: [{ price: '72.00', sku: 'LM-E002' }],
  },
  {
    title: 'Leaf Drop Earrings',
    descriptionHtml: '<p>Delicate leaf shapes dangle from minimal ear wires. Inspired by the first leaves of spring, these earrings bring organic beauty to any outfit.</p><p><strong>Materials:</strong> Sterling silver wire</p><p><strong>Length:</strong> 2 inches</p>',
    productType: 'Earrings',
    tags: ['earrings', 'silver', 'leaf', 'drop', 'handmade', 'artisan'],
    variants: [{ price: '64.00', sku: 'LM-E003' }],
  },
  {
    title: 'Woven Silver Ring',
    descriptionHtml: '<p>Sterling silver wire woven into an intricate band. The organic texture makes each ring truly one of a kind.</p><p><strong>Materials:</strong> Sterling silver wire</p>',
    productType: 'Ring',
    tags: ['ring', 'silver', 'woven', 'handmade', 'artisan'],
    options: ['Size'],
    variants: [
      { price: '95.00', sku: 'LM-R001-6', optionValues: [{ optionName: 'Size', name: '6' }] },
      { price: '95.00', sku: 'LM-R001-7', optionValues: [{ optionName: 'Size', name: '7' }] },
      { price: '95.00', sku: 'LM-R001-8', optionValues: [{ optionName: 'Size', name: '8' }] },
    ],
  },
  {
    title: 'Twisted Band Ring',
    descriptionHtml: '<p>A graceful twist of gold-filled wire creates a minimalist statement ring. Comfortable enough for everyday wear.</p><p><strong>Materials:</strong> 14k gold-filled wire</p>',
    productType: 'Ring',
    tags: ['ring', 'gold', 'twisted', 'band', 'handmade', 'artisan'],
    options: ['Size'],
    variants: [
      { price: '78.00', sku: 'LM-R002-6', optionValues: [{ optionName: 'Size', name: '6' }] },
      { price: '78.00', sku: 'LM-R002-7', optionValues: [{ optionName: 'Size', name: '7' }] },
      { price: '78.00', sku: 'LM-R002-8', optionValues: [{ optionName: 'Size', name: '8' }] },
    ],
  },
  {
    title: 'Pearl Drop Bracelet',
    descriptionHtml: '<p>Freshwater pearls strung along a delicate gold chain. Simple elegance that transitions from day to evening effortlessly.</p><p><strong>Materials:</strong> Freshwater pearls, 14k gold-filled chain</p><p><strong>Length:</strong> 7 inches with 1-inch extender</p>',
    productType: 'Bracelet',
    tags: ['bracelet', 'pearl', 'gold', 'handmade', 'artisan'],
    variants: [{ price: '112.00', sku: 'LM-B001' }],
  },
  {
    title: 'Delicate Chain Bracelet',
    descriptionHtml: '<p>An everyday essential — a fine gold-filled chain with a tiny hammered disc charm. Dainty, minimal, and endlessly wearable.</p><p><strong>Materials:</strong> 14k gold-filled chain and charm</p><p><strong>Length:</strong> 7 inches with 1-inch extender</p>',
    productType: 'Bracelet',
    tags: ['bracelet', 'gold', 'chain', 'delicate', 'handmade', 'artisan'],
    variants: [{ price: '68.00', sku: 'LM-B002' }],
  },
  {
    title: 'Gift Card — $50',
    descriptionHtml: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    productType: 'Gift Card',
    tags: ['gift card'],
    variants: [{ price: '50.00', sku: 'LM-GC-50' }],
  },
  {
    title: 'Gift Card — $100',
    descriptionHtml: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    productType: 'Gift Card',
    tags: ['gift card'],
    variants: [{ price: '100.00', sku: 'LM-GC-100' }],
  },
  {
    title: 'Gift Card — $200',
    descriptionHtml: '<p>Give the gift of handcrafted jewelry. This digital gift card can be redeemed on any item in the Lua Mae shop.</p>',
    productType: 'Gift Card',
    tags: ['gift card'],
    variants: [{ price: '200.00', sku: 'LM-GC-200' }],
  },
];

async function createProducts() {
  console.log('\n--- Creating products ---');
  for (const prod of PRODUCTS) {
    const input = {
      title: prod.title,
      descriptionHtml: prod.descriptionHtml,
      productType: prod.productType,
      tags: prod.tags,
      vendor: 'Lua Mae Jewelry',
    };

    // For products with options (like rings with sizes)
    if (prod.options) {
      input.productOptions = prod.options.map(name => ({ name, values: [] }));
    }

    const query = `
      mutation productCreate($input: ProductInput!) {
        productCreate(input: $input) {
          product { id title handle }
          userErrors { field message }
        }
      }
    `;
    const res = await gql(query, { input });
    const created = res.data?.productCreate?.product;
    if (created) {
      console.log(`  Created: ${created.title} (${created.handle})`);

      // Create variants
      for (const v of prod.variants) {
        const variantInput = {
          productId: created.id,
          price: v.price,
          sku: v.sku,
        };
        if (v.optionValues) {
          variantInput.optionValues = v.optionValues;
        }
        const varQuery = `
          mutation productVariantCreate($input: ProductVariantInput!) {
            productVariantCreate(input: $input) {
              productVariant { id title price }
              userErrors { field message }
            }
          }
        `;
        await gql(varQuery, { input: variantInput });
        await sleep(300);
      }
    } else {
      console.log(`  Error creating ${prod.title}:`, res.data?.productCreate?.userErrors || res.errors);
    }
    await sleep(500);
  }
}

// ─── Pages ─────────────────────────────────────────────────
const PAGES = [
  {
    title: 'About',
    handle: 'about',
    templateSuffix: 'about',
    body: '',
  },
  {
    title: 'Custom Orders',
    handle: 'contact',
    templateSuffix: 'contact',
    body: '',
  },
  {
    title: 'Portfolio',
    handle: 'portfolio',
    templateSuffix: 'portfolio',
    body: '',
  },
];

async function createPages() {
  console.log('\n--- Creating pages ---');
  for (const page of PAGES) {
    const query = `
      mutation pageCreate($page: PageCreateInput!) {
        pageCreate(page: $page) {
          page { id title handle }
          userErrors { field message }
        }
      }
    `;
    const input = {
      title: page.title,
      handle: page.handle,
      templateSuffix: page.templateSuffix,
      body: page.body,
    };
    const res = await gql(query, { page: input });
    const created = res.data?.pageCreate?.page;
    if (created) {
      console.log(`  Created: ${created.title} → template: page.${page.templateSuffix}`);
    } else {
      console.log(`  Error creating ${page.title}:`, res.data?.pageCreate?.userErrors || res.errors);
    }
    await sleep(500);
  }
}

// ─── Navigation Menus ──────────────────────────────────────
async function createMenus() {
  console.log('\n--- Creating navigation menus ---');

  const menuQuery = `
    mutation menuCreate($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
      menuCreate(title: $title, handle: $handle, items: $items) {
        menu { id title handle }
        userErrors { field message }
      }
    }
  `;

  // Main menu
  let res = await gql(menuQuery, {
    title: 'Main menu',
    handle: 'main-menu',
    items: [
      { title: 'Home', type: 'HTTP', url: '/' },
      { title: 'Shop', type: 'HTTP', url: '/collections/all' },
      { title: 'Portfolio', type: 'HTTP', url: '/pages/portfolio' },
      { title: 'About', type: 'HTTP', url: '/pages/about' },
      { title: 'Custom Orders', type: 'HTTP', url: '/pages/contact' },
    ],
  });
  if (res.data?.menuCreate?.menu) {
    console.log('  Created: Main menu');
  } else {
    console.log('  Main menu note:', res.data?.menuCreate?.userErrors?.[0]?.message || 'May need manual creation');
  }
  await sleep(500);

  // Footer shop menu
  res = await gql(menuQuery, {
    title: 'Footer - Shop',
    handle: 'footer-shop',
    items: [
      { title: 'Necklaces', type: 'HTTP', url: '/collections/necklaces' },
      { title: 'Earrings', type: 'HTTP', url: '/collections/earrings' },
      { title: 'Rings', type: 'HTTP', url: '/collections/rings' },
      { title: 'Bracelets', type: 'HTTP', url: '/collections/bracelets' },
      { title: 'Gift Cards', type: 'HTTP', url: '/collections/gift-cards' },
    ],
  });
  if (res.data?.menuCreate?.menu) console.log('  Created: Footer - Shop');
  await sleep(500);

  // Footer more menu
  res = await gql(menuQuery, {
    title: 'Footer - More',
    handle: 'footer-more',
    items: [
      { title: 'Portfolio', type: 'HTTP', url: '/pages/portfolio' },
      { title: 'About', type: 'HTTP', url: '/pages/about' },
      { title: 'Custom Orders', type: 'HTTP', url: '/pages/contact' },
    ],
  });
  if (res.data?.menuCreate?.menu) console.log('  Created: Footer - More');
}

// ─── Main ──────────────────────────────────────────────────
async function main() {
  console.log('=== Lua Mae Jewelry — Shopify Store Setup ===');
  console.log(`Store: ${STORE}`);

  // Quick auth test
  const testRes = await gql('{ shop { name } }');
  if (testRes.data?.shop?.name) {
    console.log(`Connected to: ${testRes.data.shop.name}`);
  } else {
    console.error('Auth failed:', testRes.errors || testRes);
    process.exit(1);
  }

  await createCollections();
  await createProducts();
  await createPages();
  await createMenus();

  console.log('\n=== Setup complete! ===');
  console.log('\nPreview: https://jg6zrm-ii.myshopify.com?preview_theme_id=159936512221');
  console.log('Editor:  https://jg6zrm-ii.myshopify.com/admin/themes/159936512221/editor');
}

main().catch(console.error);
