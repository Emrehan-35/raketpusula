/**
 * RaketPusula — masatenisi.com Otomatik Katalog Senkronizasyon Scripti
 * --------------------------------------------------------------------------
 * GitHub Actions tarafından (Node 20+ native fetch, sıfır npm bağımlılığı)
 * günlük çalıştırılır. masatenisi.com üzerindeki Tahtalar, Düz Lastikler,
 * Kısa Tırtıllar, Uzun Tırtıllar ve Anti Lastikler kategorilerini tarar,
 * fiyat/stok/URL bilgilerini `data/masatenisi-synced.js` dosyasına yazar.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_JS = path.join(ROOT, 'data', 'masatenisi-synced.js');
const OUT_JSON = path.join(ROOT, 'data', 'masatenisi-synced.json');

const KNOWN_BRANDS = [
  'Butterfly', 'Tibhar', 'Xiom', 'Yasaka', 'Donic', 'Stiga', 'Nittaku',
  'Andro', 'DHS', 'Victas', 'Gewo', 'Joola', 'Yinhe', 'Friendship',
  'Dr. Neubauer', 'Sanwei', 'Palio', 'Spinlord', 'Arbalest', 'TSP', 'KBS'
];

const CATEGORIES = [
  { category: 'blade', urls: ['https://www.masatenisi.com/tahtalar', 'https://www.masatenisi.com/tahta'] },
  { category: 'smooth', urls: ['https://www.masatenisi.com/duz-lastikler'] },
  { category: 'short_pips', urls: ['https://www.masatenisi.com/kisa-tirtillar'] },
  { category: 'long_pips', urls: ['https://www.masatenisi.com/uzun-tirtillar'] },
  { category: 'anti', urls: ['https://www.masatenisi.com/anti-lastikler'] }
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectBrand(name) {
  const lower = name.toLowerCase();
  for (const b of KNOWN_BRANDS) {
    if (lower.includes(b.toLowerCase())) return b;
  }
  if (lower.includes('lkt') || lower.includes('729')) return 'Friendship';
  return 'Diğer';
}

function parseTurkishPrice(text) {
  const match = text.match(/([\d.]+,\d{2})\s*(?:TL|₺)?/);
  if (!match) return 0;
  const normalized = match[1].replace(/\./g, '').replace(',', '.');
  const val = parseFloat(normalized);
  if (Number.isNaN(val)) return 0;
  // Eğer "+ KDV" yazıyorsa %20 KDV ekle
  if (/\+\s*kdv/i.test(text)) {
    return Math.round(val * 1.2);
  }
  return Math.round(val);
}

function slugify(str) {
  return str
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
      'User-Agent': 'Mozilla/5.0 (compatible; RaketPusulaSyncBot/1.0; +https://github.com)',
      'Accept': 'text/html,application/xhtml+xml'
    }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

function extractProductsFromHtml(html, category) {
  const items = [];
  // Yaygın OpenCart / T-Soft / Ticimax ürün kartı kalıplarını tara
  const cardRegex = /<(?:div|article|li)[^>]+class="[^"]*(?:product-layout|product-thumb|product-item|urun|showcase)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|article|li)>\s*(?=<(?:div|article|li)|$)/gi;
  let m;
  while ((m = cardRegex.exec(html)) !== null) {
    const block = m[1];
    const linkMatch = block.match(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i) ||
                      block.match(/<a[^>]+title="([^"]+)"[^>]+href="([^"]+)"/i);
    if (!linkMatch) continue;

    let href = linkMatch[1];
    let rawTitle = decodeHtml(linkMatch[2].replace(/<[^>]+>/g, ''));
    if (!rawTitle || rawTitle.length < 3) {
      const altMatch = block.match(/(?:title|alt)="([^"]{4,120})"/i);
      if (altMatch) rawTitle = decodeHtml(altMatch[1]);
    }
    if (!rawTitle || rawTitle.length < 3) continue;

    const priceMatch = block.match(/[\d.]+,\d{2}\s*(?:TL|₺)?(?:\s*\+\s*KDV)?/i);
    const priceTry = priceMatch ? parseTurkishPrice(priceMatch[0]) : 0;
    const inStock = !/(?:tükendi|stokta yok|out of stock)/i.test(block);

    if (href.startsWith('/')) href = 'https://www.masatenisi.com' + href;
    if (!href.startsWith('http')) continue;

    items.push({
      id: `mt-${category}-${slugify(rawTitle).slice(0, 36)}`,
      name: rawTitle,
      brand: detectBrand(rawTitle),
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
  let successPages = 0;

  for (const entry of CATEGORIES) {
    for (const baseUrl of entry.urls) {
      try {
        for (let page = 1; page <= 5; page++) {
          const url = page === 1 ? baseUrl : `${baseUrl}?page=${page}`;
          const html = await fetchHtml(url);
          const found = extractProductsFromHtml(html, entry.category);
          if (!found.length) break;
          successPages++;
          for (const item of found) {
            if (!collected.has(item.url)) {
              collected.set(item.url, item);
            }
          }
          await sleep(600);
        }
        break;
      } catch (err) {
        console.warn(`Atlandı (${baseUrl}): ${err.message}`);
      }
    }
  }

  const items = Array.from(collected.values());
  if (items.length === 0) {
    console.log('Hiç yeni ürün çıkarılamadı; mevcut data/masatenisi-synced.js korunuyor.');
    process.exit(0);
  }

  const payload = {
    lastUpdated: new Date().toISOString().slice(0, 10),
    source: 'masatenisi.com',
    totalSynced: items.length,
    pagesScanned: successPages,
    items
  };

  const jsOutput =
`/* ==========================================================================
   RaketPusula — masatenisi.com Otomatik Senkronizasyon Hedef Dosyası
   Otomatik oluşturuldu: ${payload.lastUpdated} (${payload.totalSynced} ürün)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.SYNCED_CATALOG = ${JSON.stringify(payload, null, 2)};
`;

  fs.writeFileSync(OUT_JS, jsOutput, 'utf8');
  fs.writeFileSync(OUT_JSON, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Senkronizasyon tamamlandı: ${items.length} ürün yazıldı.`);
}

main().catch((err) => {
  console.error('Senkronizasyon hatası:', err);
  process.exit(0); // Mevcut veriyi bozmadan güvenli çıkış
});
