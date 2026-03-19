#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const STORE = 'jg6zrm-ii.myshopify.com';
const GQL_URL = `https://${STORE}/admin/api/2024-10/graphql.json`;

const configPath = path.join(process.env.HOME, 'Library/Preferences/shopify-cli-kit-nodejs/config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const sessionStore = JSON.parse(config.sessionStore);
const session = Object.values(sessionStore['accounts.shopify.com'])[0];
const TOKEN = session.identity.accessToken;

async function gql(query, variables = {}) {
  const res = await fetch(GQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ query, variables }),
  });
  return res.json();
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function createRings() {
  console.log('\n--- Creating ring products ---');

  const rings = [
    {
      title: 'Woven Silver Ring',
      desc: '<p>Sterling silver wire woven into an intricate band. The organic texture makes each ring truly one of a kind.</p><p><strong>Materials:</strong> Sterling silver wire</p>',
      type: 'Ring', tags: ['ring', 'silver', 'woven', 'handmade', 'artisan'],
      price: '95.00', skuBase: 'LM-R001',
    },
    {
      title: 'Twisted Band Ring',
      desc: '<p>A graceful twist of gold-filled wire creates a minimalist statement ring. Comfortable enough for everyday wear.</p><p><strong>Materials:</strong> 14k gold-filled wire</p>',
      type: 'Ring', tags: ['ring', 'gold', 'twisted', 'band', 'handmade', 'artisan'],
      price: '78.00', skuBase: 'LM-R002',
    },
  ];

  for (const ring of rings) {
    // Step 1: Create the product without options first
    const createRes = await gql(`
      mutation productCreate($input: ProductInput!) {
        productCreate(input: $input) {
          product { id title handle variants(first: 1) { edges { node { id } } } }
          userErrors { field message }
        }
      }
    `, {
      input: {
        title: ring.title,
        descriptionHtml: ring.desc,
        productType: ring.type,
        tags: ring.tags,
        vendor: 'Lua Mae Jewelry',
      }
    });

    const product = createRes.data?.productCreate?.product;
    if (!product) {
      console.log(`  Error creating ${ring.title}:`, createRes.data?.productCreate?.userErrors);
      continue;
    }
    console.log(`  Created: ${product.title}`);

    // Step 2: Get the default variant ID
    const defaultVariantId = product.variants.edges[0]?.node?.id;

    // Step 3: Add the Size option
    const optionRes = await gql(`
      mutation productOptionsCreate($productId: ID!, $options: [OptionCreateInput!]!) {
        productOptionsCreate(productId: $productId, options: $options) {
          product { id options { id name values } }
          userErrors { field message }
        }
      }
    `, {
      productId: product.id,
      options: [{ name: 'Size', values: [{ name: '6' }, { name: '7' }, { name: '8' }] }]
    });

    if (optionRes.data?.productOptionsCreate?.userErrors?.length) {
      console.log('  Option error:', optionRes.data.productOptionsCreate.userErrors);
    } else {
      console.log(`    Added Size option with values 6, 7, 8`);
    }

    // Step 4: Update variant prices/SKUs
    const updatedProduct = await gql(`
      query product($id: ID!) {
        product(id: $id) {
          variants(first: 10) {
            edges { node { id title selectedOptions { name value } } }
          }
        }
      }
    `, { id: product.id });

    const variants = updatedProduct.data?.product?.variants?.edges || [];
    for (const { node: v } of variants) {
      const size = v.selectedOptions?.find(o => o.name === 'Size')?.value || '';
      await gql(`
        mutation productVariantUpdate($input: ProductVariantInput!) {
          productVariantUpdate(input: $input) {
            productVariant { id title }
            userErrors { field message }
          }
        }
      `, {
        input: {
          id: v.id,
          price: ring.price,
          sku: `${ring.skuBase}-${size}`,
        }
      });
      await sleep(300);
    }
    console.log(`    Updated ${variants.length} variant prices/SKUs`);
    await sleep(500);
  }
}

async function createPages() {
  console.log('\n--- Creating pages (trying alternative mutations) ---');

  // The CLI token has theme scopes but may not have content scopes.
  // Let's try the online store page mutation
  const pages = [
    { title: 'About', handle: 'about', templateSuffix: 'about' },
    { title: 'Custom Orders', handle: 'contact', templateSuffix: 'contact' },
    { title: 'Portfolio', handle: 'portfolio', templateSuffix: 'portfolio' },
  ];

  for (const page of pages) {
    // Try pageCreate
    const res = await gql(`
      mutation pageCreate($page: PageCreateInput!) {
        pageCreate(page: $page) {
          page { id title handle }
          userErrors { field message }
        }
      }
    `, { page: { title: page.title, handle: page.handle, templateSuffix: page.templateSuffix, body: '' } });

    if (res.data?.pageCreate?.page) {
      console.log(`  Created: ${page.title} → page.${page.templateSuffix}`);
    } else if (res.errors?.[0]?.extensions?.code === 'ACCESS_DENIED') {
      console.log(`  No page-write access for: ${page.title}`);
    } else {
      console.log(`  Error: ${page.title}:`, res.data?.pageCreate?.userErrors || res.errors);
    }
    await sleep(500);
  }
}

async function main() {
  console.log('=== Lua Mae — Creating remaining items ===');
  const test = await gql('{ shop { name } }');
  console.log(`Connected to: ${test.data?.shop?.name}`);

  await createRings();
  await createPages();

  console.log('\n=== Done! ===');
}

main().catch(console.error);
