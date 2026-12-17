/* ==========================================================================
   RaketPusula — Birleşik Katalog Deposu (Curated + masatenisi.com Sync Merge)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.CatalogStore = (function () {
  var _cachedBlades = null;
  var _cachedRubbers = null;

  function normalizeKey(brand, name) {
    return (String(brand || '') + ' ' + String(name || ''))
      .toLowerCase()
      .replace(/[ıİ]/g, 'i')
      .replace(/[şŞ]/g, 's')
      .replace(/[ğĞ]/g, 'g')
      .replace(/[üÜ]/g, 'u')
      .replace(/[öÖ]/g, 'o')
      .replace(/[çÇ]/g, 'c')
      .replace(/[^a-z0-9]/g, '');
  }

  function inferTier(price) {
    if (price < 1800) return 'budget';
    if (price < 3500) return 'mid';
    if (price < 6000) return 'upper';
    return 'pro';
  }

  function buildMerged() {
    var baseBlades = (window.RaketPusula.BLADES || []).map(function (b) {
      return Object.assign({}, b, { inStock: true, isSynced: false, isNewlySynced: false });
    });
    var baseRubbers = (window.RaketPusula.RUBBERS || []).map(function (r) {
      return Object.assign({}, r, { inStock: true, isSynced: false, isNewlySynced: false });
    });

    var syncData = window.RaketPusula.SYNCED_CATALOG || { items: [] };
    var syncedItems = Array.isArray(syncData.items) ? syncData.items : [];

    var bladeByKey = {};
    baseBlades.forEach(function (b) {
      bladeByKey[normalizeKey(b.brand, b.name)] = b;
      bladeByKey[normalizeKey('', b.name)] = b;
    });

    var rubberByKey = {};
    baseRubbers.forEach(function (r) {
      rubberByKey[normalizeKey(r.brand, r.name)] = r;
      rubberByKey[normalizeKey('', r.name)] = r;
    });

    syncedItems.forEach(function (item) {
      if (!item || !item.name) return;
      var k1 = normalizeKey(item.brand, item.name);
      var k2 = normalizeKey('', item.name);
      var isBlade = item.category === 'blade';

      if (isBlade) {
        var matchB = bladeByKey[k1] || bladeByKey[k2];
        if (matchB) {
          if (item.priceTry > 0) matchB.priceTry = item.priceTry;
          if (typeof item.inStock === 'boolean') matchB.inStock = item.inStock;
          if (item.url) matchB.masatenisiUrl = item.url;
          matchB.isSynced = true;
        } else {
          baseBlades.push({
            id: item.id || ('mt-blade-' + k1.slice(0, 24)),
            name: item.name,
            brand: item.brand || 'Diğer',
            speedClass: 'ALL+',
            composition: '5_wood',
            compositionLabel: 'masatenisi.com Katalog Ürünü',
            plies: 5,
            weightG: 86,
            thicknessMm: 6.0,
            speed: 74,
            control: 82,
            feel: 80,
            hardness: 'Orta',
            level: ['developing', 'intermediate'],
            styles: ['allround', 'off_spin'],
            handles: ['FL', 'ST'],
            priceTry: item.priceTry || 2000,
            priceTier: inferTier(item.priceTry || 2000),
            summary: 'masatenisi.com güncel kataloğundan otomatik senkronize edilen masa tenisi tahtası.',
            pros: ['masatenisi.com stoklarında yer alan güncel model'],
            cons: ['Topluluk inceleme verisi henüz otomatik senkronizasyon aşamasında'],
            bestFor: 'Güncel masatenisi.com kataloğunda alternatif model arayan oyuncular.',
            officialSpecs: { plyWood: 'Mağaza ürün sayfasına bakınız', bladeSize: 'Standart', origin: '-' },
            communityRatings: {
              revspinSpeed: 7.5, revspinControl: 8.2, revspinFeel: 8.0, stiffness: 5.5, reviewVolume: 0,
              forumConsensus: 'Otomatik senkronize edilen yeni ürün — ayrıntılı teknik veriler yakında eklenecek.'
            },
            coachNote: 'Sipariş öncesi tahtanın hız sınıfını (ALL / OFF) ve sap seçeneğini mağaza sayfasından doğrula.',
            pairedWith: ['xiom-vega-europe', 'yasaka-rakza-7'],
            masatenisiUrl: item.url || ('https://www.masatenisi.com/ara?q=' + encodeURIComponent(item.name)),
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          });
        }
      } else {
        var matchR = rubberByKey[k1] || rubberByKey[k2];
        if (matchR) {
          if (item.priceTry > 0) matchR.priceTry = item.priceTry;
          if (typeof item.inStock === 'boolean') matchR.inStock = item.inStock;
          if (item.url) matchR.masatenisiUrl = item.url;
          matchR.isSynced = true;
        } else {
          var rType = item.category === 'short_pips' ? 'short_pips'
            : item.category === 'long_pips' ? 'long_pips'
            : item.category === 'anti' ? 'anti' : 'esn';
          var rTypeLabel = rType === 'short_pips' ? 'Kısa Tırtıl'
            : rType === 'long_pips' ? 'Uzun Tırtıl'
            : rType === 'anti' ? 'Anti-Spin' : 'Düz Lastik';

          baseRubbers.push({
            id: item.id || ('mt-rubber-' + k1.slice(0, 24)),
            name: item.name,
            brand: item.brand || 'Diğer',
            type: rType,
            typeLabel: rTypeLabel + ' (masatenisi.com)',
            speed: rType === 'long_pips' || rType === 'anti' ? 42 : 80,
            spin: rType === 'anti' ? 25 : rType === 'long_pips' ? 45 : 85,
            control: 82,
            hardnessDeg: 42,
            hardnessLabel: 'Orta',
            throwAngle: 'Orta',
            idealSide: rType === 'long_pips' || rType === 'anti' ? ['bh'] : ['fh', 'bh'],
            level: ['developing', 'intermediate'],
            styles: rType === 'long_pips' || rType === 'anti' ? ['defensive', 'control_block'] : ['allround', 'off_spin'],
            recommendedThickness: { beginner: '1.8 mm', developing: '2.0 mm', intermediate: '2.0 mm', advanced: 'Max' },
            priceTry: item.priceTry || 1800,
            priceTier: inferTier(item.priceTry || 1800),
            summary: 'masatenisi.com güncel kataloğundan otomatik senkronize edilen ' + rTypeLabel.toLowerCase() + ' modeli.',
            pros: ['masatenisi.com stoklarında yer alan güncel model'],
            cons: ['Topluluk inceleme verisi henüz otomatik senkronizasyon aşamasında'],
            bestFor: 'Güncel masatenisi.com kataloğunda alternatif model arayan oyuncular.',
            officialSpecs: { technology: rTypeLabel, origin: '-', spongePore: 'Mağaza sayfasına bakınız' },
            communityRatings: {
              revspinSpeed: 8.0, revspinSpin: 8.2, revspinControl: 8.2, throwRating: 6.5, durability: 8.0, reviewVolume: 0,
              forumConsensus: 'Otomatik senkronize edilen yeni ürün — ayrıntılı topluluk verileri yakında eklenecek.'
            },
            coachNote: 'Sünger kalınlığını oyun seviyene göre seçmeyi unutma (başlangıç 1.8 mm, orta 2.0 mm).',
            pairedWith: ['yasaka-sweden-extra', 'butterfly-primorac'],
            masatenisiUrl: item.url || ('https://www.masatenisi.com/ara?q=' + encodeURIComponent(item.name)),
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          });
        }
      }
    });

    _cachedBlades = baseBlades;
    _cachedRubbers = baseRubbers;
  }

  function ensureBuilt() {
    if (!_cachedBlades || !_cachedRubbers) buildMerged();
  }

  function getBlades() {
    ensureBuilt();
    return _cachedBlades;
  }

  function getRubbers() {
    ensureBuilt();
    return _cachedRubbers;
  }

  function getById(kind, id) {
    var list = (kind === 'blade' || kind === 'blades') ? getBlades() : getRubbers();
    return list.find(function (x) { return x.id === id; }) || null;
  }

  function getAllBrands(kind) {
    var list = kind === 'all' ? getBlades().concat(getRubbers()) : (kind === 'blades' ? getBlades() : getRubbers());
    var seen = {};
    var out = [];
    list.forEach(function (x) {
      if (x.brand && !seen[x.brand]) {
        seen[x.brand] = true;
        out.push(x.brand);
      }
    });
    return out.sort();
  }

  function getSyncStatus() {
    var syncData = window.RaketPusula.SYNCED_CATALOG || {};
    return {
      lastUpdated: syncData.lastUpdated || null,
      source: syncData.source || 'masatenisi.com',
      totalSynced: syncData.totalSynced || 0,
      bladeCount: getBlades().length,
      rubberCount: getRubbers().length,
      brandCount: getAllBrands('all').length
    };
  }

  return {
    getBlades: getBlades,
    getRubbers: getRubbers,
    getById: getById,
    getAllBrands: getAllBrands,
    getSyncStatus: getSyncStatus
  };
})();
