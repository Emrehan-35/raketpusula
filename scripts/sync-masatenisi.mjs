/**
 * RaketPusula — 3 Güvenilir Türkiye Mağazası Otomatik Katalog Senkronizasyonu
 * --------------------------------------------------------------------------
 * GitHub Actions tarafından (Node 20+ native fetch, sıfır npm bağımlılığı)
 * günlük çalıştırılır:
 * 1) masatenisi.com (Ticimax)
 * 2) masatenisi-market.com / Deta Spor (IdeaSoft)
 * 3) spinspor.com.tr / Spin Spor (Ticimax)
 * Her ürün için yalnızca gerçekten satıldığı mağazanın doğrudan ürün linkini
 * ve güncel fiyatını `data/masatenisi-synced.js` + `.json` dosyalarına yazar.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_JS = path.join(ROOT, 'data', 'masatenisi-synced.js');
const OUT_JSON = path.join(ROOT, 'data', 'masatenisi-synced.json');

const BRAND_MAP = {
  'andro': 'Andro',
  'arbalest': 'Arbalest',
  'avalox': 'Avalox',
  'butterfly': 'Butterfly',
  'dhs': 'DHS',
  'donic': 'Donic',
  'dr. neubauer': 'Dr. Neubauer',
  'dr neubauer': 'Dr. Neubauer',
  'friendship': 'Friendship',
  'friendship / lkt': 'Friendship',
  'lkt': 'Friendship',
  'giant dragon': 'Giant Dragon',
  'gewo': 'Gewo',
  'joola': 'Joola',
  'kbs': 'KBS',
  'nittaku': 'Nittaku',
  'palio': 'Palio',
  'sanwei': 'Sanwei',
  'spinlord': 'Spinlord',
  'stiga': 'Stiga',
  'tibhar': 'Tibhar',
  'tsp': 'Victas',
  'tsp / victas': 'Victas',
  'victas': 'Victas',
  'werk': 'Werk',
  'xiom': 'Xiom',
  'yasaka': 'Yasaka',
  'yinhe': 'Yinhe'
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeBrand(rawBrand, productName) {
  const clean = decodeHtml(rawBrand).toLowerCase();
  if (clean && BRAND_MAP[clean]) return BRAND_MAP[clean];
  const lowerName = String(productName || '').toLowerCase();
  for (const [k, v] of Object.entries(BRAND_MAP)) {
    if (lowerName.includes(k)) return v;
  }
  if (clean) return clean.charAt(0).toUpperCase() + clean.slice(1);
  return 'Diğer';
}

function parseTurkishPrice(priceText, hasKdvSuffix) {
  const match = String(priceText || '').match(/([\d.]+,\d{2})/);
  if (!match) return 0;
  const normalized = match[1].replace(/\./g, '').replace(',', '.');
  const val = parseFloat(normalized);
  if (Number.isNaN(val)) return 0;
  return hasKdvSuffix ? Math.round(val * 1.2) : Math.round(val);
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[ıİ]/g, 'i')
    .replace(/[şŞ]/g, 's')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[üÜ]/g, 'u')
    .replace(/[öÖ]/g, 'o')
    .replace(/[çÇ]/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

function extractTicimax(html, category, storeId, storeName, baseOrigin) {
  const items = [];
  const parts = html.split(/<div\s+class="ItemOrj\s+col-/i);
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i].slice(0, 4200);
    if (block.includes('{{')) continue;

    const nameMatch = block.match(/<div\s+class="productName[^"]*"[^>]*>\s*<a[^>]+href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/i);
    if (!nameMatch) continue;

    let href = nameMatch[1].trim();
    const rawTitle = decodeHtml(nameMatch[2].replace(/<[^>]+>/g, ''));
    if (!rawTitle || rawTitle.length < 2) continue;

    if (href.startsWith('/')) href = baseOrigin + href;
    else if (!href.startsWith('http')) href = baseOrigin + '/' + href;

    const brandMatch = block.match(/<div\s+class="productMarka"[^>]*>([\s\S]*?)<\/div>/i);
    const rawBrand = brandMatch ? decodeHtml(brandMatch[1]) : '';
    const brand = normalizeBrand(rawBrand, rawTitle);

    const priceMatch = block.match(/<span\s+class="discountPriceSpan"[^>]*>([\s\S]*?)<\/span>/i);
    const hasKdv = /discountKdv|\+\s*KDV/i.test(block);
    let priceTry = priceMatch ? parseTurkishPrice(priceMatch[1], hasKdv) : 0;

    if (!priceTry) {
      const mPrice = block.match(/data-market-price="([\d.,]+)"/i);
      const mKdv = block.match(/data-market-price-kdv="([\d.,]+)"/i);
      if (mPrice) {
        const pVal = parseFloat(mPrice[1].replace(',', '.')) || 0;
        const kVal = mKdv ? (parseFloat(mKdv[1].replace(',', '.')) || 0) : 0;
        priceTry = Math.round(pVal + kVal);
      }
    }

    const inStock = !/(?:tükendi|tukendi|stokta yok|out of stock)/i.test(block);

    items.push({
      id: `mt-${storeId}-${category}-${slugify(rawTitle).slice(0, 38)}`,
      name: rawTitle,
      brand,
      category,
      storeId,
      storeName,
      priceTry,
      inStock,
      url: href
    });
  }
  return items;
}

function extractIdeaSoft(html, category, storeId, storeName, baseOrigin) {
  const items = [];
  const parts = html.split(/<div\s+class="showcase">\s*/i);
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i].slice(0, 3500);
    const titleMatch = block.match(/<div\s+class="showcase-title"[^>]*>\s*<a[^>]+href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/i);
    if (!titleMatch) continue;

    let href = titleMatch[1].trim();
    const rawTitle = decodeHtml(titleMatch[2].replace(/<[^>]+>/g, ''));
    if (!rawTitle || rawTitle.length < 2) continue;

    if (href.startsWith('/')) href = baseOrigin + href;
    else if (!href.startsWith('http')) href = baseOrigin + '/' + href;

    const brandMatch = block.match(/<div\s+class="showcase-brand"[^>]*>\s*(?:<a[^>]*>)?([\s\S]*?)(?:<\/a>)?\s*<\/div>/i);
    const rawBrand = brandMatch ? decodeHtml(brandMatch[1]) : '';
    const brand = normalizeBrand(rawBrand, rawTitle);

    const priceMatch = block.match(/<div\s+class="showcase-price-new"[^>]*>([\s\S]*?)<\/div>/i);
    const priceRaw = priceMatch ? priceMatch[1] : '';
    const hasKdv = /\+\s*KDV/i.test(priceRaw);
    const priceTry = priceMatch ? parseTurkishPrice(priceRaw, hasKdv) : 0;

    const inStock = !/(?:tükendi|stokta yok|out of stock)/i.test(block);

    items.push({
      id: `mt-${storeId}-${category}-${slugify(rawTitle).slice(0, 38)}`,
      name: rawTitle,
      brand,
      category,
      storeId,
      storeName,
      priceTry,
      inStock,
      url: href
    });
  }
  return items;
}

