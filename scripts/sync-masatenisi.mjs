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

function fixCategoryByName(name, category) {
  const ln = String(name || '')
    .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
    .replace(/[Şş]/g, 's').replace(/[Ğğ]/g, 'g').replace(/[Üü]/g, 'u')
    .replace(/[Öö]/g, 'o').replace(/[Çç]/g, 'c').toLowerCase();
  if (/\bxiom\s+musa\s+(asia|euro)\b/.test(ln)) return 'smooth';
  if (/feint\s*long|837\s*mystery|piranja|piranha|vertical\s*55/.test(ln)) return 'long_pips';
  if (/563\s*mystery|\b802\b/.test(ln)) return 'short_pips';
  return category;
}

function asciiLowerTr(str) {
  return String(str || '')
    .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
    .replace(/[Şş]/g, 's').replace(/[Ğğ]/g, 'g').replace(/[Üü]/g, 'u')
    .replace(/[Öö]/g, 'o').replace(/[Çç]/g, 'c').toLowerCase()
    .replace(/\u0307/g, '').replace(/\s+/g, ' ').trim();
}

function extractSpecsFromProductHtml(html, item) {
  const raw = {};
  const handlesRaw = [];
  const thickRaw = [];

  function addRaw(k, v) {
    const kk = decodeHtml(String(k || '').replace(/<[^>]+>/g, ' ')).replace(/[:\s]+$/, '').trim();
    const vv = decodeHtml(String(v || '').replace(/<[^>]+>/g, ' ')).trim();
    if (kk && vv && kk.length <= 50 && vv.length <= 200 && !(kk in raw)) raw[kk] = vv;
  }

  if (item.storeId === 'masatenisi_com' || item.storeId === 'spinspor') {
    const idx = html.indexOf('var productDetailModel = ');
    if (idx >= 0) {
      const start = html.indexOf('{', idx);
      let end = html.indexOf('; globalModel.', start);
      if (end < 0) end = html.indexOf(';globalModel.', start);
      if (start >= 0 && end > start) {
        try {
          const pm = JSON.parse(html.slice(start, end));
          if (Array.isArray(pm.customTechnicalDetails)) {
            for (const td of pm.customTechnicalDetails) {
              const vals = Array.isArray(td.degerler) ? td.degerler.map((d) => d && d.tanim).filter(Boolean) : [];
              if (td.tanim && vals.length) addRaw(td.tanim, vals.join(','));
            }
          }
          if (Array.isArray(pm.productVariantData)) {
            for (const vd of pm.productVariantData) {
              const tip = asciiLowerTr(vd.ekSecenekTipiTanim);
              const val = decodeHtml(vd.tanim);
              if (!tip || !val) continue;
              if (tip.includes('sap') && !handlesRaw.includes(val)) handlesRaw.push(val);
              if ((tip.includes('kalinlik') || tip.includes('sunger')) && !thickRaw.includes(val)) thickRaw.push(val);
            }
          }
        } catch {}
      }
    }
  }

  if (item.storeId === 'spinspor') {
    const sIdx = html.indexOf('id="divTabOzellikler"');
    if (sIdx >= 0) {
      const blk = html.slice(sIdx, Math.min(html.length, sIdx + 12000));
      for (const m of blk.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const tds = [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)];
        if (tds.length >= 2) addRaw(tds[0][1], tds[1][1]);
      }
      for (const m of blk.matchAll(/<li[^>]*>\s*<label[^>]*>([\s\S]*?)<\/label>\s*<span[^>]*>([\s\S]*?)<\/span>/gi)) {
        addRaw(m[1], m[2]);
      }
    }
  } else if (item.storeId === 'detaspor') {
    const dIdx = html.indexOf('product-detail-tab-content');
    if (dIdx >= 0) {
      const blk = html.slice(dIdx, Math.min(html.length, dIdx + 10000));
      for (const m of blk.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
        const tds = [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)];
        if (tds.length >= 2) addRaw(tds[0][1], tds[1][1]);
      }
    }
  }

  const specs = {};
  let rawClass = '', rawElast = '', rawAgirlik = '', rawKatman = '', rawSunger = '', rawSap = '', rawKalinlik = '', rawShore = '';
  for (const [k, v] of Object.entries(raw)) {
    const lk = asciiLowerTr(k);
    if (/^sinif/.test(lk) && !rawClass) rawClass = v;
    else if (/^elastikiyet/.test(lk) && !rawElast) rawElast = v;
    else if (/sunger.*sert|shore/.test(lk) && !rawShore) rawShore = v;
    else if (/^agirlik|ortalama\s*agirlik/.test(lk) && !rawAgirlik) rawAgirlik = v;
    else if (/^katman|tahta\s*yapisi/.test(lk) && !rawKatman) rawKatman = v;
    else if (/sunger/.test(lk) && !rawSunger) rawSunger = v;
    else if (/kalinlik/.test(lk) && !rawKalinlik) rawKalinlik = v;
    else if (/^sap/.test(lk) && !rawSap) rawSap = v;
  }

  if (rawClass) {
    const c = asciiLowerTr(rawClass).replace(/\s+/g, '');
    if (/off\+\+|off\+/.test(c)) specs.speedClass = 'OFF+';
    else if (/all\+,off-/.test(c)) specs.speedClass = 'OFF-';
    else if (/def/.test(c)) specs.speedClass = 'DEF';
    else if (/all\+/.test(c)) specs.speedClass = 'ALL+';
    else if (/all-|all/.test(c)) specs.speedClass = 'ALL';
    else if (/off-/.test(c)) specs.speedClass = 'OFF-';
    else if (/off/.test(c)) specs.speedClass = 'OFF';
  }

  if (item.category === 'blade' && rawKatman) {
    const k = asciiLowerTr(rawKatman);
    const n = asciiLowerTr(item.name);
    const isInner = /\bic\b|inner|innerforce|innershield|harimoto|franziska|apolonia|long\s*5|\b301\b/.test(k + ' ' + n);
    if (/(\d+)\s*(?:agac|kiso|kat|katman|ply|wood)?\s*\+\s*(\d+)/.test(k) && !/pro\s*wood/.test(k)) {
      const m = k.match(/(\d+)\s*(?:agac|kiso|kat|katman|ply|wood)?\s*\+\s*(\d+)/);
      const w = Number(m[1]), f = Number(m[2]);
      specs.plies = (w === 7 && f === 6) ? 7 : (w + f);
      specs.composition = isInner ? 'inner_carbon' : 'outer_carbon';
      specs.compositionLabel = w === 3 && f === 2 ? '3 Ağaç + 2 Karbon/Fiber (5 Katman)' : (isInner ? `${w} Ağaç + ${f} İç Karbon/Fiber` : `${w} Ağaç + ${f} Dış Karbon/Fiber`);
      specs.katmanRaw = rawKatman;
    } else if (/\b([134579])\b/.test(k)) {
      const p = Number(k.match(/\b([134579])\b/)[1]);
      specs.plies = p;
      specs.composition = `${p}_wood`;
      specs.compositionLabel = `${p} Katman Doğal Ağaç`;
      specs.katmanRaw = rawKatman;
    }
  }

  if (item.category === 'blade' && rawAgirlik) {
    const wm = rawAgirlik.replace(',', '.').match(/(\d+(?:\.\d+)?)/);
    if (wm) {
      const wv = Math.round(Number(wm[1]));
      if (wv >= 55 && wv <= 115) specs.weightG = wv;
    }
  }

  const hc = asciiLowerTr(`${rawElast} ${rawSunger} ${rawShore}`);
  if (/medium[\s\-/]*hard|orta[\s\-/]*sert/.test(hc)) specs.hardness = 'Orta-Sert';
  else if (/medium[\s\-/]*soft|orta[\s\-/]*yumusak/.test(hc)) specs.hardness = 'Orta-Yumuşak';
  else if (/hard|sert|stiff/.test(hc)) specs.hardness = 'Sert';
  else if (/soft|yumusak|flex/.test(hc)) specs.hardness = 'Yumuşak';
  else if (/medium|orta/.test(hc)) specs.hardness = 'Orta';

  if (item.category === 'blade') {
    const hSet = new Set();
    for (const hTok of [...handlesRaw, ...(rawSap ? rawSap.split(/[,/;]+|\bve\b/) : [])]) {
      const ht = asciiLowerTr(hTok);
      if (/\bfl\b|flared|konkav/.test(ht)) hSet.add('FL');
      else if (/\bst\b|straight|\bduz\b/.test(ht)) hSet.add('ST');
      else if (/\ban\b|anatomic|anatomik/.test(ht)) hSet.add('AN');
      else if (/\bpen\b|\bcp\b|penhold/.test(ht)) hSet.add('PEN');
    }
    if (hSet.size) specs.handles = Array.from(hSet);
  } else {
    const tSet = new Set();
    const tList = [...thickRaw];
    if (rawSunger && /mm|\box\b|\bmax\b/i.test(rawSunger)) tList.push(...rawSunger.split(/[,;/]+/));
    if (rawKalinlik && /mm|\box\b|\bmax\b|\d[.,]\d/i.test(rawKalinlik)) tList.push(...rawKalinlik.split(/[,;/]+/));
    for (const tok of tList) {
      const tt = asciiLowerTr(tok).replace(/,/g, '.');
      if (/\box\b|sungersiz/.test(tt)) tSet.add('OX (Süngersiz)');
      else if (/max/.test(tt)) tSet.add('Max');
      else if (/(\d(?:\.\d+)?)/.test(tt)) {
        const num = parseFloat(tt.match(/(\d(?:\.\d+)?)/)[1]);
        if (num >= 0.3 && num <= 2.7) tSet.add(`${num % 1 === 0 ? num.toFixed(1) : num} mm`);
      }
    }
    if (tSet.size) specs.thicknesses = Array.from(tSet);
  }

  return Object.keys(specs).length ? specs : null;
}

