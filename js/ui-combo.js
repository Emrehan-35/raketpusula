/* ==========================================================================
   RaketPusula — Özel Kombinasyon Kurucu & Uyum Analizi (#kombin)
   Başlangıçta boş gelir; gerçek üretici sünger kalınlıkları, tahta sap
   seçenekleri, Geri Al (Undo), Sıfırla, Kaydet ve Paylaşılabilir Link içerir.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UICombo = (function () {
  var PRESET_COMBOS = [
    { label: 'Başlangıç Klasiği (Sweden Extra + Vega Intro)', bladeId: 'yasaka-sweden-extra', fhId: 'xiom-vega-intro', bhId: 'xiom-vega-intro', fhT: '1.8 mm', bhT: '1.8 mm', handle: 'FL' },
    { label: 'Kulüp Favorisi (Stratus PW + Vega Pro / Europe)', bladeId: 'tibhar-stratus-pw', fhId: 'xiom-vega-pro', bhId: 'xiom-vega-europe', fhT: '2.0 mm', bhT: '2.0 mm', handle: 'FL' },
    { label: 'Orta-İleri Butterfly (Harimoto ALC + Glayzer 09C/Glayzer)', bladeId: 'butterfly-harimoto-innerforce-alc', fhId: 'butterfly-glayzer-09c', bhId: 'butterfly-glayzer', fhT: '2.1 mm', bhT: '2.1 mm', handle: 'FL' },
    { label: 'WTT Pro Standardı (Viscaria + Dignics 09C / 05)', bladeId: 'butterfly-viscaria', fhId: 'butterfly-dignics-09c', bhId: 'butterfly-dignics-05', fhT: '2.1 mm', bhT: '2.1 mm', handle: 'FL' },
    { label: 'Çin Ekolü (Long 5 + Hurricane 3 Neo / Dignics 05)', bladeId: 'dhs-hurricane-long-5', fhId: 'dhs-hurricane-3-neo', bhId: 'butterfly-dignics-05', fhT: '2.15 mm', bhT: '2.1 mm', handle: 'FL' },
    { label: 'Modern Defans (Matsushita + Vega Europe / Curl P1V)', bladeId: 'victas-koji-matsushita', fhId: 'xiom-vega-europe', bhId: 'victas-curl-p1v', fhT: '1.8 mm', bhT: '1.0 mm', handle: 'ST' }
  ];

  var HANDLE_LABELS = {
    FL: 'FL (Konkav Sap)',
    ST: 'ST (Düz Sap)',
    AN: 'AN (Anatomik Sap)',
    PEN: 'PEN (Kalem Tutuşu)'
  };

  var EMPTY_SETUP = {
    bladeId: '',
    fhId: '',
    bhId: '',
    fhThickness: '',
    bhThickness: '',
    handle: 'FL'
  };

  var state = Object.assign({}, EMPTY_SETUP, {
    bladeFilter: '',
    rubberFilter: '',
    undoStack: []
  });

  function snapshotSetup() {
    return {
      bladeId: state.bladeId,
      fhId: state.fhId,
      bhId: state.bhId,
      fhThickness: state.fhThickness,
      bhThickness: state.bhThickness,
      handle: state.handle
    };
  }

  function pushUndo() {
    state.undoStack.push(snapshotSetup());
    if (state.undoStack.length > 25) state.undoStack.shift();
  }

  function undoLastChange(container) {
    if (!state.undoStack.length) return;
    var prev = state.undoStack.pop();
    Object.assign(state, prev);
    render(container);
    if (window.RaketPusula.App) {
      window.RaketPusula.App.showToast('Önceki seçimine geri dönüldü.');
    }
  }

  function applyQueryParams(params) {
    if (!params) return;
    if (params.b) state.bladeId = params.b;
    if (params.fh) state.fhId = params.fh;
    if (params.bh) state.bhId = params.bh;
    if (params.ft) state.fhThickness = params.ft;
    if (params.bt) state.bhThickness = params.bt;
    if (params.h) state.handle = params.h;
  }

  function loadCombo(entry) {
    if (!entry) return;
    pushUndo();
    state.bladeId = entry.bladeId || '';
    state.fhId = entry.fhId || '';
    state.bhId = entry.bhId || '';
    state.fhThickness = entry.fhThickness || '';
    state.bhThickness = entry.bhThickness || '';
    state.handle = entry.handle || 'FL';
    if (window.location.hash.split('?')[0] === '#kombin') {
      var root = document.getElementById('app-root');
      if (root) render(root);
    } else {
      window.location.hash = '#kombin';
    }
  }

  function renderGroupedOptions(items, selectedId, filterText, placeholderText) {
    var V = window.RaketPusula.Visuals;
    var q = String(filterText || '').trim().toLowerCase();
    var list = q
      ? items.filter(function (it) { return (it.name + ' ' + it.brand).toLowerCase().indexOf(q) !== -1; })
      : items;
    if (!list.length) list = items;

    var byBrand = {};
    list.forEach(function (it) {
      if (!byBrand[it.brand]) byBrand[it.brand] = [];
      byBrand[it.brand].push(it);
    });

    var html = '<option value=""' + (!selectedId ? ' selected' : '') + '>' + V.escapeHtml(placeholderText) + '</option>';

    var hasSelected = !selectedId || list.some(function (x) { return x.id === selectedId; });
    if (!hasSelected && selectedId) {
      var selItem = items.find(function (x) { return x.id === selectedId; });
      if (selItem) {
        html += '<option value="' + V.escapeHtml(selItem.id) + '" selected>' + V.escapeHtml(selItem.name) + ' (~' + selItem.priceTry + ' ₺)</option>';
      }
    }

    Object.keys(byBrand).sort().forEach(function (brand) {
      html += '<optgroup label="' + V.escapeHtml(brand) + '">';
      byBrand[brand].forEach(function (it) {
        var priceTxt = it.priceTry > 0 ? ' (~' + it.priceTry + ' ₺)' : '';
        html += '<option value="' + V.escapeHtml(it.id) + '"' + (selectedId === it.id ? ' selected' : '') + '>' +
          V.escapeHtml(it.name) + priceTxt + '</option>';
      });
      html += '</optgroup>';
    });
    return html;
  }

  function renderThicknessOptions(rubber, selectedVal) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    if (!rubber) {
      return '<option value="" selected>— Önce Lastik Seç —</option>';
    }
    var list = Store.getAvailableThicknesses(rubber);
    return list.map(function (t) {
      return '<option value="' + V.escapeHtml(t) + '"' + (selectedVal === t ? ' selected' : '') + '>' + V.escapeHtml(t) + '</option>';
    }).join('');
  }

  function renderHandleOptions(blade, selectedHandle) {
    var V = window.RaketPusula.Visuals;
    var list = (blade && Array.isArray(blade.handles) && blade.handles.length)
      ? blade.handles
      : ['FL', 'ST', 'AN', 'PEN'];
    return list.map(function (h) {
      return '<option value="' + V.escapeHtml(h) + '"' + (selectedHandle === h ? ' selected' : '') + '>' +
        V.escapeHtml(HANDLE_LABELS[h] || h) + '</option>';
    }).join('');
  }

  function renderChecklistCard(blade, fh, bh) {
    var V = window.RaketPusula.Visuals;
    var steps = [
      { num: '1', label: 'Tahta', item: blade },
      { num: '2', label: 'Forehand Lastiği', item: fh },
      { num: '3', label: 'Backhand Lastiği', item: bh }
    ];
    var doneCount = steps.filter(function (s) { return !!s.item; }).length;

    return (
      '<section class="combo-empty-state">' +
        '<span class="badge badge-sky">' + doneCount + ' / 3 Parça Seçili</span>' +
        '<h2>Raketini Kurmak İçin Parçaları Seç</h2>' +
        '<p>Sol taraftan 1 tahta ve 2 lastik seçtiğinde gerçek katman kesit şeması, 0–100 uyum puanı, uygun seviye/oyun tarzları, artı/eksiler ve mağaza linkleri burada açılır. İstersen üstteki en popüler hazır şablonlardan biriyle de hemen başlayabilirsin.</p>' +
        '<div class="combo-checklist">' +
          steps.map(function (s) {
            return (
              '<div class="combo-check-row' + (s.item ? ' ready' : '') + '">' +
                '<span class="combo-check-icon">' + (s.item ? '✓' : s.num) + '</span>' +
                '<div style="text-align:left;">' +
                  '<div style="font-size:0.78rem;color:var(--color-slate-muted);font-weight:700;">' + V.escapeHtml(s.label) + '</div>' +
                  '<strong style="font-size:0.95rem;color:var(--color-navy);">' + (s.item ? V.escapeHtml(s.item.name) : 'Henüz seçilmedi') + '</strong>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</section>'
    );
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var Engine = window.RaketPusula.Engine;
    var Stores = window.RaketPusula.Stores;
    var Storage = window.RaketPusula.Storage;

    var blades = Store.getBlades();
    var rubbers = Store.getRubbers();

    // Geçersiz ID varsa sıfırla, ama asla otomatik doldurma!
    var selectedBlade = state.bladeId ? (blades.find(function (b) { return b.id === state.bladeId; }) || null) : null;
    if (!selectedBlade) state.bladeId = '';

    var selectedFh = state.fhId ? (rubbers.find(function (r) { return r.id === state.fhId; }) || null) : null;
    if (!selectedFh) {
      state.fhId = '';
      state.fhThickness = '';
    } else {
      var fhOpts = Store.getAvailableThicknesses(selectedFh);
      if (fhOpts.indexOf(state.fhThickness) === -1) {
        state.fhThickness = Store.getDefaultThickness(selectedFh, 'intermediate');
      }
    }

    var selectedBh = state.bhId ? (rubbers.find(function (r) { return r.id === state.bhId; }) || null) : null;
    if (!selectedBh) {
      state.bhId = '';
      state.bhThickness = '';
    } else {
      var bhOpts = Store.getAvailableThicknesses(selectedBh);
      if (bhOpts.indexOf(state.bhThickness) === -1) {
        state.bhThickness = Store.getDefaultThickness(selectedBh, 'intermediate');
      }
    }

    if (selectedBlade && Array.isArray(selectedBlade.handles) && selectedBlade.handles.length) {
      if (selectedBlade.handles.indexOf(state.handle) === -1) {
        state.handle = selectedBlade.handles[0];
      }
    }

    var isComplete = !!(selectedBlade && selectedFh && selectedBh);
    var a = isComplete ? Engine.analyzeCustomCombo(state) : null;

    if (isComplete && a && Storage) {
      Storage.recordRecent({
        source: 'Kombin Kur',
        bladeId: a.blade.id,
        fhId: a.fh.id,
        bhId: a.bh.id,
        fhThickness: a.fhThickness,
        bhThickness: a.bhThickness,
        handle: a.handle,
        totalPriceTry: a.totalPriceTry
      });
    }

    var presetsHtml = PRESET_COMBOS.map(function (pr, idx) {
      return '<button type="button" class="preset-pill" data-combo-preset="' + idx + '">' + V.escapeHtml(pr.label) + '</button>';
    }).join('');

    var bladeHint = selectedBlade
      ? '<div class="combo-part-hint">' + V.escapeHtml(selectedBlade.speedClass + ' • ' + selectedBlade.compositionLabel) + '</div>'
      : '';
    var fhHint = selectedFh
      ? '<div class="combo-part-hint">' + V.escapeHtml(selectedFh.typeLabel + (selectedFh.hardnessDeg ? ' • ' + selectedFh.hardnessDeg + '°' : '') + ' • ' + selectedFh.hardnessLabel) + '</div>'
      : '';
    var bhHint = selectedBh
      ? '<div class="combo-part-hint">' + V.escapeHtml(selectedBh.typeLabel + (selectedBh.hardnessDeg ? ' • ' + selectedBh.hardnessDeg + '°' : '') + ' • ' + selectedBh.hardnessLabel) + '</div>'
      : '';

    var rightPanelHtml = isComplete && a
      ? '<section class="combo-score-banner tone-' + a.verdictTone + '">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">' +
            '<div>' +
              '<span class="badge badge-' + a.verdictTone + '">' + V.escapeHtml(a.verdictLabel) + '</span>' +
              '<h2 style="margin-top:8px;font-size:1.38rem;">' + V.escapeHtml(a.blade.name) + ' + ' + V.escapeHtml(a.fh.name) + ' / ' + V.escapeHtml(a.bh.name) + '</h2>' +
            '</div>' +
            '<div style="text-align:right;">' +
              '<div class="mono" style="font-size:1.85rem;font-weight:800;color:var(--color-navy);">' + a.compatibilityScore + '<span style="font-size:1rem;color:var(--color-slate-muted);">/100</span></div>' +
              '<div style="font-size:0.76rem;color:var(--color-slate-muted);font-weight:700;">UYUM PUANI</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="result-main-grid" style="margin-top:0;">' +
            '<div class="blueprint-box">' +
              V.renderRacketBlueprint({ blade: a.blade, fh: a.fh, bh: a.bh, fhThickness: a.fhThickness, bhThickness: a.bhThickness }, a.handle) +
              '<div style="margin-top:12px;display:flex;justify-content:space-around;font-size:0.86rem;border-top:1px solid var(--color-border);padding-top:10px;">' +
                '<div><span style="color:var(--color-slate-muted);">Ağırlık</span><br><strong class="mono">~' + a.estimatedWeightG + ' g</strong></div>' +
                '<div><span style="color:var(--color-slate-muted);">Tahmini Set</span><br><strong class="mono">~' + V.formatTry(a.totalPriceTry) + '</strong></div>' +
              '</div>' +
            '</div>' +

            '<div style="display:grid;gap:16px;">' +
              '<div>' +
                '<strong style="display:block;margin-bottom:8px;">Kombinasyon Performans Profili</strong>' +
                V.renderMetricBars(a.metrics) +
              '</div>' +
              '<div style="background:var(--color-bg-canvas);border:1px solid var(--color-border);border-radius:10px;padding:12px 14px;">' +
                '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:var(--color-slate-muted);">Hangi Seviye ve Oyunlar İçin Uygun?</div>' +
                '<p style="margin-top:4px;font-weight:700;color:var(--color-navy);">' + V.escapeHtml(a.recommendedLevel) + '</p>' +
                '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' +
                  a.idealPlaystyles.map(function (st) { return '<span class="badge badge-amber">' + V.escapeHtml(st) + '</span>'; }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<h3>Uyum ve Koçluk Değerlendirmesi</h3>' +
          '<ul class="reasons-list">' +
            a.synergyNotes.map(function (n) { return '<li>' + n + '</li>'; }).join('') +
          '</ul>' +
        '</section>' +

        '<div class="result-sub-grid" style="margin-bottom:0;">' +
          '<div class="card" style="background:var(--color-emerald-soft);border-color:var(--color-emerald-border);">' +
            '<h3 style="color:var(--color-emerald);">Kombinin Artıları</h3>' +
            '<ul style="margin:10px 0 0;padding-left:18px;display:grid;gap:6px;font-size:0.9rem;color:#065F46;">' +
              a.pros.map(function (x) { return '<li>' + V.escapeHtml(x) + '</li>'; }).join('') +
            '</ul>' +
          '</div>' +
          '<div class="card" style="background:var(--color-crimson-soft);border-color:var(--color-crimson-border);">' +
            '<h3 style="color:var(--color-crimson);">Eksileri &amp; Dikkat Edilecekler</h3>' +
            '<ul style="margin:10px 0 0;padding-left:18px;display:grid;gap:6px;font-size:0.9rem;color:#7F1D1D;">' +
              a.cons.map(function (x) { return '<li>' + V.escapeHtml(x) + '</li>'; }).join('') +
            '</ul>' +
          '</div>' +
        '</div>' +

        '<section class="card">' +
          '<h3 style="margin-bottom:12px;">Seçilen Parçaların Satıldığı Mağazalar</h3>' +
          '<div style="display:grid;gap:12px;">' +
            '<div class="combo-part-card blade"><strong>Tahta — ' + V.escapeHtml(a.blade.name) + '</strong>' + (Stores ? Stores.renderProductLinksHtml(a.blade, 'compact') : '') + '</div>' +
            '<div class="combo-part-card fh"><strong>Forehand — ' + V.escapeHtml(a.fh.name) + '</strong>' + (Stores ? Stores.renderProductLinksHtml(a.fh, 'compact') : '') + '</div>' +
            '<div class="combo-part-card bh"><strong>Backhand — ' + V.escapeHtml(a.bh.name) + '</strong>' + (Stores ? Stores.renderProductLinksHtml(a.bh, 'compact') : '') + '</div>' +
          '</div>' +
        '</section>'
      : renderChecklistCard(selectedBlade, selectedFh, selectedBh);

    var canClear = !!(state.bladeId || state.fhId || state.bhId);

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Kendi Kombinasyonunu Kur &amp; Test Et</h1>' +
          '<p>1 tahta ve 2 lastiği kendin seç; her lastiğin gerçek üretilen sünger kalınlıklarıyla uyum puanını, katman kesitini, artı/eksilerini ve hangi oyunlara uygun olduğunu gör.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="vs-preset-row">' +
          '<span style="font-size:0.84rem;font-weight:700;color:var(--color-slate-muted);align-self:center;">En Çok Önerilen Kombinler:</span>' +
          presetsHtml +
        '</div>' +

        '<div class="upgrade-layout">' +
          '<aside class="upgrade-form-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<h3>Parçalarını Seç</h3>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="btn btn-secondary btn-sm" id="cmb-undo"' + (state.undoStack.length ? '' : ' disabled') + '>↶ Geri Al' + (state.undoStack.length ? ' (' + state.undoStack.length + ')' : '') + '</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="cmb-reset"' + (canClear ? '' : ' disabled') + '>↺ Sıfırla</button>' +
              '</div>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-blade-filter">Tahta Ara (İsteğe Bağlı)</label>' +
              '<input type="search" class="input-control" id="cmb-blade-filter" placeholder="Tahta adı veya marka..." value="' + V.escapeHtml(state.bladeFilter) + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-blade">1. Tahta (' + blades.length + ' model)</label>' +
              '<select class="select-control" id="cmb-blade">' + renderGroupedOptions(blades, state.bladeId, state.bladeFilter, '— Tahta Seç —') + '</select>' +
              bladeHint +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-rubber-filter">Lastik Ara (İsteğe Bağlı)</label>' +
              '<input type="search" class="input-control" id="cmb-rubber-filter" placeholder="Lastik adı veya marka..." value="' + V.escapeHtml(state.rubberFilter) + '">' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-fh">2. Forehand Lastiği (' + rubbers.length + ' model)</label>' +
              '<select class="select-control" id="cmb-fh">' + renderGroupedOptions(rubbers, state.fhId, state.rubberFilter, '— Forehand Lastiği Seç —') + '</select>' +
              fhHint +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-fh-t">Forehand Sünger Kalınlığı</label>' +
              '<select class="select-control" id="cmb-fh-t"' + (selectedFh ? '' : ' disabled') + '>' + renderThicknessOptions(selectedFh, state.fhThickness) + '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-bh">3. Backhand Lastiği</label>' +
              '<select class="select-control" id="cmb-bh">' + renderGroupedOptions(rubbers, state.bhId, state.rubberFilter, '— Backhand Lastiği Seç —') + '</select>' +
              bhHint +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-bh-t">Backhand Sünger Kalınlığı</label>' +
              '<select class="select-control" id="cmb-bh-t"' + (selectedBh ? '' : ' disabled') + '>' + renderThicknessOptions(selectedBh, state.bhThickness) + '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-handle">Sap Tipi</label>' +
              '<select class="select-control" id="cmb-handle">' + renderHandleOptions(selectedBlade, state.handle) + '</select>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<button type="button" class="btn btn-primary btn-sm" id="cmb-save"' + (isComplete ? '' : ' disabled') + '>💾 Raketi Kaydet</button>' +
              '<button type="button" class="btn btn-navy btn-sm" id="cmb-share-link"' + (isComplete ? '' : ' disabled') + '>🔗 Linki Kopyala</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cmb-copy"' + (isComplete ? '' : ' disabled') + '>📋 Özeti Kopyala</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cmb-print"' + (isComplete ? '' : ' disabled') + '>🖨️ Yazdır</button>' +
            '</div>' +
          '</aside>' +

          '<div class="upgrade-cards-stack">' +
            rightPanelHtml +
          '</div>' +
        '</div>' +
      '</div>';

    bindEvents(container, a);
  }

  function bindEvents(container, analysis) {
    var Engine = window.RaketPusula.Engine;
    var Storage = window.RaketPusula.Storage;

    container.querySelectorAll('[data-combo-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESET_COMBOS[Number(btn.getAttribute('data-combo-preset'))];
        if (!pr) return;
        pushUndo();
        state.bladeId = pr.bladeId;
        state.fhId = pr.fhId;
        state.bhId = pr.bhId;
        state.fhThickness = pr.fhT;
        state.bhThickness = pr.bhT;
        state.handle = pr.handle;
        render(container);
      });
    });

    var undoBtn = container.querySelector('#cmb-undo');
    if (undoBtn) undoBtn.addEventListener('click', function () { undoLastChange(container); });

    var resetBtn = container.querySelector('#cmb-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        pushUndo();
        Object.assign(state, EMPTY_SETUP);
        state.bladeFilter = '';
        state.rubberFilter = '';
        render(container);
      });
    }

    var bFilter = container.querySelector('#cmb-blade-filter');
    if (bFilter) {
      bFilter.addEventListener('input', function () {
        state.bladeFilter = bFilter.value;
        render(container);
        var nextEl = container.querySelector('#cmb-blade-filter');
        if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length); }
      });
    }

    var rFilter = container.querySelector('#cmb-rubber-filter');
    if (rFilter) {
      rFilter.addEventListener('input', function () {
        state.rubberFilter = rFilter.value;
        render(container);
        var nextEl = container.querySelector('#cmb-rubber-filter');
        if (nextEl) { nextEl.focus(); nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length); }
      });
    }

    var bSel = container.querySelector('#cmb-blade');
    if (bSel) bSel.addEventListener('change', function () { pushUndo(); state.bladeId = bSel.value; render(container); });

    var fSel = container.querySelector('#cmb-fh');
    if (fSel) fSel.addEventListener('change', function () { pushUndo(); state.fhId = fSel.value; render(container); });

    var bhSel = container.querySelector('#cmb-bh');
    if (bhSel) bhSel.addEventListener('change', function () { pushUndo(); state.bhId = bhSel.value; render(container); });

    var ftSel = container.querySelector('#cmb-fh-t');
    if (ftSel) ftSel.addEventListener('change', function () { pushUndo(); state.fhThickness = ftSel.value; render(container); });

    var btSel = container.querySelector('#cmb-bh-t');
    if (btSel) btSel.addEventListener('change', function () { pushUndo(); state.bhThickness = btSel.value; render(container); });

    var hSel = container.querySelector('#cmb-handle');
    if (hSel) hSel.addEventListener('change', function () { pushUndo(); state.handle = hSel.value; render(container); });

    var saveBtn = container.querySelector('#cmb-save');
    if (saveBtn && Storage && analysis) {
      saveBtn.addEventListener('click', function () {
        Storage.saveRacket({
          source: 'Kombin Kur',
          bladeId: analysis.blade.id,
          fhId: analysis.fh.id,
          bhId: analysis.bh.id,
          fhThickness: analysis.fhThickness,
          bhThickness: analysis.bhThickness,
          handle: analysis.handle,
          totalPriceTry: analysis.totalPriceTry
        });
      });
    }

    var shareLinkBtn = container.querySelector('#cmb-share-link');
    if (shareLinkBtn && Storage && analysis) {
      shareLinkBtn.addEventListener('click', function () {
        window.RaketPusula.App.copyText(Storage.buildShareUrl({
          bladeId: analysis.blade.id,
          fhId: analysis.fh.id,
          bhId: analysis.bh.id,
          fhThickness: analysis.fhThickness,
          bhThickness: analysis.bhThickness,
          handle: analysis.handle
        }));
      });
    }

    var copyBtn = container.querySelector('#cmb-copy');
    if (copyBtn && analysis) copyBtn.addEventListener('click', function () {
      window.RaketPusula.App.copyText(Engine.formatComboShareText(analysis));
    });

    var printBtn = container.querySelector('#cmb-print');
    if (printBtn && analysis) printBtn.addEventListener('click', function () { window.print(); });
  }

  return {
    render: render,
    loadCombo: loadCombo,
    applyQueryParams: applyQueryParams
  };
})();