const STORE_TASKS = [
  {
    storeId: 'masatenisi_com',
    storeName: 'Masatenisi.com',
    baseOrigin: 'https://www.masatenisi.com',
    engine: 'ticimax',
    pageParam: 'sayfa',
    cats: [
      { category: 'blade', url: 'https://www.masatenisi.com/tahtalar' },
      { category: 'smooth', url: 'https://www.masatenisi.com/duz-lastikler' },
      { category: 'short_pips', url: 'https://www.masatenisi.com/kisa-tirtiklar-' },
      { category: 'long_pips', url: 'https://www.masatenisi.com/uzun-tirtiklar' },
      { category: 'anti', url: 'https://www.masatenisi.com/anti-lastikler-' }
    ]
  },
  {
    storeId: 'detaspor',
    storeName: 'Deta Spor',
    baseOrigin: 'https://www.masatenisi-market.com',
    engine: 'ideasoft',
    pageParam: 'tp',
    cats: [
      { category: 'blade', url: 'https://www.masatenisi-market.com/kategori/tahtalar' },
      { category: 'smooth', url: 'https://www.masatenisi-market.com/kategori/lastikler' },
      { category: 'short_pips', url: 'https://www.masatenisi-market.com/kategori/kisa-puturlu-lastikler' },
      { category: 'long_pips', url: 'https://www.masatenisi-market.com/kategori/uzun-puturlu-lastikler' },
      { category: 'anti', url: 'https://www.masatenisi-market.com/kategori/anti-lastikler' }
    ]
  },
  {
    storeId: 'spinspor',
    storeName: 'Spin Spor',
    baseOrigin: 'https://spinspor.com.tr',
    engine: 'ticimax',
    pageParam: 'sayfa',
    cats: [
      { category: 'blade', url: 'https://spinspor.com.tr/tahtalar' },
      { category: 'smooth', url: 'https://spinspor.com.tr/lastikler' },
      { category: 'short_pips', url: 'https://spinspor.com.tr/kisaatakputurlastikler' },
      { category: 'long_pips', url: 'https://spinspor.com.tr/uzunputurlastikler' }
    ]
  }
];