async function main() {
  const prevSpecsByUrl = new Map();
  try {
    if (fs.existsSync(OUT_JSON)) {
      const prev = JSON.parse(fs.readFileSync(OUT_JSON, 'utf8'));
      for (const it of (prev.items || [])) {
        if (it && it.url && it.specs && Object.keys(it.specs).length) {
          prevSpecsByUrl.set(it.url, it.specs);
        }
      }
    }
  } catch {}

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
            item.category = fixCategoryByName(item.name, item.category);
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

  let newSpecFetches = 0;
  let consecutiveBlocks = 0;
  for (const item of items) {
    const cached = prevSpecsByUrl.get(item.url);
    if (cached) {
      item.specs = cached;
      continue;
    }
    if (newSpecFetches >= 40 || consecutiveBlocks >= 3) continue;
    try {
      const pHtml = await fetchHtml(item.url);
      consecutiveBlocks = 0;
      const extracted = extractSpecsFromProductHtml(pHtml, item);
      if (extracted) item.specs = extracted;
      newSpecFetches++;
      await sleep(500);
    } catch (err) {
      if (/403|429/.test(String(err.message))) consecutiveBlocks++;
    }
  }

  const withSpecsCount = items.filter((i) => i.specs && Object.keys(i.specs).length).length;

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
   Güncelleme: ${payload.lastUpdated} | Toplam Kayıt: ${payload.totalSynced} | Doğrulanmış Teknik Özellikli: ${withSpecsCount}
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
