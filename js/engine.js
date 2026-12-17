/* ==========================================================================
   RaketPusula — Akıllı Öneri, Yükseltme (Upgrade) & Kafa Kafaya Analiz Motoru
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.Engine = (function () {
  var BUDGET_RANGES = {
    budget: { min: 1500, max: 2800, target: 2300, label: '1.500 – 2.800 ₺ (Fiyat/Performans)' },
    mid: { min: 2800, max: 5600, target: 4400, label: '2.800 – 5.600 ₺ (Dengeli Orta)' },
    upper: { min: 5600, max: 9800, target: 7600, label: '5.600 – 9.800 ₺ (Üst Segment)' },
    pro: { min: 9800, max: 30000, target: 13500, label: '9.800 ₺+ (Turnuva / Pro)' }
  };

  var LEVEL_LABELS = {
    beginner: 'Yeni Başlayan (0–6 ay)',
    developing: 'Gelişmekte Olan (6 ay – 2 yıl)',
    intermediate: 'Orta / Düzenli Kulüp (2–4 yıl)',
    advanced: 'İleri / Turnuva Oyuncusu'
  };

  var STYLE_LABELS = {
    allround: 'Allround (Dengeli Kontrol & Hücum)',
    off_spin: 'Spin Odaklı Hücum (Topspin)',
    off_speed: 'Hızlı Şut & Masa Üstü Atak',
    control_block: 'Kontrollü Blok & Karşı-Atak',
    defensive: 'Savunma / Kesme (Chop)'
  };

  var HANDLE_LABELS = {
    FL: 'FL (Konkav Sap)',
    ST: 'ST (Düz Sap)',
    AN: 'AN (Anatomik Sap)',
    PEN: 'PEN (Kalem Tutuşu)'
  };

  var LEVEL_RANK = { beginner: 0, developing: 1, intermediate: 2, advanced: 3 };
  var PRO_ONLY_RUBBERS = {
    'butterfly-tenergy-05': true,
    'butterfly-dignics-09c': true,
    'tibhar-mxp': true,
    'joola-dynaryz-agr': true
  };

  var VIRTUAL_BLADES = {
    'premade-generic': {
      id: 'premade-generic', name: 'Standart Hazır Raket Tahtası', brand: 'Hazır',
      speedClass: 'ALL-', composition: '5_wood', compositionLabel: 'Hazır Raket Gövdesi',
      weightG: 90, speed: 46, control: 62, feel: 38, hardness: 'Cansız', priceTry: 0, handles: ['FL']
    },
    'unknown-allround': {
      id: 'unknown-allround', name: 'Kontrollü 5 Katman Ağaç (Genel)', brand: 'Genel',
      speedClass: 'ALL+', composition: '5_wood', compositionLabel: '5 Katman Doğal Ağaç',
      weightG: 85, speed: 65, control: 88, feel: 86, hardness: 'Orta-Yumuşak', priceTry: 0, handles: ['FL']
    },
    'unknown-fast': {
      id: 'unknown-fast', name: 'Hızlı Karbonlu Tahta (Genel)', brand: 'Genel',
      speedClass: 'OFF', composition: 'outer_carbon', compositionLabel: 'Karbonlu Hücum Tahtası',
      weightG: 88, speed: 88, control: 72, feel: 75, hardness: 'Sert', priceTry: 0, handles: ['FL']
    }
  };

  var VIRTUAL_RUBBERS = {
    'premade-rubber': {
      id: 'premade-rubber', name: 'Hazır Raket Lastiği (Fabrika)', brand: 'Hazır',
      type: 'classic', typeLabel: 'Hazır Raket Lastiği', speed: 42, spin: 38, control: 64,
      hardnessDeg: 38, hardnessLabel: 'Cansız', throwAngle: 'Düşük', priceTry: 0,
      recommendedThickness: { beginner: '1.5 mm', developing: '1.5 mm', intermediate: '1.5 mm', advanced: '1.5 mm' }
    },
    'unknown-classic': {
      id: 'unknown-classic', name: 'Klasik Başlangıç Lastiği (Genel)', brand: 'Genel',
      type: 'classic', typeLabel: 'Klasik Kontrol Lastiği', speed: 64, spin: 80, control: 88,
      hardnessDeg: 38, hardnessLabel: 'Orta-Yumuşak', throwAngle: 'Orta', priceTry: 0,
      recommendedThickness: { beginner: '1.8 mm', developing: '2.0 mm', intermediate: '2.0 mm', advanced: '2.0 mm' }
    },
    'unknown-esn': {
      id: 'unknown-esn', name: 'Orta Sert Alman ESN (Genel)', brand: 'Genel',
      type: 'esn', typeLabel: 'Orta ESN Tansiyonlu', speed: 84, spin: 88, control: 82,
      hardnessDeg: 43, hardnessLabel: 'Orta-Yumuşak', throwAngle: 'Orta-Yüksek', priceTry: 0,
      recommendedThickness: { beginner: '1.8 mm', developing: '2.0 mm', intermediate: '2.0 mm', advanced: '2.0 mm' }
    }
  };

  function getBlades() {
    if (window.RaketPusula.CatalogStore) return window.RaketPusula.CatalogStore.getBlades();
    return window.RaketPusula.BLADES || [];
  }

  function getRubbers() {
    if (window.RaketPusula.CatalogStore) return window.RaketPusula.CatalogStore.getRubbers();
    return window.RaketPusula.RUBBERS || [];
  }

  function findBladeOrVirtual(id) {
    if (VIRTUAL_BLADES[id]) return VIRTUAL_BLADES[id];
    return getBlades().find(function (b) { return b.id === id; }) || VIRTUAL_BLADES['unknown-allround'];
  }

  function findRubberOrVirtual(id) {
    if (VIRTUAL_RUBBERS[id]) return VIRTUAL_RUBBERS[id];
    return getRubbers().find(function (r) { return r.id === id; }) || VIRTUAL_RUBBERS['unknown-classic'];
  }

  function getEffectiveLevel(answers) {
    var rank = LEVEL_RANK[answers.level] || 0;
    if (answers.currentSetup === 'too_fast' && rank > 0) rank -= 1;
    var keys = ['beginner', 'developing', 'intermediate', 'advanced'];
    return keys[rank];
  }

  function isBladeAllowed(blade, answers, effectiveLevel) {
    if (answers.level === 'beginner' || answers.currentSetup === 'too_fast') {
      if (blade.composition === 'outer_carbon' || blade.speedClass === 'OFF+') return false;
      if (answers.level === 'beginner' && blade.composition === 'inner_carbon') return false;
    }
    if (effectiveLevel === 'beginner' && blade.speed > 76) return false;
    if (effectiveLevel === 'developing' && blade.composition === 'outer_carbon') return false;
    return true;
  }

  function isRubberAllowed(rubber, side, answers, effectiveLevel) {
    var wantsPip = answers.balance === 'pip_bh';
    var isSpecial = rubber.type === 'short_pips' || rubber.type === 'long_pips' || rubber.type === 'anti';
    if (side === 'fh' && isSpecial) return false;
    if (side === 'bh' && isSpecial && !wantsPip && answers.style !== 'defensive') return false;
    if ((answers.level === 'beginner' || answers.currentSetup === 'too_fast') && PRO_ONLY_RUBBERS[rubber.id]) return false;
    if (effectiveLevel === 'beginner' && rubber.speed > 83) return false;
    return true;
  }

  function scoreBlade(blade, answers, effectiveLevel, targetBladeBudget) {
    var score = 0;
    if (blade.level.indexOf(effectiveLevel) !== -1) score += 35;
    else if (blade.level.indexOf(answers.level) !== -1) score += 20;

    if (blade.styles.indexOf(answers.style) !== -1) score += 32;
    else if (blade.styles.indexOf('allround') !== -1) score += 12;

    if (answers.style === 'defensive' && blade.speedClass === 'DEF') score += 30;
    if (answers.style === 'defensive' && blade.speedClass !== 'DEF' && blade.speedClass !== 'ALL') score -= 25;

    if (effectiveLevel === 'beginner' && blade.composition === '5_wood') score += 18;
    if (effectiveLevel === 'developing' && (blade.composition === '5_wood' || blade.composition === '7_wood')) score += 12;
    if (answers.handle && blade.handles.indexOf(answers.handle) !== -1) score += 6;

    var diffRatio = Math.abs(blade.priceTry - targetBladeBudget) / Math.max(targetBladeBudget, 800);
    score += Math.max(0, 18 - diffRatio * 18);
    return score;
  }

  function scoreRubber(rubber, side, answers, effectiveLevel, targetRubberBudget) {
    var score = 0;
    if (rubber.level.indexOf(effectiveLevel) !== -1) score += 34;
    else if (rubber.level.indexOf(answers.level) !== -1) score += 18;

    if (rubber.idealSide.indexOf(side) !== -1) score += (rubber.idealSide[0] === side ? 14 : 8);
    else score -= 12;

    if (rubber.styles.indexOf(answers.style) !== -1) score += 26;

    if (side === 'bh' && answers.balance === 'pip_bh') {
      if (answers.style === 'defensive' || answers.style === 'control_block') {
        if (rubber.type === 'long_pips') score += 48;
        else if (rubber.type === 'anti') score += 34;
        else if (rubber.type === 'short_pips') score += 26;
      } else {
        if (rubber.type === 'short_pips') score += 48;
        else if (rubber.type === 'long_pips') score += 16;
      }
    } else if (side === 'bh' && answers.style === 'defensive') {
      if (rubber.type === 'long_pips') score += 34;
    }

    if (answers.balance === 'fh_dominant') {
      if (side === 'fh' && (rubber.spin >= 85 || rubber.type === 'hybrid' || rubber.type === 'chinese_tacky')) score += 12;
      if (side === 'bh' && rubber.control >= 82) score += 14;
    }

    if (effectiveLevel === 'beginner' && rubber.hardnessLabel === 'Sert') score -= 22;

    var diffRatio = Math.abs(rubber.priceTry - targetRubberBudget) / Math.max(targetRubberBudget, 400);
    score += Math.max(0, 16 - diffRatio * 16);
    return score;
  }

  function clampThickness(rubber, desired, level) {
    if (window.RaketPusula.CatalogStore && window.RaketPusula.CatalogStore.getAvailableThicknesses) {
      var list = window.RaketPusula.CatalogStore.getAvailableThicknesses(rubber);
      if (list.indexOf(desired) !== -1) return desired;
      return window.RaketPusula.CatalogStore.getDefaultThickness(rubber, level);
    }
    return desired || '2.0 mm';
  }

  function pickThickness(rubber, side, answers, effectiveLevel) {
    if (rubber.type === 'long_pips' || rubber.type === 'short_pips' || rubber.type === 'anti') {
      var spBase = (rubber.recommendedThickness && rubber.recommendedThickness[effectiveLevel]) || '1.5 mm';
      return clampThickness(rubber, spBase, effectiveLevel);
    }
    var base = (rubber.recommendedThickness && rubber.recommendedThickness[effectiveLevel]) || '2.0 mm';
    if (side === 'bh' && answers.balance === 'fh_dominant' && base === '2.1 mm') base = '2.0 mm';
    if (side === 'bh' && effectiveLevel === 'beginner') base = '1.8 mm';
    return clampThickness(rubber, base, effectiveLevel);
  }

  function computeComboMetrics(blade, fh, bh) {
    return {
      speed: Math.round(blade.speed * 0.45 + fh.speed * 0.32 + bh.speed * 0.23),
      spin: Math.round(fh.spin * 0.45 + bh.spin * 0.32 + (blade.feel || 75) * 0.23),
      control: Math.round(blade.control * 0.45 + fh.control * 0.25 + bh.control * 0.30)
    };
  }

  function buildCombo(blade, fh, bh, answers, effectiveLevel, tagLabel) {
    var fhThick = pickThickness(fh, 'fh', answers, effectiveLevel);
    var bhThick = pickThickness(bh, 'bh', answers, effectiveLevel);
    return {
      tagLabel: tagLabel,
      blade: blade,
      fh: fh,
      bh: bh,
      fhThickness: fhThick,
      bhThickness: bhThick,
      totalPriceTry: blade.priceTry + fh.priceTry + bh.priceTry,
      metrics: computeComboMetrics(blade, fh, bh)
    };
  }

  function buildGuardrailNotice(answers, effectiveLevel, primaryCombo) {
    if (answers.currentSetup === 'too_fast') {
      return {
        title: 'Koçluk Uyarısı: Hız Düşürüp Kontrolü Yükselttik',
        body: 'Mevcut raketinin kontrolsüz ve hızlı olduğunu belirttiğin için öneri motoru bir seviye daha dengeli bir kurulum (' + primaryCombo.blade.speedClass + ' karakter) seçti. Topu masada tutma oranının ilk antrenmandan itibaren yükseldiğini göreceksin.'
      };
    }
    if (answers.level === 'beginner' && (answers.budget === 'upper' || answers.budget === 'pro')) {
      return {
        title: 'Gelişim Koruması: Bütçen Yüksek Olsa da Karbon Önermedik',
        body: 'Yüksek bütçe seçmene rağmen başlangıç seviyesinde dış karbon veya çok hızlı profesyonel lastikler tekniği bozar. Bunun yerine ömürlük kalitede doğal ağaç tahta ve kontrollü üst sınıf lastiklerle bütçeni en verimli şekilde değerlendirdik.'
      };
    }
    if (answers.currentSetup === 'premade' && effectiveLevel !== 'advanced') {
      return {
        title: 'İlk Ciddi Rakete Geçiş Modu Aktif',
        body: 'Hazır raketten ilk kez sökülebilir lastikli tahtaya geçerken top daha canlı tepki verir. Bu yüzden servis karşılamada sürpriz yaşamanı engelleyen yüksek kontrollü bir kombinasyon seçtik.'
      };
    }
    return null;
  }

  function buildReasons(answers, combo) {
    return [
      '<strong>Tahta Seçimi (' + combo.blade.name + '):</strong> ' +
        combo.blade.compositionLabel + ' (' + combo.blade.speedClass + ') yapısı, ' +
        (STYLE_LABELS[answers.style] || 'dengeli') + ' oyun tarzında topu masada tutmanı ve vuruş hissi geliştirmeni sağlar.',
      '<strong>Forehand (' + combo.fh.name + ' — ' + combo.fhThickness + '):</strong> ' +
        combo.fh.typeLabel + ' karakteri sayesinde spin açılışlarında yüksek güven ve tutarlı falso üretir.',
      '<strong>Backhand (' + combo.bh.name + ' — ' + combo.bhThickness + '):</strong> ' +
        (answers.balance === 'pip_bh'
          ? 'Backhand’de pütürlü/anti oyun tercihin doğrultusunda rakibin falsosunu azaltan kontrollü bir yapı sunar.'
          : answers.balance === 'fh_dominant'
            ? 'Forehand ağırlıklı oyununda backhand tarafında hata oranını düşüren yüksek kontrollü bir denge sağlar.'
            : 'İki kanatta da dengeli atak ve blok yapabilmen için FH yüzeyiyle uyumlu çalışır.'),
      '<strong>Gelişim Avantajı:</strong> Lastikler 1–1.5 yıl içinde aşındığında tahtanı koruyup yalnızca lastikleri yükseltebilirsin.'
    ];
  }

  function recommendSetup(answers) {
    var effectiveLevel = getEffectiveLevel(answers);
    var budgetCfg = BUDGET_RANGES[answers.budget] || BUDGET_RANGES.budget;
    var targetTotal = budgetCfg.target;
    if (answers.level === 'beginner' && targetTotal > 7500) targetTotal = 6200;

    var targetBladeBudget = targetTotal * 0.42;
    var targetRubberBudget = targetTotal * 0.29;

    var allBladesPool = getBlades();
    var curatedBlades = allBladesPool.filter(function (b) { return !b.isNewlySynced; });
    if (!curatedBlades.length) curatedBlades = allBladesPool;

    var allRubbersPool = getRubbers();
    var curatedRubbers = allRubbersPool.filter(function (r) { return !r.isNewlySynced; });
    if (!curatedRubbers.length) curatedRubbers = allRubbersPool;

    var blades = curatedBlades.filter(function (b) { return isBladeAllowed(b, answers, effectiveLevel); });
    if (!blades.length) blades = curatedBlades.slice(0, 5);

    var fhRubbers = curatedRubbers.filter(function (r) { return isRubberAllowed(r, 'fh', answers, effectiveLevel); });
    var bhRubbers = curatedRubbers.filter(function (r) { return isRubberAllowed(r, 'bh', answers, effectiveLevel); });

    var rankedBlades = blades.slice().sort(function (a, b) {
      return scoreBlade(b, answers, effectiveLevel, targetBladeBudget) - scoreBlade(a, answers, effectiveLevel, targetBladeBudget);
    });
    var rankedFh = fhRubbers.slice().sort(function (a, b) {
      return scoreRubber(b, 'fh', answers, effectiveLevel, targetRubberBudget) - scoreRubber(a, 'fh', answers, effectiveLevel, targetRubberBudget);
    });
    var rankedBh = bhRubbers.slice().sort(function (a, b) {
      return scoreRubber(b, 'bh', answers, effectiveLevel, targetRubberBudget) - scoreRubber(a, 'bh', answers, effectiveLevel, targetRubberBudget);
    });

    var primaryBlade = rankedBlades[0];
    var primaryFh = rankedFh[0];
    var primaryBh = rankedBh[0];

    outerLoop:
    for (var i = 0; i < Math.min(4, rankedBlades.length); i++) {
      for (var j = 0; j < Math.min(4, rankedFh.length); j++) {
        for (var k = 0; k < Math.min(4, rankedBh.length); k++) {
          var sum = rankedBlades[i].priceTry + rankedFh[j].priceTry + rankedBh[k].priceTry;
          if (sum <= budgetCfg.max * 1.08) {
            primaryBlade = rankedBlades[i];
            primaryFh = rankedFh[j];
            primaryBh = rankedBh[k];
            break outerLoop;
          }
        }
      }
    }

    if (answers.balance === 'balanced' && primaryFh.type === primaryBh.type && primaryFh.priceTry === primaryBh.priceTry && primaryFh.id !== primaryBh.id) {
      primaryBh = primaryFh;
    }

    var primary = buildCombo(primaryBlade, primaryFh, primaryBh, answers, effectiveLevel, 'Ana Öneri');

    var cheapBlades = blades.slice().sort(function (a, b) { return a.priceTry - b.priceTry; });
    var cheapFh = fhRubbers.slice().sort(function (a, b) { return a.priceTry - b.priceTry; });
    var cheapBh = bhRubbers.slice().sort(function (a, b) { return a.priceTry - b.priceTry; });

    var ecoBlade = cheapBlades.find(function (b) { return b.id !== primary.blade.id && b.priceTry <= primary.blade.priceTry; }) || cheapBlades[0];
    var ecoFh = cheapFh.find(function (r) { return r.id !== primary.fh.id || ecoBlade.id !== primary.blade.id; }) || cheapFh[0];
    var ecoBh = cheapBh[0];
    var budgetAlt = buildCombo(ecoBlade, ecoFh, ecoBh, answers, effectiveLevel, 'Ekonomik Alternatif');

    var altBlade = rankedBlades.find(function (b) { return b.id !== primary.blade.id && b.id !== ecoBlade.id; }) || rankedBlades[1] || primary.blade;
    var altFh = rankedFh.find(function (r) { return r.id !== primary.fh.id; }) || rankedFh[0];
    var altBh = rankedBh.find(function (r) { return r.id !== primary.bh.id; }) || rankedBh[0];
    var stepUpAlt = buildCombo(altBlade, altFh, altBh, answers, effectiveLevel, 'Alternatif Kurulum');

    return {
      primary: primary,
      budgetAlt: budgetAlt,
      stepUpAlt: stepUpAlt,
      recipe: {
        bladeStructure: primary.blade.compositionLabel + ' (' + primary.blade.speedClass + ')',
        fhProfile: primary.fh.typeLabel + ' — ' + primary.fh.hardnessLabel + ' (' + primary.fhThickness + ')',
        bhProfile: primary.bh.typeLabel + ' — ' + primary.bh.hardnessLabel + ' (' + primary.bhThickness + ')',
        handleLabel: HANDLE_LABELS[answers.handle] || 'FL (Konkav Sap)',
        weightEstimate: (primary.blade.weightG + estimateRubberCutWeight(primary.fh, primary.fhThickness) + estimateRubberCutWeight(primary.bh, primary.bhThickness)) + ' g civarı'
      },
      reasons: buildReasons(answers, primary),
      guardrail: buildGuardrailNotice(answers, effectiveLevel, primary),
      effectiveLevel: effectiveLevel
    };
  }

  /* ========================================================================
     2. RAKET YÜKSELTME / GEÇİŞ MOTORU (Upgrade Engine)
     ======================================================================== */
  function recommendUpgrade(input) {
    var curBlade = findBladeOrVirtual(input.currentBladeId);
    var curFh = findRubberOrVirtual(input.currentFhId);
    var curBh = findRubberOrVirtual(input.currentBhId);
    var curMetrics = computeComboMetrics(curBlade, curFh, curBh);

    var goals = Array.isArray(input.goals) && input.goals.length ? input.goals : ['more_spin'];
    var scope = input.scope || 'rubbers_only';
    var level = input.level || 'developing';
    var budgetMax = Number(input.budget) || 5000;

    var wantsSpeed = goals.indexOf('more_speed') !== -1;
    var wantsSpin = goals.indexOf('more_spin') !== -1;
    var wantsControl = goals.indexOf('more_control') !== -1;
    var wantsLight = goals.indexOf('lighter') !== -1;
    var wantsShort = goals.indexOf('short_game') !== -1;
    var wantsPipsBh = goals.indexOf('pips_anti_bh') !== -1;

    // Hedef delta hesaplama
    var targetSpeed = curMetrics.speed + (wantsSpeed ? 14 : 0) - (wantsControl ? 8 : 0);
    var targetSpin = curMetrics.spin + (wantsSpin ? 12 : 4);
    var targetControl = curMetrics.control + (wantsControl ? 12 : (wantsSpeed ? -4 : 2));

    var replaceBlade = (scope === 'blade_only' || scope === 'full' || curBlade.id === 'premade-generic');
    var replaceFh = (scope === 'rubbers_only' || scope === 'fh_only' || scope === 'full' || curFh.id === 'premade-rubber');
    var replaceBh = (scope === 'rubbers_only' || scope === 'bh_only' || scope === 'full' || curBh.id === 'premade-rubber');

    var rawBlades = getBlades();
    var allBlades = rawBlades.filter(function (b) { return !b.isNewlySynced; });
    if (!allBlades.length) allBlades = rawBlades;

    var rawRubbers = getRubbers();
    var allRubbers = rawRubbers.filter(function (r) { return !r.isNewlySynced; });
    if (!allRubbers.length) allRubbers = rawRubbers;

    function scoreUpgradeBlade(b) {
      if (b.id === curBlade.id) return -999;
      if (level === 'beginner' && (b.composition === 'outer_carbon' || b.speedClass === 'OFF+')) return -999;
      if (level === 'developing' && b.composition === 'outer_carbon') return -300;
      var s = 0;
      if (b.level.indexOf(level) !== -1) s += 30;
      if (wantsSpeed) s += (b.speed - curBlade.speed) > 0 && (b.speed - curBlade.speed) <= 22 ? 28 : (b.speed > curBlade.speed ? 10 : -20);
      if (wantsControl) s += (b.control - curBlade.control) >= 0 ? 28 : -15;
      if (wantsSpin) s += (b.feel || 80) * 0.35;
      if (wantsLight) s += Math.max(0, 92 - (b.weightG || 87)) * 3;
      if (wantsShort && b.composition !== 'outer_carbon') s += 15;
      return s;
    }

    function scoreUpgradeRubber(r, side, curR) {
      if (r.id === curR.id) return -999;
      var isSpecial = r.type === 'short_pips' || r.type === 'long_pips' || r.type === 'anti';
      if (side === 'fh' && isSpecial) return -999;
      if (side === 'bh' && wantsPipsBh) {
        if (!isSpecial) return -200;
        return 60 + r.control * 0.5;
      }
      if (side === 'bh' && !wantsPipsBh && isSpecial) return -999;
      if (level === 'beginner' && PRO_ONLY_RUBBERS[r.id]) return -999;

      var s = 0;
      if (r.level.indexOf(level) !== -1) s += 26;
      if (r.idealSide.indexOf(side) !== -1) s += 10;

      if (wantsSpin) s += (r.spin - curR.spin) > 0 ? 28 + (r.spin - curR.spin) * 0.6 : 0;
      if (wantsSpeed) s += (r.speed - curR.speed) > 0 && (r.speed - curR.speed) <= 22 ? 24 : (r.speed > curR.speed ? 8 : -18);
      if (wantsControl) s += (r.control - curR.control) >= 0 ? 28 : -18;
      if (wantsShort && (r.type === 'hybrid' || r.type === 'chinese_tacky' || r.control >= 84)) s += 20;
      if (wantsLight && r.hardnessDeg && r.hardnessDeg <= 43) s += 12;
      return s;
    }

    var candBlades = replaceBlade
      ? allBlades.slice().sort(function (a, b) { return scoreUpgradeBlade(b) - scoreUpgradeBlade(a); })
      : [curBlade];
    var candFh = replaceFh
      ? allRubbers.slice().sort(function (a, b) { return scoreUpgradeRubber(b, 'fh', curFh) - scoreUpgradeRubber(a, 'fh', curFh); })
      : [curFh];
    var candBh = replaceBh
      ? allRubbers.slice().sort(function (a, b) { return scoreUpgradeRubber(b, 'bh', curBh) - scoreUpgradeRubber(a, 'bh', curBh); })
      : [curBh];

    function makeCandidate(blade, fh, bh, tag, whyPrefix) {
      var m = computeComboMetrics(blade, fh, bh);
      var cost = (blade.id !== curBlade.id ? blade.priceTry : 0) +
                 (fh.id !== curFh.id ? fh.priceTry : 0) +
                 (bh.id !== curBh.id ? bh.priceTry : 0);
      var changedParts = [];
      if (blade.id !== curBlade.id) changedParts.push('Tahta');
      if (fh.id !== curFh.id) changedParts.push('Forehand');
      if (bh.id !== curBh.id) changedParts.push('Backhand');

      var fhT = clampThickness(fh, (fh.recommendedThickness && fh.recommendedThickness[level]) || '2.0 mm', level);
      var bhT = clampThickness(bh, (bh.recommendedThickness && bh.recommendedThickness[level]) || '2.0 mm', level);

      return {
        tagLabel: tag,
        blade: blade,
        fh: fh,
        bh: bh,
        fhThickness: fhT,
        bhThickness: bhT,
        metrics: m,
        delta: {
          speedDiff: m.speed - curMetrics.speed,
          spinDiff: m.spin - curMetrics.spin,
          controlDiff: m.control - curMetrics.control
        },
        upgradeCostTry: cost,
        changedParts: changedParts,
        why: whyPrefix + ' Mevcut kurulumuna göre ' +
          (m.spin >= curMetrics.spin ? 'spin +' + (m.spin - curMetrics.spin) + ', ' : '') +
          (m.speed >= curMetrics.speed ? 'hız +' + (m.speed - curMetrics.speed) + ', ' : '') +
          'kontrol farkı ' + (m.control - curMetrics.control >= 0 ? '+' : '') + (m.control - curMetrics.control) + ' puan.'
      };
    }

    // Bütçeye uygun aday havuzu oluştur
    var pairs = [];
    for (var i = 0; i < Math.min(5, candBlades.length); i++) {
      for (var j = 0; j < Math.min(6, candFh.length); j++) {
        for (var k = 0; k < Math.min(6, candBh.length); k++) {
          var b = candBlades[i], f = candFh[j], bh = candBh[k];
          var cost = (b.id !== curBlade.id ? b.priceTry : 0) + (f.id !== curFh.id ? f.priceTry : 0) + (bh.id !== curBh.id ? bh.priceTry : 0);
          if (cost === 0) continue;
          var m = computeComboMetrics(b, f, bh);
          var dist = Math.abs(m.speed - targetSpeed) + Math.abs(m.spin - targetSpin) + Math.abs(m.control - targetControl);
          var withinBudget = cost <= budgetMax * 1.15;
          pairs.push({ blade: b, fh: f, bh: bh, cost: cost, metrics: m, dist: dist, withinBudget: withinBudget });
        }
      }
    }

    pairs.sort(function (a, b) {
      if (a.withinBudget !== b.withinBudget) return a.withinBudget ? -1 : 1;
      return a.dist - b.dist;
    });

    var best = pairs[0] || { blade: candBlades[0], fh: candFh[0], bh: candBh[0], cost: 0 };
    // Kontrollü geçiş (en yüksek kontrol)
    var safePool = pairs.filter(function (p) { return p.withinBudget; });
    if (!safePool.length) safePool = pairs;
    var safe = safePool.slice().sort(function (a, b) { return b.metrics.control - a.metrics.control; })[0] || best;
    // İddialı geçiş (en yüksek hedef hız/spin)
    var bold = safePool.slice().sort(function (a, b) { return (b.metrics.speed + b.metrics.spin) - (a.metrics.speed + a.metrics.spin); })[0] || best;

    // Farklı seçenekler çıkarmaya çalış
    if (safe.blade.id === best.blade.id && safe.fh.id === best.fh.id && safe.bh.id === best.bh.id && safePool.length > 1) {
      safe = safePool[1];
    }
    if (bold.blade.id === best.blade.id && bold.fh.id === best.fh.id && bold.bh.id === best.bh.id && safePool.length > 2) {
      bold = safePool[2];
    }

    var recommendations = [
      makeCandidate(best.blade, best.fh, best.bh, 'Hedef Odaklı İdeal Yükseltme', 'Seçtiğin hedeflere ve bütçene en dengeli uyumu sağlayan kurulum.'),
      makeCandidate(safe.blade, safe.fh, safe.bh, 'Kontrollü / Güvenli Geçiş', 'Alışma sürecini en kısa tutarak hata oranını koruyan geçiş.'),
      makeCandidate(bold.blade, bold.fh, bold.bh, 'Üst Vites / İddialı Geçiş', 'Bir basamak daha yüksek tempo ve tavan performans sunan seçenek.')
    ];

    // Antrenör Tavsiyesi
    var coachAdvice = null;
    var solidWoodIds = ['yasaka-sweden-extra', 'stiga-allround-classic', 'donic-appelgren-allplay', 'butterfly-primorac', 'nittaku-acoustic', 'tibhar-stratus-pw', 'butterfly-korbel'];
    if (solidWoodIds.indexOf(curBlade.id) !== -1 && (scope === 'full' || scope === 'blade_only') && !wantsSpeed) {
      coachAdvice = {
        title: 'Antrenör İpucu: Tahtan Zaten Çok İyi!',
        body: curBlade.name + ' yıllarca kullanılabilecek kaliteli bir doğal ağaç şasi. Eğer amacın daha fazla spin veya kontrolse tüm raketi değiştirmek yerine kapsamı “Sadece Lastikleri Yenile” yaparak bütçenden binlerce TL tasarruf edebilirsin.'
      };
    } else if (recommendations[0].delta.speedDiff > 22) {
      coachAdvice = {
        title: 'Hız Sıçraması Uyarısı (+' + recommendations[0].delta.speedDiff + ' Puan)',
        body: 'Mevcut raketine göre oldukça hızlı bir geçiş hedefliyorsun. İlk 3–4 antrenmanda topların masadan uzun çıkmaması için “Kontrollü / Güvenli Geçiş” seçeneğini incelemeni öneririz.'
      };
    } else if (curBlade.id === 'premade-generic') {
      coachAdvice = {
        title: 'Hazır Raketten İlk Gerçek Yükseltme',
        body: 'Hazır raketlerin lastikleri sökülemediği için bu aşamada tam bir toplama set kuruyoruz. Bundan sonraki güncellemelerinde artık tahtanı değiştirmeden sadece lastik yenileyebileceksin.'
      };
    }

    return {
      currentSummary: {
        blade: curBlade,
        fh: curFh,
        bh: curBh,
        metrics: curMetrics
      },
      recommendations: recommendations,
      coachAdvice: coachAdvice,
      goals: goals,
      scope: scope
    };
  }

  function formatUpgradeShareText(result) {
    var cur = result.currentSummary;
    var top = result.recommendations[0];
    return [
      '🏓 RaketPusula — Raket Yükseltme Planım',
      'Mevcut: ' + cur.blade.name + ' + ' + cur.fh.name + ' / ' + cur.bh.name,
      '----------------------------------',
      '✨ Önerilen: ' + top.tagLabel,
      '🪵 Tahta: ' + top.blade.name + (top.blade.id === cur.blade.id ? ' (Korunuyor)' : ' ~' + top.blade.priceTry + ' TL'),
      '🔴 FH: ' + top.fh.name + ' (' + top.fhThickness + ')' + (top.fh.id === cur.fh.id ? ' (Korunuyor)' : ' ~' + top.fh.priceTry + ' TL'),
      '⚫ BH: ' + top.bh.name + ' (' + top.bhThickness + ')' + (top.bh.id === cur.bh.id ? ' (Korunuyor)' : ' ~' + top.bh.priceTry + ' TL'),
      '📊 Değişim: Hız ' + (top.delta.speedDiff >= 0 ? '+' : '') + top.delta.speedDiff +
        ' | Spin ' + (top.delta.spinDiff >= 0 ? '+' : '') + top.delta.spinDiff +
        ' | Kontrol ' + (top.delta.controlDiff >= 0 ? '+' : '') + top.delta.controlDiff,
      '💰 Yükseltme Maliyeti: ~' + top.upgradeCostTry + ' TL'
    ].join('\n');
  }

  /* ========================================================================
     3. KAFA KAFAYA DERİN KARŞILAŞTIRMA ANALİZİ (VS Arena)
     ======================================================================== */
  function analyzeHeadToHead(items, kind) {
    if (!items || items.length < 2) return null;
    var isBlade = kind === 'blades';

    var fastest = items.slice().sort(function (a, b) { return b.speed - a.speed; })[0];
    var mostControl = items.slice().sort(function (a, b) { return b.control - a.control; })[0];
    var pricedItems = items.filter(function (x) { return (x.priceTry || 0) > 0; });
    var bestValue = pricedItems.length ? pricedItems.slice().sort(function (a, b) { return a.priceTry - b.priceTry; })[0] : null;
    var topSpinOrFeel = items.slice().sort(function (a, b) {
      return isBlade ? ((b.feel || 0) - (a.feel || 0)) : ((b.spin || 0) - (a.spin || 0));
    })[0];

    var insights = [];

    // Hız & Kontrol makası
    var speedGap = fastest.speed - items.slice().sort(function (a, b) { return a.speed - b.speed; })[0].speed;
    if (speedGap >= 5) {
      insights.push(
        '<strong>Hız &amp; Tempo Farkı:</strong> <strong>' + fastest.name + '</strong> bu gruptaki en hızlı seçenek (Hız ' + fastest.speed + '), buna karşılık <strong>' +
        mostControl.name + '</strong> en yüksek kontrolü ve hata affediciliği sunuyor (Kontrol ' + mostControl.control + ').'
      );
    } else {
      insights.push(
        '<strong>Çok Yakın Hız Sınıfı:</strong> Seçilen modeller hız açısından birbirine oldukça yakın (fark yalnızca ' + speedGap + ' puan); karar verirken his ve yapı farkına odaklanmalısın.'
      );
    }

    if (isBlade) {
      var hasOuter = items.some(function (b) { return b.composition === 'outer_carbon'; });
      var hasInner = items.some(function (b) { return b.composition === 'inner_carbon'; });
      var hasWood = items.some(function (b) { return b.composition === '5_wood' || b.composition === '7_wood'; });
      if (hasOuter && (hasInner || hasWood)) {
        insights.push(
          '<strong>Katman Mimarisi Farkı:</strong> Dış karbonlu modeller topu temas anında çok hızlı fırlatır; inner karbon veya saf ağaç modeller ise yavaş vuruşlarda topu daha uzun tutarak spin ve kısa oyun güveni verir.'
        );
      }
      var maxFeel = topSpinOrFeel;
      insights.push(
        '<strong>Top Hissi (Dwell Time):</strong> Topluluk yorumlarına göre en net vuruş geri bildirimini <strong>' + maxFeel.name + '</strong> veriyor (' +
        (maxFeel.communityRatings ? maxFeel.communityRatings.revspinFeel + '/10 Revspin His' : 'Yüksek his') + ').'
      );
    } else {
      var degs = items.filter(function (r) { return typeof r.hardnessDeg === 'number'; });
      if (degs.length >= 2) {
        var hardest = degs.slice().sort(function (a, b) { return b.hardnessDeg - a.hardnessDeg; })[0];
        var softest = degs.slice().sort(function (a, b) { return a.hardnessDeg - b.hardnessDeg; })[0];
        if (hardest.hardnessDeg - softest.hardnessDeg >= 3) {
          insights.push(
            '<strong>Sünger Sertliği Farkı (' + softest.hardnessDeg + '° vs ' + hardest.hardnessDeg + '°):</strong> <strong>' + softest.name +
            '</strong> topu süngere kolayca gömerek backhand ve orta güçteki spinleri kolaylaştırır; <strong>' + hardest.name +
            '</strong> ise hızlı kol savuruşunda daha ağır top ve keskin blok verir.'
          );
        }
      }
      insights.push(
        '<strong>Spin Tavanı:</strong> Maksimum falso potansiyeli <strong>' + topSpinOrFeel.name + '</strong> modelinde öne çıkıyor (Spin ' + topSpinOrFeel.spin + '/100).'
      );
    }

    // Fiyat farkı analizi
    var priciest = pricedItems.length ? pricedItems.slice().sort(function (a, b) { return b.priceTry - a.priceTry; })[0] : null;
    if (bestValue && priciest && priciest.priceTry - bestValue.priceTry >= 600) {
      insights.push(
        '<strong>Bütçe / Verimlilik Dengesi:</strong> <strong>' + bestValue.name + '</strong> (~' + bestValue.priceTry.toLocaleString('tr-TR') +
        ' ₺), en pahalı seçenek olan ' + priciest.name + ' modelinden yaklaşık ' +
        (priciest.priceTry - bestValue.priceTry).toLocaleString('tr-TR') + ' ₺ daha ekonomik.'
      );
    }

    return {
      fastest: fastest,
      mostControl: mostControl,
      bestValue: bestValue,
      topSpinOrFeel: topSpinOrFeel,
      insights: insights
    };
  }

  function getDynamicCustomForBudget(budgetTry) {
    var blades = getBlades();
    var rubbers = getRubbers();
    var byId = function (list, id) { return list.find(function (x) { return x.id === id; }) || list[0]; };
    var spec;
    if (budgetTry < 1900) spec = { bladeId: 'yinhe-n11s', fhId: 'yinhe-mercury-2', bhId: 'yinhe-mercury-2', fhT: '1.8 mm', bhT: '1.8 mm' };
    else if (budgetTry < 2600) spec = { bladeId: 'yinhe-e3', fhId: 'palio-ak47-blue', bhId: 'lkt-rapid-soft', fhT: '2.0 mm', bhT: '1.8 mm' };
    else if (budgetTry < 3600) spec = { bladeId: 'yinhe-w6', fhId: 'yinhe-big-dipper', bhId: 'palio-ak47-blue', fhT: '2.0 mm', bhT: '1.8 mm' };
    else if (budgetTry < 5000) spec = { bladeId: 'yasaka-sweden-extra', fhId: 'xiom-vega-intro', bhId: 'lkt-rapid-soft', fhT: '2.0 mm', bhT: '1.8 mm' };
    else spec = { bladeId: 'yasaka-sweden-extra', fhId: 'xiom-vega-europe', bhId: 'xiom-vega-europe', fhT: '2.0 mm', bhT: '2.0 mm' };

    var blade = byId(blades, spec.bladeId);
    var fh = byId(rubbers, spec.fhId);
    var bh = byId(rubbers, spec.bhId);
    var m = computeComboMetrics(blade, fh, bh);
    m.feel = blade.feel;

    return {
      blade: blade, fh: fh, bh: bh,
      fhThickness: spec.fhT, bhThickness: spec.bhT,
      totalPriceTry: blade.priceTry + fh.priceTry + bh.priceTry,
      metrics: m
    };
  }

  function formatShareText(result, answers) {
    var p = result.primary;
    return [
      '🏓 RaketPusula — İlk Masa Tenisi Raket Reçetem',
      'Seviye: ' + (LEVEL_LABELS[answers.level] || answers.level),
      'Oyun Tarzı: ' + (STYLE_LABELS[answers.style] || answers.style),
      '----------------------------------',
      '🪵 Tahta: ' + p.blade.name + ' (' + p.blade.speedClass + ', ' + (answers.handle || 'FL') + ' sap) ~' + p.blade.priceTry + ' TL',
      '🔴 Forehand: ' + p.fh.name + ' (' + p.fhThickness + ') ~' + p.fh.priceTry + ' TL',
      '⚫ Backhand: ' + p.bh.name + ' (' + p.bhThickness + ') ~' + p.bh.priceTry + ' TL',
      '💰 Toplam Tahmini Bütçe: ~' + p.totalPriceTry + ' TL'
    ].join('\n');
  }

  /* ========================================================================
     4. ÖZEL KOMBİNASYON ANALİZÖRÜ (Kombin Kur — #kombin)
     ======================================================================== */
  function estimateRubberCutWeight(rubber, thickness) {
    var base = 44;
    if (rubber.type === 'long_pips') base = /ox/i.test(thickness) ? 18 : 28;
    else if (rubber.type === 'short_pips') base = 36;
    else if (rubber.type === 'anti') base = 38;
    else if (rubber.type === 'chinese_tacky' || rubber.type === 'hybrid') base = 49;
    else if (rubber.hardnessDeg && rubber.hardnessDeg <= 41) base = 41;
    else if (rubber.hardnessDeg && rubber.hardnessDeg >= 48) base = 48;

    if (/0\.5|0\.6|0\.7|0\.9|1\.0|1\.1|1\.2|1\.3|1\.5|1\.6|1\.7|1\.8/.test(thickness)) base -= 3;
    else if (/2\.1|2\.15|2\.2|2\.3|2\.5|max/i.test(thickness)) base += 3;
    return base;
  }

  function analyzeCustomCombo(input) {
    var blades = getBlades();
    var rubbers = getRubbers();
    var blade = blades.find(function (b) { return b.id === input.bladeId; });
    var fh = rubbers.find(function (r) { return r.id === input.fhId; });
    var bh = rubbers.find(function (r) { return r.id === input.bhId; });
    if (!blade || !fh || !bh) return null;

    var fhThickness = input.fhThickness || clampThickness(fh, '2.0 mm', 'intermediate');
    var bhThickness = input.bhThickness || clampThickness(bh, '2.0 mm', 'intermediate');
    var handle = input.handle || (blade.handles && blade.handles[0]) || 'FL';

    var metrics = computeComboMetrics(blade, fh, bh);
    // Sünger kalınlığının hız ve kontrole ince ayarı (FH + BH)
    if (/1\.3|1\.5|1\.6|1\.7|1\.8/.test(fhThickness)) { metrics.speed = Math.max(20, metrics.speed - 3); metrics.control = Math.min(99, metrics.control + 4); }
    if (/2\.1|2\.15|2\.2|2\.3|2\.5|max/i.test(fhThickness)) { metrics.speed = Math.min(99, metrics.speed + 3); metrics.control = Math.max(20, metrics.control - 3); }
    if (/ox|0\.5|0\.6|0\.7|0\.9|1\.0|1\.1|1\.2|1\.5|1\.7|1\.8/i.test(bhThickness)) { metrics.speed = Math.max(20, metrics.speed - 2); metrics.control = Math.min(99, metrics.control + 3); }
    if (/2\.1|2\.15|2\.2|2\.3|2\.5|max/i.test(bhThickness)) { metrics.speed = Math.min(99, metrics.speed + 2); metrics.control = Math.max(20, metrics.control - 2); }
    var forgiveness = Math.round(metrics.control * 0.65 + (blade.feel || 80) * 0.35);

    var estWeightG = (blade.weightG || 86) + estimateRubberCutWeight(fh, fhThickness) + estimateRubberCutWeight(bh, bhThickness);
    var totalPriceTry = (blade.priceTry || 0) + (fh.priceTry || 0) + (bh.priceTry || 0);

    var score = 88;
    var synergyNotes = [];
    var pros = [];
    var cons = [];

    var isOuterCarbon = blade.composition === 'outer_carbon';
    var isInnerCarbon = blade.composition === 'inner_carbon';
    var isWood = String(blade.composition || '').indexOf('_wood') !== -1;
    var isDefBlade = blade.speedClass === 'DEF';

    var fhSpecial = fh.type === 'long_pips' || fh.type === 'anti';
    var bhSpecial = bh.type === 'long_pips' || bh.type === 'anti' || bh.type === 'short_pips';

    // 1. Tahta x Lastik Sertlik & Yapı Sinerjisi
    if (isOuterCarbon && fh.hardnessDeg && fh.hardnessDeg >= 50 && fh.type === 'esn') {
      score -= 10;
      synergyNotes.push('<strong>Çok Sert Çift Kombinasyon:</strong> ' + blade.name + ' (dış karbon) ile ' + fh.name + ' (' + fh.hardnessDeg + '°) birleştiğinde top yüzeyden çok hızlı çıkar. Tam güçle oynamayanlar için hata payı daralır.');
      cons.push('Kısa oyunda ve servis karşılamada yüksek sıçrama — teknik hatayı affetmez');
    } else if (isOuterCarbon && (fh.hardnessDeg && fh.hardnessDeg <= 45 || fh.type === 'hybrid' || fh.type === 'chinese_tacky')) {
      score += 4;
      synergyNotes.push('<strong>Dengeli Dış Karbon Eşleşmesi:</strong> Dış karbonun hızı, ' + fh.name + ' lastiğinin top tutma karakteriyle iyi dengeleniyor.');
      pros.push('Geniş tatlı nokta üzerinde kararlı blok ve hızlı kontra');
    }

    if (isInnerCarbon && (fh.type === 'hybrid' || fh.type === 'chinese_tacky' || fh.spin >= 88)) {
      score += 6;
      synergyNotes.push('<strong>İç Karbon + Spin Sinerjisi:</strong> İç karbon mimarisi yavaş vuruşlarda ağaç kontrolü, sert topspinlerde ekstra hız vererek spin odaklı oyun için altın denge kurar.');
      pros.push('Çift vitesli yapı: kısa oyunda sakin, tam vuruşta yüksek tempo');
    }

    if (isWood && blade.speedClass.indexOf('ALL') !== -1 && (fh.id === 'butterfly-tenergy-05' || fh.id === 'butterfly-dignics-05' || fh.id === 'tibhar-mxp')) {
      score -= 7;
      synergyNotes.push('<strong>Yumuşak Tahta + Pro Lastik Dengesizliği:</strong> ' + blade.name + ' çok kontrollüyken üzerindeki ' + fh.name + ' oldukça agresif. Pro lastiğin tam performansını görmek için OFF-/OFF bir şasi daha uyumlu olabilir.');
      cons.push('Tahta ile lastik hız sınıfı arasında bir kademe fark var');
    }

    // 2. Savunma / Pütür / Anti Kuralları
    if (fhSpecial) {
      score -= 18;
      synergyNotes.push('<strong>Uyarı (Forehand’de Uzun Pütür/Anti):</strong> Forehand yüzünde ' + fh.typeLabel + ' seçili. Çok özel bir stilin yoksa forehand’de düz veya kısa pütür kullanmak sayı üretmeni kolaylaştırır.');
      cons.push('Forehand hücum opsiyonları ciddi ölçüde kısıtlanır');
    }

    if (isDefBlade && !bhSpecial && fh.speed >= 88) {
      score -= 8;
      synergyNotes.push('<strong>DEF Tahta Üzerinde Hızlı Lastik:</strong> ' + blade.name + ' savunma tahtası olduğu için hızlı atak lastiklerinin hızını emer; modern defans için daha yumuşak veya 1.8 mm sünger daha uyumlu olur.');
    }

    if (bh.type === 'long_pips' && /2\.0|2\.1|max/i.test(bhThickness)) {
      score -= 12;
      synergyNotes.push('<strong>Uzun Pütür Sünger Kalınlığı Uyarısı:</strong> Uzun pütürde ' + bhThickness + ' sünger falso terslemesini azaltır ve kontrolü zorlaştırır. Genellikle OX (süngersiz) veya 0.5–1.0 mm tercih edilir.');
      cons.push('Uzun pütür için sünger kalınlığı fazla yüksek seçilmiş');
    }

    if ((bh.type === 'long_pips' || bh.type === 'anti') && (isDefBlade || blade.composition === '7_wood' || blade.composition === '3_wood' || blade.speedClass === 'ALL')) {
      score += 5;
      synergyNotes.push('<strong>Özel Stil Uyumu:</strong> ' + blade.name + ' gövdesi, backhand’deki ' + bh.name + ' ile falso terslemesi ve kontrollü blok için çok verimli bir zemin oluşturur.');
      pros.push('Rakibin spin ritmini bozan kontrollü backhand düzeni');
    }

    if (fh.type === 'chinese_tacky' && /1\.5|1\.7|1\.8/.test(fhThickness)) {
      score -= 6;
      synergyNotes.push('<strong>Çin Yapışkan Lastikte İnce Sünger:</strong> ' + fh.name + ' gibi sert Çin lastikleri 2.1 mm / 2.15 mm süngerde tam yay üretir; 1.8 mm’de oldukça ölü ve yavaş kalabilir.');
    }

    // 3. FH vs BH Denge Kontrolü
    if (bh.speed - fh.speed >= 10 && !bhSpecial) {
      score -= 6;
      synergyNotes.push('<strong>FH / BH Hız Dengesizliği:</strong> Backhand lastiğin (' + bh.name + ') forehand’den belirgin biçimde daha hızlı. Genelde oyuncuların %85’i forehand’i en az backhand kadar hızlı veya biraz daha sert tutar.');
      cons.push('Backhand yüzü forehand’den daha kontrolsüz tepki verebilir');
    } else if (!bhSpecial && fh.spin >= bh.spin && bh.control >= fh.control - 2) {
      pros.push('Forehand atak gücü ile Backhand kontrolü arasında sağlıklı denge');
    }

    // 4. Ağırlık Kontrolü
    if (estWeightG >= 194) {
      score -= 5;
      synergyNotes.push('<strong>Ağır Raket Uyarısı (~' + estWeightG + ' g):</strong> Toplam raket ağırlığı 194 gramın üzerine çıkıyor. Uzun maçlarda bileği ve ön kolu yorabilir; bir tarafta daha hafif sünger düşünülebilir.');
      cons.push('Toplam ağırlık (~' + estWeightG + ' g) ortalamanın üzerinde');
    } else if (estWeightG <= 176) {
      pros.push('Hafif ve çevik raket dengesi (~' + estWeightG + ' g) — hızlı bilek geçişleri');
    }

    // Ek Artılar & Eksiler
    if (metrics.control >= 84) pros.push('Yüksek kontrol (' + metrics.control + '/100) ile hata affeden masa içi oyun');
    if (metrics.spin >= 88) pros.push('Yüksek falso üretimi (' + metrics.spin + '/100) ile etkili servis ve topspin');
    if (metrics.speed >= 88) {
      pros.push('Yüksek tempo ve bitirici şut gücü (' + metrics.speed + '/100)');
      if (metrics.control < 78) cons.push('Yüksek hız nedeniyle temel tekniği oturmamış oyuncularda toplar dışarı kaçabilir');
    }
    if (synergyNotes.length === 0) {
      synergyNotes.push('<strong>Dengeli Eşleşme:</strong> Seçtiğin ' + blade.name + ' gövdesi, ' + fh.name + ' ve ' + bh.name + ' lastikleri arasında hız, sertlik ve top hissi açısından sorunsuz bir uyum bulunuyor.');
    }
    if (cons.length === 0) {
      cons.push('Lastik yüzeylerinin spin ömrünü korumak için oyun sonrası temizlik ve koruyucu film gerekir');
    }

    score = Math.max(35, Math.min(98, score));
    var verdictLabel = score >= 86 ? 'Mükemmel Uyum' : (score >= 74 ? 'İyi Uyum' : (score >= 60 ? 'Dikkat Gerektirir' : 'Uyumsuz / Riskli'));
    var verdictTone = score >= 86 ? 'emerald' : (score >= 74 ? 'sky' : (score >= 60 ? 'amber' : 'crimson'));

    // Uygun Seviye ve Oyun Tarzları
    var recommendedLevel = 'Orta / Düzenli Kulüp Oyuncusu';
    if (metrics.speed >= 89 || isOuterCarbon) recommendedLevel = 'İleri / Turnuva & Lig Oyuncusu';
    else if (metrics.control >= 86 && metrics.speed <= 76) recommendedLevel = 'Yeni Başlayan & Gelişmekte Olan Oyuncu';
    else if (metrics.control >= 80 && metrics.speed <= 85) recommendedLevel = 'Gelişmekte Olan & Orta Seviye Kulüp Oyuncusu';

    var idealPlaystyles = [];
    if (bh.type === 'long_pips' || isDefBlade) idealPlaystyles.push('Savunma & Uzak Kesme (Chop)');
    if (bh.type === 'anti' || bh.type === 'short_pips') idealPlaystyles.push('Bozucu Blok & Masa Üstü Şut');
    if (metrics.spin >= 86 && !fhSpecial) idealPlaystyles.push('Spin Odaklı Topspin Hücumu');
    if (metrics.speed >= 86 && !isDefBlade) idealPlaystyles.push('Hızlı Kontra & Atak');
    if (metrics.control >= 82) idealPlaystyles.push('Kontrollü Blok & Allround Oyun');
    if (!idealPlaystyles.length) idealPlaystyles.push('Çok Yönlü Kulüp Oyunu');

    return {
      blade: blade,
      fh: fh,
      bh: bh,
      fhThickness: fhThickness,
      bhThickness: bhThickness,
      handle: handle,
      metrics: {
        speed: metrics.speed,
        spin: metrics.spin,
        control: metrics.control,
        feel: forgiveness
      },
      estimatedWeightG: estWeightG,
      totalPriceTry: totalPriceTry,
      compatibilityScore: score,
      verdictLabel: verdictLabel,
      verdictTone: verdictTone,
      recommendedLevel: recommendedLevel,
      idealPlaystyles: idealPlaystyles,
      synergyNotes: synergyNotes,
      pros: pros,
      cons: cons
    };
  }

  function formatComboShareText(a) {
    return [
      '🏓 RaketPusula — Özel Raket Kombinasyonum',
      'Uyum Puanı: ' + a.compatibilityScore + '/100 (' + a.verdictLabel + ')',
      'Uygun Seviye: ' + a.recommendedLevel,
      '----------------------------------',
      '🪵 Tahta: ' + a.blade.name + ' (' + a.blade.speedClass + ', ' + a.handle + ') ~' + a.blade.priceTry + ' TL',
      '🔴 Forehand: ' + a.fh.name + ' (' + a.fhThickness + ') ~' + a.fh.priceTry + ' TL',
      '⚫ Backhand: ' + a.bh.name + ' (' + a.bhThickness + ') ~' + a.bh.priceTry + ' TL',
      '⚖️ Tahmini Ağırlık: ~' + a.estimatedWeightG + ' g | 💰 Toplam: ~' + a.totalPriceTry + ' TL'
    ].join('\n');
  }

  return {
    BUDGET_RANGES: BUDGET_RANGES,
    LEVEL_LABELS: LEVEL_LABELS,
    STYLE_LABELS: STYLE_LABELS,
    HANDLE_LABELS: HANDLE_LABELS,
    VIRTUAL_BLADES: VIRTUAL_BLADES,
    VIRTUAL_RUBBERS: VIRTUAL_RUBBERS,
    recommendSetup: recommendSetup,
    recommendUpgrade: recommendUpgrade,
    analyzeHeadToHead: analyzeHeadToHead,
    analyzeCustomCombo: analyzeCustomCombo,
    getDynamicCustomForBudget: getDynamicCustomForBudget,
    formatShareText: formatShareText,
    formatUpgradeShareText: formatUpgradeShareText,
    formatComboShareText: formatComboShareText
  };
})();