async function main() {
  const collected = new Map();
  const storeCounts = {};

  for (const store of STORE_TASKS) {
    let sCount = 0;
    for (const entry of store.cats) {
      let maxPage = 20;
      for (let page = 1; page <= maxPage; page++) {
        const url = page === 1 ? entry.url : `${entry.url}?${store.pageParam}=${page}`;
        try {
          const html = await fetchHtml(url);
          if (page === 1) {
            const rx = new RegExp(`\\?${store.pageParam}=(\\d+)`, 'g');
            const nums = [...html.matchAll(rx)].map((m) => Number(m[1])).filter((n) => n > 0 && n < 40);
            maxPage = nums.length ? Math.max(...nums) : 1;
          }
          const found = store.engine === 'ideasoft'
            ? extractIdeaSoft(html, entry.category, store.storeId, store.storeName, store.baseOrigin)
            : extractTicimax(html, entry.category, store.storeId, store.storeName, store.baseOrigin);
          if (!found.length) break;
          let added = 0;
          for (const item of found) {
            const key = `${item.storeId}:${item.category}:${item.url}`;
            if (!collected.has(key)) {
              collected.set(key, item);
              sCount++;
              added++;
            }
          }
          if (added === 0) break;
          await sleep(300);
        } catch (err) {
          console.warn(`Atlandı (${url}): ${err.message}`);
          break;
        }
      }
    }
    storeCounts[store.storeId] = sCount;
    console.log(`${store.storeName}: ${sCount} ürün`);
  }

  const items = Array.from(collected.values());
  if (items.length === 0) {
    console.log('Hiç ürün çıkarılamadı; mevcut data/masatenisi-synced.js korunuyor.');
    process.exit(0);
  }

  const payload = {
    lastUpdated: new Date().toISOString().slice(0, 10),
    source: 'Masatenisi.com, Deta Spor, Spin Spor',
    totalSynced: items.length,
    storeCounts,
    items
  };

  const jsOutput =
`/* ==========================================================================
   RaketPusula — 3 Güvenilir Mağaza Otomatik Senkronizasyon Verisi
   Güncelleme: ${payload.lastUpdated} | Toplam Kayıt: ${payload.totalSynced}
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.SYNCED_CATALOG = ${JSON.stringify(payload, null, 2)};
`;

  fs.writeFileSync(OUT_JS, jsOutput, 'utf8');
  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`3 mağaza senkronizasyonu tamamlandı: ${items.length} kayıt yazıldı.`);
}

main().catch((err) => {
  console.error('Senkronizasyon hatası:', err);
  process.exit(0);
});
