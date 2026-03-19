#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const STORE = 'jg6zrm-ii.myshopify.com';
const API_VERSION = '2024-10';
const GQL_URL = `https://${STORE}/admin/api/${API_VERSION}/graphql.json`;
const REST_URL = `https://${STORE}/admin/api/${API_VERSION}`;

const configPath = path.join(process.env.HOME, 'Library/Preferences/shopify-cli-kit-nodejs/config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const sessionStore = JSON.parse(config.sessionStore);
const session = Object.values(sessionStore['accounts.shopify.com'])[0];
const ACCESS_TOKEN = session.identity.accessToken;

async function gql(query, variables = {}) {
  const res = await fetch(GQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ACCESS_TOKEN}` },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (data.errors) console.error('GQL errors:', JSON.stringify(data.errors, null, 2));
  return data;
}

async function rest(method, endpoint, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': ACCESS_TOKEN },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${REST_URL}${endpoint}`, opts);
  return res.json();
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function createRings() {
  console.log('\n--- Creating ring products with size variants ---');

  const rings = [
    {
      title: 'Woven Silver Ring',
      descriptionHtml: '<p>Sterling silver wire woven into an intricate band. The organic texture makes each ring truly one of a kind.</p><p><strong>Materials:</strong> Sterling silver wire</p>',
      productType: 'Ring',
      tags: ['ring', 'silver', 'woven', 'handmade', 'artisan'],
      price: '95.00',
      skuBase: 'LM-R001',
      sizes: ['6', '7', '8'],
    },
    {
      title: 'Twisted Band Ring',
      descriptionHtml: '<p>A graceful twist of gold-filled wire creates a minimalist statement ring. Comfortable enough for everyday wear.</p><p><strong>Materials:</strong> 14k gold-filled wire</p>',
      productType: 'Ring',
      tags: ['ring', 'gold', 'twisted', 'band', 'handmade', 'artisan'],
      price: '78.00',
      skuBase: 'LM-R002',
      sizes: ['6', '7', '8'],
    },
  ];

  for (const ring of rings) {
    // Create product with options and values included
    const query = `
      mutation productCreate($input: ProductInput!) {
        productCreate(input: $input) {
          product {
            id
            title
            variants(first: 10) {
              edges { node { id title } }
            }
          }
          userErrors { field message }
        }
      }
    `;
    const input = {
      title: ring.title,
      descriptionHtml: ring.descriptionHtml,
      productType: ring.productType,
      tags: ring.tags,
      vendor: 'Lua Mae Jewelry',
      options: ring.sizes.map(s => s), // will be set via variants
    };

    // Use REST API instead which handles options+variants better
    const restRes = await rest('POST', '/products.json', {
      product: {
        title: ring.title,
        body_html: ring.descriptionHtml,
        vendor: 'Lua Mae Jewelry',
        product_type: ring.productType,
        tags: ring.tags.join(', '),
        options: [{ name: 'Size' }],
        variants: ring.sizes.map((size, i) => ({
          option1: size,
          price: ring.price,
          sku: `${ring.skuBase}-${size}`,
          inventory_management: 'shopify',
          inventory_quantity: 3,
        })),
      },
    });

    if (restRes.product) {
      console.log(`  Created: ${restRes.product.title} with ${restRes.product.variants.length} size variants`);
    } else {
      console.log(`  Error:`, restRes.errors || restRes);
    }
    await sleep(500);
  }
}

async function createPages() {
  console.log('\n--- Creating pages via REST API ---');

  const pages = [
    { title: 'About', handle: 'about', template_suffix: 'about', body_html: '' },
    { title: 'Custom Orders', handle: 'contact', template_suffix: 'contact', body_html: '' },
    { title: 'Portfolio', handle: 'portfolio', template_suffix: 'portfolio', body_html: '' },
  ];

  for (const page of pages) {
    const res = await rest('POST', '/pages.json', { page });
    if (res.page) {
      console.log(`  Created: ${res.page.title} (/${res.page.handle}) → template: page.${page.template_suffix}`);
    } else {
      console.log(`  Error creating ${page.title}:`, res.errors || res);
    }
    await sleep(500);
  }
}

async function createMenus() {
  console.log('\n--- Checking/creating navigation menus ---');

  // Try REST API for menus
  // First check if main-menu exists
  const existingRes = await rest('GET', '/menus.json');
  if (existingRes.errors) {
    console.log('  Menus API not available via REST either. You\'ll need to set these up manually:');
    console.log('  Go to: Online Store > Navigation');
    console.log('    Main menu: Home, Shop (/collections/all), Portfolio (/pages/portfolio), About (/pages/about), Custom Orders (/pages/contact)');
    console.log('    Footer - Shop: Necklaces, Earrings, Rings, Bracelets, Gift Cards (link to each /collections/...)');
    console.log('    Footer - More: Portfolio, About, Custom Orders');
    return;
  }

  console.log('  Existing menus:', existingRes.menus?.map(m => m.title).join(', ') || 'none');
}

async function main() {
  console.log('=== Lua Mae — Fixing remaining items ===');

  // Test auth
  const test = await gql('{ shop { name } }');
  console.log(`Connected to: ${test.data?.shop?.name}`);

  await createRings();
  await createPages();
  await createMenus();

  console.log('\n=== Done! ===');
  console.log('Preview: https://jg6zrm-ii.myshopify.com?preview_theme_id=159936512221');
}

main().catch(console.error);
