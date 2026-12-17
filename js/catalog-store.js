/* ==========================================================================
   RaketPusula — Birleşik Ekipman Deposu (Küratörlü Modeller + Çoklu Mağaza Teklifleri)
   Her ürün için yalnızca gerçekten listelendiği mağazaların doğrudan ürün linki tutulur.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.CatalogStore = (function () {
  var _cachedBlades = null;
  var _cachedRubbers = null;

  var BRAND_NORMALIZE = {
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

  function cleanBrand(brand) {
    var k = String(brand || '').trim().toLowerCase();
    return BRAND_NORMALIZE[k] || brand || 'Diğer';
  }

  function normalizeKey(brand, name) {
    var bClean = String(brand || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    var nRaw = String(name || '')
      .toLowerCase()
      .replace(/[ıİ]/g, 'i')
      .replace(/[şŞ]/g, 's')
      .replace(/[ğĞ]/g, 'g')
      .replace(/[üÜ]/g, 'u')
      .replace(/[öÖ]/g, 'o')
      .replace(/[çÇ]/g, 'c')
      .replace(/\b(masa\s*tenisi|tahtasi|tahta|lastigi|lastik|raket|raketi|blade|rubber|duz|tirtik|tirtil|putur|puturlu|fl|st|an)\b/g, ' ')
      .replace(/[^a-z0-9]/g, '');
    if (bClean && nRaw.indexOf(bClean) === 0) return nRaw;
    return bClean + nRaw;
  }

  function inferTier(price) {
    if (!price || price < 1800) return 'budget';
    if (price < 3500) return 'mid';
    if (price < 6000) return 'upper';
    return 'pro';
  }

  function inferBladeProfile(name) {
    var n = String(name || '').toLowerCase();
    var isDef = /\bdef\b|defensive|matsushita|chop|defense|guardian/.test(n);
    var isAllPlus = /\ball\+|allplay|allround\s*extra|sweden\s*extra/.test(n);
    var isAll = !isAllPlus && /\ball\b|allround|classic/.test(n);
    var isOffPlus = /off\+|super\s*alc|super\s*zlc|hyper\s*carbon|garaydia|sardius|primorac\s*carbon|schlager/.test(n);
    var isOffMinus = /off-|soft\s*carbon|emotion|primorac(?!\s*carbon)/.test(n);
    var isInner = /inner|innerforce|\bci\b|b2x|long\s*5|301|cybershape/.test(n);
    var isCarbon = /carbon|alc|zlc|szlc|hal|fiber|fibre|kevlar|arylate|aramid|karbon|tex|balsa\s*carbo/.test(n);
    var isSeven = /\b7\b|seven|clipper|fextra|pg7|force\s*pro|matador/.test(n);

    var speedClass = 'OFF';
    if (isDef) speedClass = 'DEF';
    else if (isAllPlus) speedClass = 'ALL+';
    else if (isAll) speedClass = 'ALL';
    else if (isOffPlus) speedClass = 'OFF+';
    else if (isOffMinus) speedClass = 'OFF-';
    else if (!/off|carbon|alc|zlc/.test(n)) speedClass = 'ALL+';

    var composition = '5_wood';
    var compositionLabel = '5 Katman Doğal Ağaç';
    if (isCarbon) {
      composition = isInner ? 'inner_carbon' : 'outer_carbon';
      compositionLabel = isInner ? '5 Ağaç + 2 İç Karbon/Fiber' : '5 Ağaç + 2 Dış Karbon/Fiber';
    } else if (isSeven) {
      composition = '7_wood';
      compositionLabel = '7 Katman Doğal Ağaç';
    }

    var speed = 76, control = 82, feel = 83;
    var level = ['developing', 'intermediate'];
    var styles = ['allround', 'off_spin'];

    if (speedClass === 'DEF') {
      speed = 48; control = 94; feel = 90;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['defensive', 'control_block'];
    } else if (speedClass === 'ALL') {
      speed = 61; control = 92; feel = 90;
      level = ['beginner', 'developing'];
      styles = ['allround', 'control_block'];
    } else if (speedClass === 'ALL+') {
      speed = 68; control = 88; feel = 87;
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['allround', 'off_spin'];
    } else if (speedClass === 'OFF-') {
      speed = 78; control = 85; feel = 87;
      level = ['developing', 'intermediate'];
      styles = ['off_spin', 'allround'];
    } else if (speedClass === 'OFF+') {
      speed = 94; control = 70; feel = 77;
      level = ['advanced'];
      styles = ['off_speed', 'off_spin'];
    } else {
      speed = isCarbon ? 89 : 84;
      control = isCarbon ? 77 : 81;
      feel = isInner ? 86 : (isCarbon ? 79 : 85);
      level = isCarbon ? ['intermediate', 'advanced'] : ['developing', 'intermediate', 'advanced'];
      styles = ['off_spin', 'off_speed'];
    }

    return {
      speedClass: speedClass,
      composition: composition,
      compositionLabel: compositionLabel,
      plies: composition === '5_wood' ? 5 : 7,
      hardness: isCarbon && !isInner ? 'Sert' : (speedClass === 'DEF' || speedClass === 'ALL' ? 'Yumuşak' : 'Orta'),
      speed: speed,
      control: control,
      feel: feel,
      level: level,
      styles: styles
    };
  }

  function inferRubberProfile(name, category) {
    var n = String(name || '').toLowerCase();
    var rType = category === 'short_pips' ? 'short_pips'
      : category === 'long_pips' ? 'long_pips'
      : category === 'anti' ? 'anti' : 'esn';

    if (rType === 'smooth' || rType === 'esn') {
      if (/hurricane|skyline|battle|729|mercury|pf4|friendship|tacky|sticky|09c|hybrid|k3|mk|bluegrip|rakza\s*z|big\s*dipper|jupiter/.test(n)) {
        rType = /09c|k3|mk|bluegrip|rakza\s*z|dipper|jupiter|sticky|hybrid/.test(n) ? 'hybrid' : 'chinese_tacky';
      } else if (/sriver|mark\s*v|rapid|classic|vari\s*spin|super\s*soft|cj8000/.test(n)) {
        rType = 'classic';
      }
    }

    var typeLabel = rType === 'short_pips' ? 'Kısa Tırtıl'
      : rType === 'long_pips' ? 'Uzun Tırtıl'
      : rType === 'anti' ? 'Anti-Spin'
      : rType === 'hybrid' ? 'Hibrit (Hafif Yapışkan)'
      : rType === 'chinese_tacky' ? 'Çin Yapışkan'
      : rType === 'classic' ? 'Klasik Kontrol' : 'Modern ESN / Tensiyonlu';

    var isSoft = /soft|fx|euro|europe|sound|light|s3|z3|r42|c42|35|37|40|42|intro/.test(n);
    var isHard = /hard|pro|max|asia|50|52|53|55|c53|r50|r53|z1|h\b|tenergy\s*05(?!\s*fx)|dignics/.test(n);

    var speed = 84, spin = 87, control = 82, hardnessDeg = 45, hardnessLabel = 'Orta';
    var level = ['developing', 'intermediate'];
    var styles = ['off_spin', 'allround'];

    if (rType === 'long_pips') {
      speed = 38; spin = 47; control = 87; hardnessDeg = null; hardnessLabel = 'Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['defensive', 'control_block'];
    } else if (rType === 'anti') {
      speed = 36; spin = 24; control = 89; hardnessDeg = null; hardnessLabel = 'Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['defensive', 'control_block'];
    } else if (rType === 'short_pips') {
      speed = 87; spin = 58; control = 84; hardnessDeg = 40; hardnessLabel = 'Orta-Yumuşak';
      level = ['developing', 'intermediate', 'advanced'];
      styles = ['off_speed', 'control_block'];
    } else if (rType === 'classic') {
      speed = 65; spin = 80; control = 91; hardnessDeg = 38; hardnessLabel = 'Yumuşak';
      level = ['beginner', 'developing'];
      styles = ['allround', 'control_block'];
    } else if (isSoft) {
      speed = 81; spin = 88; control = 87; hardnessDeg = 42; hardnessLabel = 'Orta-Yumuşak';
      level = ['beginner', 'developing', 'intermediate'];
      styles = ['allround', 'off_spin', 'control_block'];
    } else if (isHard) {
      speed = 92; spin = 94; control = 76; hardnessDeg = 49; hardnessLabel = 'Orta-Sert';
      level = ['intermediate', 'advanced'];
      styles = ['off_spin', 'off_speed'];
    }

    return {
      type: rType,
      typeLabel: typeLabel,
      speed: speed,
      spin: spin,
      control: control,
      hardnessDeg: hardnessDeg,
      hardnessLabel: hardnessLabel,
      throwAngle: rType === 'short_pips' || rType === 'long_pips' || rType === 'anti' ? 'Düşük' : 'Orta-Yüksek',
      idealSide: (rType === 'long_pips' || rType === 'anti') ? ['bh'] : (rType === 'chinese_tacky' ? ['fh'] : ['fh', 'bh']),
      level: level,
      styles: styles
    };
  }

  function addOfferToProduct(target, item, storeName) {
    if (!target.offers) target.offers = [];
    var storeId = item.storeId || 'masatenisi_com';
    var existing = target.offers.find(function (o) { return o.storeId === storeId; });
    if (existing) {
      if (item.priceTry > 0 && (!existing.priceTry || item.priceTry < existing.priceTry)) {
        existing.priceTry = item.priceTry;
        existing.url = item.url;
      }
      return;
    }
    target.offers.push({
      storeId: storeId,
      storeName: storeName,
      url: item.url,
      priceTry: item.priceTry || 0,
      inStock: item.inStock !== false
    });
  }

  function finalizeOffers(list) {
    list.forEach(function (prod) {
      if (prod.offers && prod.offers.length) {
        var priced = prod.offers.filter(function (o) { return o.priceTry > 0 && o.inStock !== false; });
        if (!priced.length) priced = prod.offers.filter(function (o) { return o.priceTry > 0; });
        if (priced.length) {
          priced.sort(function (a, b) { return a.priceTry - b.priceTry; });
          prod.priceTry = priced[0].priceTry;
          prod.priceTier = inferTier(prod.priceTry);
        }
        prod.inStock = prod.offers.some(function (o) { return o.inStock !== false; });
      }
    });
  }

  function buildMerged() {
    var baseBlades = (window.RaketPusula.BLADES || []).map(function (b) {
      return Object.assign({}, b, {
        brand: cleanBrand(b.brand),
        inStock: true,
        isSynced: false,
        isNewlySynced: false,
        offers: []
      });
    });
    var baseRubbers = (window.RaketPusula.RUBBERS || []).map(function (r) {
      return Object.assign({}, r, {
        brand: cleanBrand(r.brand),
        inStock: true,
        isSynced: false,
        isNewlySynced: false,
        offers: []
      });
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

    var extraBladesByKey = {};
    var extraRubbersByKey = {};

    syncedItems.forEach(function (item) {
      if (!item || !item.name || !item.url) return;
      var brand = cleanBrand(item.brand);
      var storeName = item.storeName || (item.storeId === 'detaspor' ? 'Deta Spor' : item.storeId === 'spinspor' ? 'Spin Spor' : 'Masatenisi.com');
      var k1 = normalizeKey(brand, item.name);
      var k2 = normalizeKey('', item.name);
      var isBlade = item.category === 'blade';

      if (isBlade) {
        var matchB = bladeByKey[k1] || bladeByKey[k2] || extraBladesByKey[k1];
        if (matchB) {
          addOfferToProduct(matchB, item, storeName);
          matchB.isSynced = true;
        } else {
          var bp = inferBladeProfile(item.name);
          var newB = {
            id: item.id || ('mt-blade-' + k1.slice(0, 28)),
            name: item.name,
            brand: brand,
            speedClass: bp.speedClass,
            composition: bp.composition,
            compositionLabel: bp.compositionLabel,
            plies: bp.plies,
            weightG: 86,
            thicknessMm: 6.0,
            speed: bp.speed,
            control: bp.control,
            feel: bp.feel,
            hardness: bp.hardness,
            level: bp.level,
            styles: bp.styles,
            handles: ['FL', 'ST'],
            priceTry: item.priceTry || 2000,
            priceTier: inferTier(item.priceTry),
            summary: brand + ' marka, ' + bp.speedClass + ' hız sınıfında ' + bp.compositionLabel.toLowerCase() + ' masa tenisi tahtası.',
            pros: [bp.compositionLabel + ' yapısı', bp.speedClass + ' sınıfı oyun dengesi'],
            cons: ['Ayrıntılı topluluk/antrenör değerlendirmesi henüz eklenmedi'],
            bestFor: bp.speedClass + ' hız sınıfında ' + brand + ' tahta arayan oyuncular.',
            officialSpecs: { plyWood: bp.compositionLabel, bladeSize: 'Standart', origin: '-' },
            communityRatings: {
              revspinSpeed: Number((bp.speed / 10).toFixed(1)),
              revspinControl: Number((bp.control / 10).toFixed(1)),
              revspinFeel: Number((bp.feel / 10).toFixed(1)),
              stiffness: 5.8,
              reviewVolume: 0,
              forumConsensus: 'Teknik profili model sınıfına (' + bp.speedClass + ') göre tahmin edilmiştir.'
            },
            coachNote: 'Model sınıfına (' + bp.speedClass + ') uygun kalınlıkta lastiklerle kombinlemen önerilir.',
            pairedWith: ['xiom-vega-europe', 'yasaka-rakza-7', 'butterfly-rozena'],
            offers: [],
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          };
          addOfferToProduct(newB, item, storeName);
          extraBladesByKey[k1] = newB;
          baseBlades.push(newB);
        }
      } else {
        var matchR = rubberByKey[k1] || rubberByKey[k2] || extraRubbersByKey[k1];
        if (matchR) {
          addOfferToProduct(matchR, item, storeName);
          matchR.isSynced = true;
        } else {
          var rp = inferRubberProfile(item.name, item.category);
          var newR = {
            id: item.id || ('mt-rubber-' + k1.slice(0, 28)),
            name: item.name,
            brand: brand,
            type: rp.type,
            typeLabel: rp.typeLabel,
            speed: rp.speed,
            spin: rp.spin,
            control: rp.control,
            hardnessDeg: rp.hardnessDeg,
            hardnessLabel: rp.hardnessLabel,
            throwAngle: rp.throwAngle,
            idealSide: rp.idealSide,
            level: rp.level,
            styles: rp.styles,
            recommendedThickness: { beginner: '1.8 mm', developing: '2.0 mm', intermediate: '2.0 mm', advanced: 'Max' },
            priceTry: item.priceTry || 1800,
            priceTier: inferTier(item.priceTry),
            summary: brand + ' marka, ' + rp.typeLabel.toLowerCase() + ' kategorisinde masa tenisi lastiği.',
            pros: [rp.typeLabel + ' karakteri', rp.hardnessLabel + ' sünger dengesi'],
            cons: ['Ayrıntılı topluluk/antrenör değerlendirmesi henüz eklenmedi'],
            bestFor: rp.typeLabel + ' sınıfında ' + brand + ' seçeneği arayan oyuncular.',
            officialSpecs: { technology: rp.typeLabel, origin: '-', spongePore: rp.hardnessLabel },
            communityRatings: {
              revspinSpeed: Number((rp.speed / 10).toFixed(1)),
              revspinSpin: Number((rp.spin / 10).toFixed(1)),
              revspinControl: Number((rp.control / 10).toFixed(1)),
              throwRating: 6.8,
              durability: 8.2,
              reviewVolume: 0,
              forumConsensus: 'Teknik profili model türüne (' + rp.typeLabel + ') göre tahmin edilmiştir.'
            },
            coachNote: 'Sünger kalınlığını seviyene göre seç (başlangıç için 1.8 mm, orta seviye için 2.0 mm).',
            pairedWith: ['yasaka-sweden-extra', 'butterfly-primorac', 'tibhar-stratus-pw'],
            offers: [],
            inStock: item.inStock !== false,
            isSynced: true,
            isNewlySynced: true
          };
          addOfferToProduct(newR, item, storeName);
          extraRubbersByKey[k1] = newR;
          baseRubbers.push(newR);
        }
      }
    });

    finalizeOffers(baseBlades);
    finalizeOffers(baseRubbers);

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
    ensureBuilt();
    var syncData = window.RaketPusula.SYNCED_CATALOG || {};
    var curatedCount = (window.RaketPusula.BLADES || []).length + (window.RaketPusula.RUBBERS || []).length;
    return {
      lastUpdated: syncData.lastUpdated || null,
      source: syncData.source || '3 Mağaza',
      totalSynced: syncData.totalSynced || 0,
      curatedCount: curatedCount,
      bladeCount: _cachedBlades.length,
      rubberCount: _cachedRubbers.length,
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
