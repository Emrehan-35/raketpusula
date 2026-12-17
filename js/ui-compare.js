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

  var MAX_SLOTS = 4;

  var state = {
    kind: 'blades', // 'blades' | 'rubbers'
    selectedIds: ['', '', '', '']
  };

  function padIds(ids) {
    var out = [];
    for (var i = 0; i < MAX_SLOTS; i++) {
      out.push((ids && ids[i]) ? String(ids[i]) : '');
    }
    return out;
  }

  function openWith(kind, ids) {
    state.kind = (kind === 'blade' || kind === 'blades') ? 'blades' : 'rubbers';
    var cleanIds = (ids || []).filter(Boolean).slice(0, MAX_SLOTS);
    state.selectedIds = padIds(cleanIds);
    if (window.location.hash === '#karsilastir') {
      var root = document.getElementById('app-root');
      if (root) render(root);
    } else {
      window.location.hash = '#karsilastir';
    }
  }

  function normalizeSelection(ids, pool) {
    var out = padIds(ids);
    var seen = {};
    for (var i = 0; i < MAX_SLOTS; i++) {
      var id = out[i];
      if (!id) continue;
      if (seen[id] || !pool.some(function (x) { return x.id === id; })) {
        out[i] = '';
      } else {
        seen[id] = true;
      }
    }
    return out;
  }

  function renderSelectOptions(pool, currentId, placeholderText, disabledIds) {
    var V = window.RaketPusula.Visuals;
    var html = '<option value=""' + (!currentId ? ' selected' : '') + '>' + V.escapeHtml(placeholderText) + '</option>';
    var byBrand = {};
    pool.forEach(function (it) {
      if (!byBrand[it.brand]) byBrand[it.brand] = [];
      byBrand[it.brand].push(it);
    });
    Object.keys(byBrand).sort().forEach(function (brand) {
      html += '<optgroup label="' + V.escapeHtml(brand) + '">';
      byBrand[brand].forEach(function (it) {
        var isDisabled = disabledIds && disabledIds.indexOf(it.id) !== -1 && it.id !== currentId;
        html += '<option value="' + V.escapeHtml(it.id) + '"' +
          (currentId === it.id ? ' selected' : '') +
          (isDisabled ? ' disabled' : '') + '>' +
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
    if (analysis && analysis.fastest && analysis.fastest.id === item.id) badges.push('<span class="badge badge-amber">En Hızlı</span>');
    if (analysis && analysis.mostControl && analysis.mostControl.id === item.id) badges.push('<span class="badge badge-emerald">En Kontrollü</span>');
    if (analysis && analysis.bestValue && analysis.bestValue.id === item.id) badges.push('<span class="badge badge-sky">En Ekonomik</span>');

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
        '<div><strong>Katman:</strong> ' + V.escapeHtml((item.plies || 5) + ' Katman • ' + item.compositionLabel) + '</div>' +
        '<div><strong>Ağaç / Fiber:</strong> ' + V.escapeHtml(off.plyWood || item.compositionLabel) + '</div>' +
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
          '<div class="layer-block-title">' +
            ((comm.reviewVolume || 0) > 0
              ? '2. Revspin &amp; Forum Konsensüsü (' + comm.reviewVolume + '+ Yorum)'
              : '2. Teknik Profil &amp; Tahmini Puanlar') +
          '</div>' +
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
    var noun = isBlade ? 'Tahta' : 'Lastik';
    var nounLower = isBlade ? 'tahta' : 'lastik';

    // Geçerli ID kontrolü (asla otomatik model doldurmaz)
    var validSelected = normalizeSelection(state.selectedIds, pool);
    state.selectedIds = validSelected;

    var visibleCount = 2;
    if (validSelected[0] && validSelected[1]) visibleCount = 3;
    if (validSelected[0] && validSelected[1] && validSelected[2]) visibleCount = 4;

    var items = validSelected.filter(Boolean).map(function (id) {
      return pool.find(function (x) { return x.id === id; });
    }).filter(Boolean);

    var analysis = items.length >= 2 ? Engine.analyzeHeadToHead(items, state.kind) : null;
    var presets = PRESETS[state.kind] || [];

    var presetsHtml = presets.map(function (pr, idx) {
      return '<button type="button" class="preset-pill" data-vs-preset="' + idx + '">' + V.escapeHtml(pr.label) + '</button>';
    }).join('');

    var slotMeta = [
      { label: '1. Seçenek', placeholder: '1. ' + noun + ' ara veya seç...' },
      { label: '2. Seçenek', placeholder: '2. ' + noun + ' ara veya seç...' },
      { label: '3. Seçenek (Opsiyonel)', placeholder: '3. ' + noun + ' ara veya ekle...' },
      { label: '4. Seçenek (Opsiyonel)', placeholder: '4. ' + noun + ' ara veya ekle...' }
    ];

    var selectorsHtml = '';
    for (var sIdx = 0; sIdx < visibleCount; sIdx++) {
      selectorsHtml +=
        '<div class="form-group">' +
          '<label class="form-label" for="vs-sel-' + sIdx + '">' + slotMeta[sIdx].label + '</label>' +
          '<div id="vs-sel-host-' + sIdx + '"></div>' +
        '</div>';
    }

    var selectorHeaderHtml = items.length > 0
      ? '<div class="vs-selector-header">' +
          '<span><strong>' + items.length + ' / ' + MAX_SLOTS + '</strong> model seçili' +
            (items.length === 2 ? ' • İstersen 3. modeli ekleyebilirsin' : (items.length === 3 ? ' • İstersen 4. modeli de ekleyebilirsin' : '')) +
          '</span>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="vs-clear-all">Seçimleri Temizle</button>' +
        '</div>'
      : '';

    var verdictHtml = analysis
      ? '<section class="vs-verdict-box">' +
          '<h3 style="margin-bottom:8px;">Kafa Kafaya Fark &amp; Karar Özeti</h3>' +
          '<ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:0.93rem;">' +
            analysis.insights.map(function (ins) { return '<li>' + ins + '</li>'; }).join('') +
          '</ul>' +
        '</section>'
      : '';

    var comparisonBodyHtml = '';
    if (items.length === 0) {
      comparisonBodyHtml =
        '<div class="vs-empty-state">' +
          '<span class="badge badge-sky">Karşılaştırma Hazır</span>' +
          '<h3>Başlamak İçin Yukarıdan 2 ' + noun + ' Seç</h3>' +
          '<p>İlk 2 ' + nounLower + ' modelini seçtiğinde kafa kafaya analiz başlar ve 3. seçenek kutusu otomatik açılır; 3. modeli seçtiğinde ise 4. seçenek eklenir. Dilersen üstteki popüler eşleşmelerden tek tıkla da yükleyebilirsin.</p>' +
        '</div>';
    } else if (items.length === 1) {
      comparisonBodyHtml =
        '<div class="vs-columns cols-2">' +
          renderItemColumn(items[0], isBlade, null) +
          '<div class="vs-placeholder-card">' +
            '<span class="badge badge-amber">1 / 2 Hazır</span>' +
            '<h3>2. Seçenek Bekleniyor</h3>' +
            '<p>Yukarıdaki diğer kutudan bir ' + nounLower + ' daha seçtiğinde resmi veriler, Revspin/forum puanları ve kafa kafaya fark analizi burada açılır; ayrıca 3. seçenek kutusu da belirir.</p>' +
          '</div>' +
        '</div>';
    } else {
      var colsClass = 'cols-' + Math.min(MAX_SLOTS, Math.max(2, items.length));
      comparisonBodyHtml =
        '<div class="vs-columns ' + colsClass + '">' +
          items.map(function (it) { return renderItemColumn(it, isBlade, analysis); }).join('') +
        '</div>';
    }

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Karşılaştırma Arenası (VS)</h1>' +
          '<p>Aklındaki 2, 3 veya 4 tahtayı ya da lastiği seç; resmi üretici verilerini, Revspin/forum puanlarını ve antrenör eşleşmelerini yan yana kıyasla.</p>' +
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

        selectorHeaderHtml +

        '<div class="vs-selector-bar slots-' + visibleCount + '">' +
          selectorsHtml +
        '</div>' +

        verdictHtml +
        comparisonBodyHtml +
      '</div>';

    bindEvents(container, presets, visibleCount, pool, validSelected, slotMeta);
  }

  function bindEvents(container, presets, visibleCount, pool, validSelected, slotMeta) {
    var Picker = window.RaketPusula.EquipPicker;

    container.querySelectorAll('[data-vs-kind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nk = btn.getAttribute('data-vs-kind');
        if (state.kind !== nk) {
          state.kind = nk;
          state.selectedIds = ['', '', '', ''];
          render(container);
        }
      });
    });

    container.querySelectorAll('[data-vs-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-vs-preset'));
        if (presets[idx]) {
          state.selectedIds = padIds(presets[idx].ids.slice(0, MAX_SLOTS));
          render(container);
        }
      });
    });

    var clearBtn = container.querySelector('#vs-clear-all');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.selectedIds = ['', '', '', ''];
        render(container);
      });
    }

    if (Picker) {
      for (var i = 0; i < visibleCount; i++) {
        (function (idx) {
          var host = container.querySelector('#vs-sel-host-' + idx);
          if (!host) return;
          var otherIds = validSelected.filter(function (id, j) { return id && j !== idx; });
          Picker.mount(host, {
            id: 'vs-sel-' + idx,
            items: pool,
            kind: state.kind,
            selectedId: validSelected[idx] || '',
            disabledIds: otherIds,
            placeholder: slotMeta[idx].placeholder,
            onSelect: function (val) {
              state.selectedIds[idx] = val;
              if (!val) {
                if (idx === 2 && state.selectedIds[3]) {
                  state.selectedIds[2] = state.selectedIds[3];
                  state.selectedIds[3] = '';
                } else if ((idx === 0 || idx === 1) && (state.selectedIds[2] || state.selectedIds[3])) {
                  if (state.selectedIds[2]) {
                    state.selectedIds[idx] = state.selectedIds[2];
                    state.selectedIds[2] = state.selectedIds[3];
                    state.selectedIds[3] = '';
                  } else {
                    state.selectedIds[idx] = state.selectedIds[3];
                    state.selectedIds[3] = '';
                  }
                }
              }
              render(container);
            }
          });
        })(i);
      }
    }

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
