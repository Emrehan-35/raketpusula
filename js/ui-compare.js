/* ==========================================================================
   RaketPusula — Misyon 3: Derin Karşılaştırma Arenası (#karsilastir)
   Resmi Üretici Verisi + Revspin/Forum Konsensüsü + Antrenör & Eşleşme Notu
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UICompare = (function () {
  var PRESETS = {
    blades: [
      { label: 'Viscaria vs. Innerforce ALC vs. Long 5', ids: ['butterfly-viscaria', 'butterfly-innerforce-alc', 'dhs-hurricane-long-5'] },
      { label: 'Fan Zhendong ALC vs. Harimoto ALC vs. Viscaria', ids: ['butterfly-fan-zhendong-alc', 'butterfly-harimoto-innerforce-alc', 'butterfly-viscaria'] },
      { label: 'Ma Lin Extra Off vs. Xiom Offensive S vs. Infinity VPS', ids: ['yasaka-ma-lin-extra-offensive', 'xiom-offensive-s', 'stiga-infinity-vps-v'] },
      { label: 'Sweden Extra vs. Primorac vs. Stratus PW', ids: ['yasaka-sweden-extra', 'butterfly-primorac', 'tibhar-stratus-pw'] },
      { label: 'Yinhe N-11s vs. Yinhe W-6 vs. Stiga Allround', ids: ['yinhe-n11s', 'yinhe-w6', 'stiga-allround-classic'] },
      { label: 'Viscaria vs. Timo Boll ALC vs. Ovtcharov TC', ids: ['butterfly-viscaria', 'butterfly-timo-boll-alc', 'donic-ovtcharov-true-carbon'] }
    ],
    rubbers: [
      { label: 'Glayzer vs. Rozena vs. Vega X', ids: ['butterfly-glayzer', 'butterfly-rozena', 'xiom-vega-x'] },
      { label: 'Dignics 05 vs. Hybrid K3 vs. DNA Platinum M', ids: ['butterfly-dignics-05', 'tibhar-hybrid-k3', 'stiga-dna-platinum-m'] },
      { label: 'Vega Europe vs. Rozena vs. Fastarc C-1', ids: ['xiom-vega-europe', 'butterfly-rozena', 'nittaku-fastarc-c1'] },
      { label: 'Tenergy 05 vs. Dignics 09C vs. MX-P', ids: ['butterfly-tenergy-05', 'butterfly-dignics-09c', 'tibhar-mxp'] },
      { label: 'Rasanter R47 vs. Bluestorm Z2 vs. Dynaryz AGR', ids: ['andro-rasanter-r47', 'donic-bluestorm-z2', 'joola-dynaryz-agr'] },
      { label: 'Hurricane 3 Neo vs. Rakza Z vs. Battle II', ids: ['dhs-hurricane-3-neo', 'yasaka-rakza-z', 'friendship-battle-2'] }
    ]
  };

  var state = {
    kind: 'blades', // 'blades' | 'rubbers'
    selectedIds: ['butterfly-viscaria', 'butterfly-innerforce-alc', 'dhs-hurricane-long-5']
  };

  function openWith(kind, ids) {
    state.kind = (kind === 'blade' || kind === 'blades') ? 'blades' : 'rubbers';
    state.selectedIds = (ids || []).slice(0, 3);
    while (state.selectedIds.length < 3) state.selectedIds.push('');
    window.location.hash = '#karsilastir';
  }

  function renderSelectOptions(pool, currentId, allowNone) {
    var V = window.RaketPusula.Visuals;
    var html = allowNone ? '<option value="">— 3. Ürün Seçme (İsteğe Bağlı) —</option>' : '';
    var byBrand = {};
    pool.forEach(function (it) {
      if (!byBrand[it.brand]) byBrand[it.brand] = [];
      byBrand[it.brand].push(it);
    });
    Object.keys(byBrand).sort().forEach(function (brand) {
      html += '<optgroup label="' + V.escapeHtml(brand) + '">';
      byBrand[brand].forEach(function (it) {
        html += '<option value="' + V.escapeHtml(it.id) + '"' + (currentId === it.id ? ' selected' : '') + '>' +
          V.escapeHtml(it.name) + ' (~' + it.priceTry + ' ₺)</option>';
      });
      html += '</optgroup>';
    });
    return html;
  }

  function renderItemColumn(item, isBlade, analysis) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;

    var badges = [];
    if (analysis && analysis.fastest.id === item.id) badges.push('<span class="badge badge-amber">En Hızlı</span>');
    if (analysis && analysis.mostControl.id === item.id) badges.push('<span class="badge badge-emerald">En Kontrollü</span>');
    if (analysis && analysis.bestValue.id === item.id) badges.push('<span class="badge badge-sky">En Ekonomik</span>');

    var off = item.officialSpecs || {};
    var comm = item.communityRatings || {};
    var pairKind = isBlade ? 'rubbers' : 'blades';
    var pairedHtml = (item.pairedWith || []).map(function (pid) {
      var target = Store.getById(pairKind, pid);
      if (!target) return '';
      return '<button type="button" class="pairing-chip-btn" data-inspect-pair="' + (isBlade ? 'rubber' : 'blade') + '" data-pair-id="' + V.escapeHtml(target.id) + '">' +
        V.escapeHtml(target.name) + '</button>';
    }).join('');

    var officialRows = isBlade
      ? '<div><strong>Sınıf:</strong> ' + V.escapeHtml(item.speedClass) + '</div>' +
        '<div><strong>Katman:</strong> ' + V.escapeHtml(off.plyWood || item.compositionLabel) + '</div>' +
        '<div><strong>Ağırlık / Kalınlık:</strong> ~' + item.weightG + ' g / ' + item.thicknessMm + ' mm</div>' +
        '<div><strong>Boyut / Menşei:</strong> ' + V.escapeHtml(off.bladeSize || '-') + ' • ' + V.escapeHtml(off.origin || '-') + '</div>'
      : '<div><strong>Tür:</strong> ' + V.escapeHtml(item.typeLabel) + '</div>' +
        '<div><strong>Sertlik:</strong> ' + V.escapeHtml(item.hardnessLabel) + (item.hardnessDeg ? ' (' + item.hardnessDeg + '°)' : '') + '</div>' +
        '<div><strong>Teknoloji:</strong> ' + V.escapeHtml(off.technology || '-') + '</div>' +
        '<div><strong>Çıkış Açısı / Menşei:</strong> ' + V.escapeHtml(item.throwAngle) + ' • ' + V.escapeHtml(off.origin || '-') + '</div>';

    var revspinGrid = isBlade
      ? '<div class="revspin-mini-grid">' +
          '<span>Hız: <strong class="mono">' + (comm.revspinSpeed || '-') + '/10</strong></span>' +
          '<span>Kontrol: <strong class="mono">' + (comm.revspinControl || '-') + '/10</strong></span>' +
          '<span>Top Hissi: <strong class="mono">' + (comm.revspinFeel || '-') + '/10</strong></span>' +
          '<span>Sertlik: <strong class="mono">' + (comm.stiffness || '-') + '/10</strong></span>' +
        '</div>'
      : '<div class="revspin-mini-grid">' +
          '<span>Hız: <strong class="mono">' + (comm.revspinSpeed || '-') + '/10</strong></span>' +
          '<span>Spin: <strong class="mono">' + (comm.revspinSpin || '-') + '/10</strong></span>' +
          '<span>Kontrol: <strong class="mono">' + (comm.revspinControl || '-') + '/10</strong></span>' +
          '<span>Ömür: <strong class="mono">' + (comm.durability || '-') + '/10</strong></span>' +
        '</div>';

    var metricsObj = isBlade
      ? { speed: item.speed, control: item.control, feel: item.feel }
      : { speed: item.speed, spin: item.spin, control: item.control };

    return (
      '<article class="vs-item-card">' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<span class="equip-brand">' + V.escapeHtml(item.brand) + '</span>' +
              '<h3 style="font-size:1.22rem;margin-top:2px;">' + V.escapeHtml(item.name) + '</h3>' +
            '</div>' +
            '<span class="mono" style="font-weight:800;font-size:1.05rem;color:var(--color-navy);">~' + V.formatTry(item.priceTry) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' + badges.join('') + '</div>' +
        '</div>' +

        V.renderMetricBars(metricsObj) +

        '<div class="layer-block">' +
          '<div class="layer-block-title">1. Resmi Üretici Verileri</div>' +
          '<div style="display:grid;gap:4px;font-size:0.84rem;">' + officialRows + '</div>' +
        '</div>' +

        '<div class="layer-block">' +
          '<div class="layer-block-title">2. Revspin &amp; Forum Konsensüsü (' + (comm.reviewVolume || 0) + '+ Yorum)</div>' +
          revspinGrid +
          '<p style="margin-top:8px;font-size:0.83rem;color:var(--color-slate-deep);">' + V.escapeHtml(comm.forumConsensus || item.summary) + '</p>' +
        '</div>' +

        '<div class="layer-block" style="background:var(--color-emerald-soft);border-color:var(--color-emerald-border);">' +
          '<div class="layer-block-title" style="color:var(--color-emerald);">3. Antrenör Notu &amp; Uyumlu Eşleşmeler</div>' +
          '<p style="font-size:0.84rem;color:#065F46;">' + V.escapeHtml(item.coachNote || item.bestFor) + '</p>' +
          (pairedHtml ? '<div class="pairing-chips">' + pairedHtml + '</div>' : '') +
        '</div>' +

        '<div style="padding-top:10px;border-top:1px solid var(--color-surface-subtle);margin-top:auto;">' +
          (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(item, 'compact') : '') +
          '<div style="display:flex;justify-content:flex-end;margin-top:10px;">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-upg-from="' + V.escapeHtml(item.id) + '">Bundan Yükselt →</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var Engine = window.RaketPusula.Engine;

    var isBlade = state.kind === 'blades';
    var pool = isBlade ? Store.getBlades() : Store.getRubbers();

    // Geçerli ID kontrolü
    var validSelected = state.selectedIds.map(function (id, idx) {
      if (!id) return '';
      return pool.some(function (x) { return x.id === id; }) ? id : (idx < 2 ? pool[idx].id : '');
    });
    if (!validSelected[0] && pool[0]) validSelected[0] = pool[0].id;
    if (!validSelected[1] && pool[1]) validSelected[1] = pool[1].id;
    state.selectedIds = validSelected;

    var items = validSelected.filter(Boolean).map(function (id) {
      return pool.find(function (x) { return x.id === id; });
    }).filter(Boolean);

    var analysis = Engine.analyzeHeadToHead(items, state.kind);
    var presets = PRESETS[state.kind] || [];

    var presetsHtml = presets.map(function (pr, idx) {
      return '<button type="button" class="preset-pill" data-vs-preset="' + idx + '">' + V.escapeHtml(pr.label) + '</button>';
    }).join('');

    var verdictHtml = analysis
      ? '<section class="vs-verdict-box">' +
          '<h3 style="margin-bottom:8px;">Kafa Kafaya Fark &amp; Karar Özeti</h3>' +
          '<ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:0.93rem;">' +
            analysis.insights.map(function (ins) { return '<li>' + ins + '</li>'; }).join('') +
          '</ul>' +
        '</section>'
      : '';

    var colsClass = items.length === 3 ? 'cols-3' : 'cols-2';

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Karşılaştırma Arenası (VS)</h1>' +
          '<p>Aklındaki 2 veya 3 tahtayı ya da lastiği seç; resmi üretici verilerini, Revspin/forum puanlarını ve antrenör eşleşmelerini yan yana kıyasla.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="catalog-tabs">' +
          '<button type="button" class="tab-btn' + (isBlade ? ' active' : '') + '" data-vs-kind="blades">Tahta Kıyasla</button>' +
          '<button type="button" class="tab-btn' + (!isBlade ? ' active' : '') + '" data-vs-kind="rubbers">Lastik Kıyasla</button>' +
        '</div>' +

        '<div class="vs-preset-row">' +
          '<span style="font-size:0.84rem;font-weight:700;color:var(--color-slate-muted);align-self:center;">Popüler Eşleşmeler:</span>' +
          presetsHtml +
        '</div>' +

        '<div class="vs-selector-bar">' +
          '<div class="form-group"><label class="form-label" for="vs-sel-0">1. Seçenek</label><select class="select-control" id="vs-sel-0">' + renderSelectOptions(pool, validSelected[0], false) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="vs-sel-1">2. Seçenek</label><select class="select-control" id="vs-sel-1">' + renderSelectOptions(pool, validSelected[1], false) + '</select></div>' +
          '<div class="form-group"><label class="form-label" for="vs-sel-2">3. Seçenek (Opsiyonel)</label><select class="select-control" id="vs-sel-2">' + renderSelectOptions(pool, validSelected[2] || '', true) + '</select></div>' +
        '</div>' +

        verdictHtml +

        '<div class="vs-columns ' + colsClass + '">' +
          items.map(function (it) { return renderItemColumn(it, isBlade, analysis); }).join('') +
        '</div>' +
      '</div>';

    bindEvents(container, presets);
  }

  function bindEvents(container, presets) {
    container.querySelectorAll('[data-vs-kind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nk = btn.getAttribute('data-vs-kind');
        if (state.kind !== nk) {
          state.kind = nk;
          state.selectedIds = PRESETS[nk][0].ids.slice();
          render(container);
        }
      });
    });

    container.querySelectorAll('[data-vs-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-vs-preset'));
        if (presets[idx]) {
          state.selectedIds = presets[idx].ids.slice();
          render(container);
        }
      });
    });

    [0, 1, 2].forEach(function (idx) {
      var el = container.querySelector('#vs-sel-' + idx);
      if (el) {
        el.addEventListener('change', function () {
          state.selectedIds[idx] = el.value;
          render(container);
        });
      }
    });

    container.querySelectorAll('[data-inspect-pair]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.RaketPusula.UICatalog) {
          window.RaketPusula.UICatalog.openDetailModal(btn.getAttribute('data-inspect-pair'), btn.getAttribute('data-pair-id'));
        }
      });
    });

    container.querySelectorAll('[data-upg-from]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.RaketPusula.UIUpgrade) {
          window.RaketPusula.UIUpgrade.setInitialEquipment(state.kind, btn.getAttribute('data-upg-from'));
        }
      });
    });
  }

  return {
    render: render,
    openWith: openWith
  };
})();
