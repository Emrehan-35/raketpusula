/**
 * RaketPusula — masatenisi.com Ticimax Katalog Senkronizasyon Scripti
 * --------------------------------------------------------------------------
 * GitHub Actions tarafından (Node 20+ native fetch, sıfır npm bağımlılığı)
 * günlük çalıştırılır. masatenisi.com üzerindeki 5 ana kategorinin tüm
 * sayfalarını (?sayfa=1..N) tarar ve `data/masatenisi-synced.js` + `.json`
 * dosyalarına işler.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_JS = path.join(ROOT, 'data', 'masatenisi-synced.js');
const OUT_JSON = path.join(ROOT, 'data', 'masatenisi-synced.json');

const CATEGORIES = [
  { category: 'blade', url: 'https://www.masatenisi.com/tahtalar' },
  { category: 'smooth', url: 'https://www.masatenisi.com/duz-lastikler' },
  { category: 'short_pips', url: 'https://www.masatenisi.com/kisa-tirtiklar-' },
  { category: 'long_pips', url: 'https://www.masatenisi.com/uzun-tirtiklar' },
  { category: 'anti', url: 'https://www.masatenisi.com/anti-lastikler-' }
];

const BRAND_MAP = {
  'andro': 'Andro',
  'arbalest': 'Arbalest',
  'butterfly': 'Butterfly',
  'dhs': 'DHS',
  'donic': 'Donic',
  'dr. neubauer': 'Dr. Neubauer',
  'dr neubauer': 'Dr. Neubauer',
  'friendship': 'Friendship',
  'friendship / lkt': 'Friendship',
  'lkt': 'Friendship',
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
  if (rawBrand) {
    return rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1).toLowerCase();
  }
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

function extractProductsFromTicimax(html, category) {
  const items = [];
  const parts = html.split(/<div\s+class="ItemOrj\s+col-/i);
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i].slice(0, 4000);
    if (block.includes('{{')) continue; // Handlebars şablon bloğunu atla

    const nameMatch = block.match(/<div\s+class="productName[^"]*"[^>]*>\s*<a[^>]+href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/i);
    if (!nameMatch) continue;

    let href = nameMatch[1].trim();
    const rawTitle = decodeHtml(nameMatch[2].replace(/<[^>]+>/g, ''));
    if (!rawTitle || rawTitle.length < 2) continue;

    if (href.startsWith('/')) href = 'https://www.masatenisi.com' + href;
    else if (!href.startsWith('http')) href = 'https://www.masatenisi.com/' + href;

    const brandMatch = block.match(/<div\s+class="productMarka"[^>]*>([\s\S]*?)<\/div>/i);
    const rawBrand = brandMatch ? decodeHtml(brandMatch[1]) : '';
    const brand = normalizeBrand(rawBrand, rawTitle);

    const priceMatch = block.match(/<span\s+class="discountPriceSpan"[^>]*>([\s\S]*?)<\/span>/i);
    const hasKdv = /discountKdv|\+\s*KDV/i.test(block);
    const priceTry = priceMatch ? parseTurkishPrice(priceMatch[1], hasKdv) : 0;

    const inStock = !/(?:tükendi|tukendi|stokta yok|out of stock)/i.test(block);

    items.push({
      id: `mt-${category}-${slugify(rawTitle).slice(0, 42)}`,
      name: rawTitle,
      brand,
      category,
      priceTry,
      inStock,
      url: href
    });
  }
  return items;
}

async function main() {
  const collected = new Map();
  const counts = {};
  let successPages = 0;

  for (const entry of CATEGORIES) {
    let catCount = 0;
    let maxSayfa = 25;
    for (let page = 1; page <= maxSayfa; page++) {
      const url = page === 1 ? entry.url : `${entry.url}?sayfa=${page}`;
      try {
        const html = await fetchHtml(url);
        if (page === 1) {
          const sayfaNums = [...html.matchAll(/\?sayfa=(\d+)/g)].map((m) => Number(m[1])).filter((n) => n > 0 && n < 50);
          if (sayfaNums.length) maxSayfa = Math.max(...sayfaNums);
          else maxSayfa = 1;
        }
        const found = extractProductsFromTicimax(html, entry.category);
        if (!found.length) break;
        successPages++;
        let addedOnPage = 0;
        for (const item of found) {
          const key = `${item.category}:${item.url}`;
          if (!collected.has(key)) {
            collected.set(key, item);
            catCount++;
            addedOnPage++;
          }
        }
        if (addedOnPage === 0) break;
        await sleep(350);
      } catch (err) {
        console.warn(`Atlandı (${url}): ${err.message}`);
        break;
      }
    }
    counts[entry.category] = catCount;
    console.log(`${entry.category}: ${catCount} ürün`);
  }

  const items = Array.from(collected.values());
  if (items.length === 0) {
    console.log('Hiç ürün çıkarılamadı; mevcut data/masatenisi-synced.js korunuyor.');
    process.exit(0);
  }

  const payload = {
    lastUpdated: new Date().toISOString().slice(0, 10),
    source: 'masatenisi.com',
    totalSynced: items.length,
    categoryCounts: counts,
    pagesScanned: successPages,
    items
  };

  const jsOutput =
`/* ==========================================================================
   RaketPusula — masatenisi.com Otomatik Senkronizasyon Verisi
   Güncelleme: ${payload.lastUpdated} | Toplam: ${payload.totalSynced} ürün
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.SYNCED_CATALOG = ${JSON.stringify(payload, null, 2)};
`;

  fs.writeFileSync(OUT_JS, jsOutput, 'utf8');
  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Senkronizasyon tamamlandı: toplam ${items.length} ürün yazıldı.`);
}

main().catch((err) => {
  console.error('Senkronizasyon hatası:', err);
  process.exit(0);
});
