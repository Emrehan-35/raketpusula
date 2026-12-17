/* ==========================================================================
   RaketPusula — Özel Kombinasyon Kurucu & Uyum Analizi (#kombin)
   Kullanıcı 1 tahta + 2 lastik + sünger kalınlıkları + sap seçer;
   uyum puanı, oyun tarzı uygunluğu, artılar/eksiler ve mağaza linklerini görür.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UICombo = (function () {
  var PRESET_COMBOS = [
    { label: 'Başlangıç Altın Set', bladeId: 'yinhe-n11s', fhId: 'yinhe-mercury-2', bhId: 'lkt-rapid-soft', fhT: '1.8 mm', bhT: '1.8 mm', handle: 'FL' },
    { label: 'Kulüp Spin Klasiği', bladeId: 'yasaka-sweden-extra', fhId: 'xiom-vega-europe', bhId: 'yasaka-rakza-7-soft', fhT: '2.0 mm', bhT: '2.0 mm', handle: 'FL' },
    { label: 'Modern Pro ALC', bladeId: 'butterfly-viscaria', fhId: 'butterfly-dignics-09c', bhId: 'butterfly-tenergy-05-fx', fhT: '2.1 mm', bhT: '2.1 mm', handle: 'FL' },
    { label: 'Çin FH + Avrupa BH', bladeId: 'yasaka-ma-lin-extra-offensive', fhId: 'dhs-hurricane-3-neo', bhId: 'xiom-vega-europe', fhT: '2.15 mm', bhT: '2.0 mm', handle: 'FL' },
    { label: 'Modern Savunma', bladeId: 'victas-koji-matsushita', fhId: 'xiom-vega-europe', bhId: 'victas-curl-p1v', fhT: '1.8 mm', bhT: '1.0 mm', handle: 'ST' }
  ];

  var THICKNESS_OPTIONS = ['OX (Süngersiz)', '0.5 mm', '1.0 mm', '1.5 mm', '1.8 mm', '2.0 mm', '2.1 mm', '2.15 mm', 'Max'];

  var state = {
    bladeId: 'yasaka-sweden-extra',
    fhId: 'xiom-vega-europe',
    bhId: 'yasaka-rakza-7-soft',
    fhThickness: '2.0 mm',
    bhThickness: '2.0 mm',
    handle: 'FL',
    bladeFilter: '',
    rubberFilter: ''
  };

  function renderGroupedOptions(items, selectedId, filterText) {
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

    // Seçili öğe filtrelenmişse kaybolmaması için kontrol
    var hasSelected = list.some(function (x) { return x.id === selectedId; });
    var html = '';
    if (!hasSelected) {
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

  function renderThicknessOptions(selectedVal) {
    var V = window.RaketPusula.Visuals;
    return THICKNESS_OPTIONS.map(function (t) {
      return '<option value="' + V.escapeHtml(t) + '"' + (selectedVal === t ? ' selected' : '') + '>' + V.escapeHtml(t) + '</option>';
    }).join('');
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var Engine = window.RaketPusula.Engine;
    var Stores = window.RaketPusula.Stores;

    var blades = Store.getBlades();
    var rubbers = Store.getRubbers();

    // Geçerli seçim güvencesi
    if (!blades.some(function (b) { return b.id === state.bladeId; }) && blades[0]) state.bladeId = blades[0].id;
    if (!rubbers.some(function (r) { return r.id === state.fhId; }) && rubbers[0]) state.fhId = rubbers[0].id;
    if (!rubbers.some(function (r) { return r.id === state.bhId; }) && rubbers[1]) state.bhId = rubbers[1].id;

    var a = Engine.analyzeCustomCombo(state);

    var presetsHtml = PRESET_COMBOS.map(function (pr, idx) {
      return '<button type="button" class="preset-pill" data-combo-preset="' + idx + '">' + V.escapeHtml(pr.label) + '</button>';
    }).join('');

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Kendi Kombinasyonunu Kur &amp; Test Et</h1>' +
          '<p>Aklındaki 1 tahta ve 2 lastiği seç; uyum puanını, hangi oyun tarzlarına uygun olduğunu, artı/eksilerini ve satıldığı mağazaları anında gör.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="vs-preset-row">' +
          '<span style="font-size:0.84rem;font-weight:700;color:var(--color-slate-muted);align-self:center;">Hazır Şablonlar:</span>' +
          presetsHtml +
        '</div>' +

        '<div class="upgrade-layout">' +
          '<aside class="upgrade-form-card">' +
            '<h3>Parçalarını Seç</h3>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-blade-filter">Tahta Ara (İsteğe Bağlı)</label>' +
              '<input type="search" class="input-control" id="cmb-blade-filter" placeholder="Tahta adı veya marka..." value="' + V.escapeHtml(state.bladeFilter) + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-blade">1. Tahta (' + blades.length + ' model)</label>' +
              '<select class="select-control" id="cmb-blade">' + renderGroupedOptions(blades, state.bladeId, state.bladeFilter) + '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-rubber-filter">Lastik Ara (İsteğe Bağlı)</label>' +
              '<input type="search" class="input-control" id="cmb-rubber-filter" placeholder="Lastik adı veya marka..." value="' + V.escapeHtml(state.rubberFilter) + '">' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-fh">2. Forehand Lastiği (' + rubbers.length + ' model)</label>' +
              '<select class="select-control" id="cmb-fh">' + renderGroupedOptions(rubbers, state.fhId, state.rubberFilter) + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-fh-t">Forehand Sünger Kalınlığı</label>' +
              '<select class="select-control" id="cmb-fh-t">' + renderThicknessOptions(state.fhThickness) + '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-bh">3. Backhand Lastiği</label>' +
              '<select class="select-control" id="cmb-bh">' + renderGroupedOptions(rubbers, state.bhId, state.rubberFilter) + '</select>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="cmb-bh-t">Backhand Sünger Kalınlığı</label>' +
              '<select class="select-control" id="cmb-bh-t">' + renderThicknessOptions(state.bhThickness) + '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="cmb-handle">Sap Tipi</label>' +
              '<select class="select-control" id="cmb-handle">' +
                '<option value="FL"' + (state.handle === 'FL' ? ' selected' : '') + '>FL (Konkav Sap)</option>' +
                '<option value="ST"' + (state.handle === 'ST' ? ' selected' : '') + '>ST (Düz Sap)</option>' +
                '<option value="AN"' + (state.handle === 'AN' ? ' selected' : '') + '>AN (Anatomik Sap)</option>' +
                '<option value="PEN"' + (state.handle === 'PEN' ? ' selected' : '') + '>PEN (Kalem Tutuşu)</option>' +
              '</select>' +
            '</div>' +

            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-primary btn-sm" id="cmb-copy" style="flex:1;">📋 Kombini Kopyala</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="cmb-print">🖨️ Yazdır</button>' +
            '</div>' +
          '</aside>' +

          '<div class="upgrade-cards-stack">' +
            '<section class="combo-score-banner tone-' + a.verdictTone + '">' +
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
            '</section>' +
          '</div>' +
        '</div>' +
      '</div>';

    bindEvents(container, a);
  }

  function bindEvents(container, analysis) {
    var Engine = window.RaketPusula.Engine;

    container.querySelectorAll('[data-combo-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pr = PRESET_COMBOS[Number(btn.getAttribute('data-combo-preset'))];
        if (!pr) return;
        state.bladeId = pr.bladeId;
        state.fhId = pr.fhId;
        state.bhId = pr.bhId;
        state.fhThickness = pr.fhT;
        state.bhThickness = pr.bhT;
        state.handle = pr.handle;
        render(container);
      });
    });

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
    if (bSel) bSel.addEventListener('change', function () { state.bladeId = bSel.value; render(container); });

    var fSel = container.querySelector('#cmb-fh');
    if (fSel) fSel.addEventListener('change', function () { state.fhId = fSel.value; render(container); });

    var bhSel = container.querySelector('#cmb-bh');
    if (bhSel) bhSel.addEventListener('change', function () { state.bhId = bhSel.value; render(container); });

    var ftSel = container.querySelector('#cmb-fh-t');
    if (ftSel) ftSel.addEventListener('change', function () { state.fhThickness = ftSel.value; render(container); });

    var btSel = container.querySelector('#cmb-bh-t');
    if (btSel) btSel.addEventListener('change', function () { state.bhThickness = btSel.value; render(container); });

    var hSel = container.querySelector('#cmb-handle');
    if (hSel) hSel.addEventListener('change', function () { state.handle = hSel.value; render(container); });

    var copyBtn = container.querySelector('#cmb-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      window.RaketPusula.App.copyText(Engine.formatComboShareText(analysis));
    });

    var printBtn = container.querySelector('#cmb-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  return { render: render };
})();
