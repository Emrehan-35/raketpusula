/* ==========================================================================
   RaketPusula — Misyon 2: Raketimi Yükseltiyorum (Upgrade / Transition Engine)
   Başlangıçta boş gelir; mevcut 3 parça seçildiğinde yükseltme önerileri açılır.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIUpgrade = (function () {
  var GOALS = [
    { id: 'more_spin', label: 'Daha Fazla Spin' },
    { id: 'more_speed', label: 'Daha Yüksek Hız' },
    { id: 'more_control', label: 'Daha Fazla Kontrol' },
    { id: 'short_game', label: 'Kısa Oyun & Servis' },
    { id: 'lighter', label: 'Daha Hafif Raket' },
    { id: 'pips_anti_bh', label: 'BH Pütür / Anti’ye Geç' }
  ];

  var state = {
    currentBladeId: '',
    currentFhId: '',
    currentBhId: '',
    goals: ['more_spin'],
    scope: 'rubbers_only',
    brandPref: 'any',
    level: 'intermediate',
    budget: 5500
  };

  function setInitialEquipment(kind, id) {
    if (kind === 'blade' || kind === 'blades') state.currentBladeId = id;
    else state.currentFhId = id;

    if (window.location.hash === '#yukselt') {
      var root = document.getElementById('app-root');
      if (root) render(root);
    } else {
      window.location.hash = '#yukselt';
    }
  }

  function resolveSelected(id, list, virtualMap) {
    if (!id) return null;
    if (virtualMap && virtualMap[id]) return virtualMap[id];
    return (list || []).find(function (x) { return x.id === id; }) || null;
  }

  function renderGroupedOptions(items, virtualItems, selectedId, placeholderText) {
    var V = window.RaketPusula.Visuals;
    var html = '<option value=""' + (!selectedId ? ' selected' : '') + '>' + V.escapeHtml(placeholderText) + '</option>';

    html += '<optgroup label="Genel / Hazır Raket">';
    Object.keys(virtualItems).forEach(function (vk) {
      var v = virtualItems[vk];
      html += '<option value="' + V.escapeHtml(v.id) + '"' + (selectedId === v.id ? ' selected' : '') + '>' + V.escapeHtml(v.name) + '</option>';
    });
    html += '</optgroup>';

    var byBrand = {};
    items.forEach(function (it) {
      if (!byBrand[it.brand]) byBrand[it.brand] = [];
      byBrand[it.brand].push(it);
    });

    Object.keys(byBrand).sort().forEach(function (brand) {
      html += '<optgroup label="' + V.escapeHtml(brand) + '">';
      byBrand[brand].forEach(function (it) {
        html += '<option value="' + V.escapeHtml(it.id) + '"' + (selectedId === it.id ? ' selected' : '') + '>' + V.escapeHtml(it.name) + '</option>';
      });
      html += '</optgroup>';
    });
    return html;
  }

  function formatDelta(label, val) {
    var cls = val > 0 ? 'up' : (val < 0 ? 'down' : 'neutral');
    var prefix = val > 0 ? '+' : '';
    return '<span class="delta-pill ' + cls + '">' + label + ' ' + prefix + val + '</span>';
  }

  function renderEmptyChecklist(curBlade, curFh, curBh) {
    var V = window.RaketPusula.Visuals;
    var steps = [
      { num: '1', label: 'Mevcut Tahta', item: curBlade },
      { num: '2', label: 'Mevcut Forehand Lastiği', item: curFh },
      { num: '3', label: 'Mevcut Backhand Lastiği', item: curBh }
    ];
    var doneCount = steps.filter(function (s) { return !!s.item; }).length;

    return (
      '<section class="combo-empty-state">' +
        '<span class="badge badge-sky">' + doneCount + ' / 3 Mevcut Parça Seçili</span>' +
        '<h2>Yükseltme Analizi İçin Mevcut Raketini Seç</h2>' +
        '<p>Sol taraftan şu an elinde bulunan tahtayı ve iki yüzün lastiklerini seç; gelişim hedeflerini belirle. Eğer hazır raketin veya modelini bilmediğin bir kurulumun varsa açılır listedeki <strong>“Genel / Hazır Raket”</strong> grubunu seçebilirsin.</p>' +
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
    var Engine = window.RaketPusula.Engine;
    var Store = window.RaketPusula.CatalogStore;

    var blades = Store.getBlades();
    var rubbers = Store.getRubbers();

    var curBlade = resolveSelected(state.currentBladeId, blades, Engine.VIRTUAL_BLADES);
    if (!curBlade) state.currentBladeId = '';

    var curFh = resolveSelected(state.currentFhId, rubbers, Engine.VIRTUAL_RUBBERS);
    if (!curFh) state.currentFhId = '';

    var curBh = resolveSelected(state.currentBhId, rubbers, Engine.VIRTUAL_RUBBERS);
    if (!curBh) state.currentBhId = '';

    var isReady = !!(curBlade && curFh && curBh);
    var hasAnySelected = !!(state.currentBladeId || state.currentFhId || state.currentBhId);
    var result = isReady ? Engine.recommendUpgrade(state) : null;

    var brandSeen = {};
    var curatedBrands = [];
    blades.concat(rubbers).forEach(function (x) {
      if (!x.isNewlySynced && x.brand && !brandSeen[x.brand]) {
        brandSeen[x.brand] = true;
        curatedBrands.push(x.brand);
      }
    });
    curatedBrands.sort();
    var brandOptionsHtml = curatedBrands.map(function (br) {
      return '<option value="' + V.escapeHtml(br) + '"' + (state.brandPref === br ? ' selected' : '') + '>' + V.escapeHtml(br) + '</option>';
    }).join('');

    var goalsHtml = GOALS.map(function (g) {
      var active = state.goals.indexOf(g.id) !== -1 ? ' active' : '';
      return '<button type="button" class="goal-chip' + active + '" data-goal-id="' + g.id + '">' + V.escapeHtml(g.label) + '</button>';
    }).join('');

    var rightPanelHtml = '';
    if (isReady && result) {
      var cur = result.currentSummary;
      var recsHtml = result.recommendations.map(function (rec, idx) {
        var isFirst = idx === 0;
        var bladeChanged = rec.blade.id !== cur.blade.id;
        var fhChanged = rec.fh.id !== cur.fh.id;
        var bhChanged = rec.bh.id !== cur.bh.id;

        return (
          '<article class="upgrade-result-card' + (isFirst ? ' primary-upgrade' : '') + '">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;">' +
              '<div>' +
                '<span class="badge ' + (isFirst ? 'badge-amber' : 'badge-slate') + '">' + V.escapeHtml(rec.tagLabel) + '</span>' +
                '<h3 style="margin-top:8px;font-size:1.22rem;">' + V.escapeHtml(rec.blade.name) + ' + ' + V.escapeHtml(rec.fh.name) + ' / ' + V.escapeHtml(rec.bh.name) + '</h3>' +
              '</div>' +
              '<div style="text-align:right;">' +
                '<div style="font-size:0.75rem;color:var(--color-slate-muted);font-weight:700;text-transform:uppercase;">Yükseltme Maliyeti</div>' +
                '<div class="mono" style="font-size:1.4rem;font-weight:800;color:var(--color-navy);">~' + V.formatTry(rec.upgradeCostTry) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="delta-row">' +
              formatDelta('Hız', rec.delta.speedDiff) +
              formatDelta('Spin', rec.delta.spinDiff) +
              formatDelta('Kontrol', rec.delta.controlDiff) +
            '</div>' +

            '<div style="display:grid;gap:8px;margin-bottom:14px;font-size:0.9rem;">' +
              '<div class="combo-part-card blade" style="padding:10px 14px;">' +
                '<strong>Tahta:</strong> ' + V.escapeHtml(rec.blade.name) + ' (' + V.escapeHtml(rec.blade.speedClass) + ') ' +
                (bladeChanged
                  ? '<span class="badge badge-emerald">Yeni (~' + V.formatTry(rec.blade.priceTry) + ')</span>' +
                    (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(rec.blade, 'compact') : '')
                  : '<span class="badge badge-slate">Mevcut Tahtan Korunuyor</span>') +
              '</div>' +
              '<div class="combo-part-card fh" style="padding:10px 14px;">' +
                '<strong>Forehand:</strong> ' + V.escapeHtml(rec.fh.name) + ' (' + V.escapeHtml(rec.fhThickness) + ') ' +
                (fhChanged
                  ? '<span class="badge badge-emerald">Yeni (~' + V.formatTry(rec.fh.priceTry) + ')</span>' +
                    (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(rec.fh, 'compact') : '')
                  : '<span class="badge badge-slate">Mevcut Lastiğin Korunuyor</span>') +
              '</div>' +
              '<div class="combo-part-card bh" style="padding:10px 14px;">' +
                '<strong>Backhand:</strong> ' + V.escapeHtml(rec.bh.name) + ' (' + V.escapeHtml(rec.bhThickness) + ') ' +
                (bhChanged
                  ? '<span class="badge badge-emerald">Yeni (~' + V.formatTry(rec.bh.priceTry) + ')</span>' +
                    (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(rec.bh, 'compact') : '')
                  : '<span class="badge badge-slate">Mevcut Lastiğin Korunuyor</span>') +
              '</div>' +
            '</div>' +

            V.renderMetricBars(rec.metrics) +
            '<p style="margin-top:12px;font-size:0.9rem;color:var(--color-slate-deep);">' + V.escapeHtml(rec.why) + '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-upg-save="' + idx + '">💾 Bu Planı Kaydet</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-upg-combo="' + idx + '">🧩 Raketini Tasarla’da Aç</button>' +
              (fhChanged && cur.fh.id.indexOf('unknown-') === -1 && cur.fh.id !== 'premade-rubber'
                ? '<button type="button" class="btn btn-ghost btn-sm" data-vs-kind="rubbers" data-vs-ids="' + V.escapeHtml(cur.fh.id + ',' + rec.fh.id) + '">⚖️ Eski vs Yeni FH Kıyasla</button>'
                : '') +
              (bladeChanged && cur.blade.id.indexOf('unknown-') === -1 && cur.blade.id !== 'premade-generic'
                ? '<button type="button" class="btn btn-ghost btn-sm" data-vs-kind="blades" data-vs-ids="' + V.escapeHtml(cur.blade.id + ',' + rec.blade.id) + '">⚖️ Eski vs Yeni Tahta Kıyasla</button>'
                : '') +
            '</div>' +
          '</article>'
        );
      }).join('');

      var coachHtml = result.coachAdvice
        ? '<div class="guardrail-banner" style="margin-bottom:18px;"><h3>' + V.escapeHtml(result.coachAdvice.title) + '</h3><p>' + V.escapeHtml(result.coachAdvice.body) + '</p></div>'
        : '';

      rightPanelHtml =
        '<section class="card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
            '<h3>Mevcut Kurulumunun Profili</h3>' +
            '<span class="badge badge-slate">Referans Baz Noktası</span>' +
          '</div>' +
          '<p style="font-size:0.9rem;color:var(--color-slate-muted);margin-bottom:12px;">' +
            '<strong>Tahta:</strong> ' + V.escapeHtml(cur.blade.name) + ' • <strong>FH:</strong> ' + V.escapeHtml(cur.fh.name) + ' • <strong>BH:</strong> ' + V.escapeHtml(cur.bh.name) +
          '</p>' +
          V.renderMetricBars(cur.metrics) +
        '</section>' +
        coachHtml +
        recsHtml;
    } else {
      rightPanelHtml = renderEmptyChecklist(curBlade, curFh, curBh);
    }

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Raketimi Yükseltiyorum (Geçiş Motoru)</h1>' +
          '<p>Elindeki mevcut tahta ve lastikleri seç; oyununda neyi geliştirmek istediğini işaretle, gereksiz parça değiştirmeden en doğru yükseltmeyi hesaplayalım.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="upgrade-layout">' +
          '<aside class="upgrade-form-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<h3>1. Mevcut Raketin</h3>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="upg-reset"' + (hasAnySelected ? '' : ' disabled') + '>↺ Sıfırla</button>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="upg-blade">Mevcut Tahtan</label>' +
              '<div id="upg-blade-host"></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="upg-fh">Mevcut Forehand Lastiğin</label>' +
              '<div id="upg-fh-host"></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="upg-bh">Mevcut Backhand Lastiğin</label>' +
              '<div id="upg-bh-host"></div>' +
            '</div>' +

            '<h3 style="margin-top:6px;">2. Neyi Geliştirmek İstiyorsun?</h3>' +
            '<div class="goal-chips-grid">' + goalsHtml + '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="upg-scope">3. Yükseltme Kapsamı</label>' +
              '<select class="select-control" id="upg-scope">' +
                '<option value="rubbers_only"' + (state.scope === 'rubbers_only' ? ' selected' : '') + '>Tahtamı Koru, Sadece Lastikleri Yenile</option>' +
                '<option value="fh_only"' + (state.scope === 'fh_only' ? ' selected' : '') + '>Sadece Forehand Lastiğini Değiştir</option>' +
                '<option value="bh_only"' + (state.scope === 'bh_only' ? ' selected' : '') + '>Sadece Backhand Lastiğini Değiştir</option>' +
                '<option value="blade_only"' + (state.scope === 'blade_only' ? ' selected' : '') + '>Lastikleri Koru, Sadece Tahtayı Yükselt</option>' +
                '<option value="full"' + (state.scope === 'full' ? ' selected' : '') + '>Komple Yeni Kombinasyon Öner</option>' +
              '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="upg-brand-pref">Marka Tercihi</label>' +
              '<select class="select-control" id="upg-brand-pref">' +
                '<option value="any"' + (state.brandPref === 'any' ? ' selected' : '') + '>Tüm Markalar (Marka Bağımsız + Çeşitli)</option>' +
                '<option value="same"' + (state.brandPref === 'same' ? ' selected' : '') + '>Mevcut Markamdan Devam Et</option>' +
                '<optgroup label="Belirli Bir Marka Seç">' + brandOptionsHtml + '</optgroup>' +
              '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="upg-level">Şu Anki Seviyen</label>' +
              '<select class="select-control" id="upg-level">' +
                '<option value="beginner"' + (state.level === 'beginner' ? ' selected' : '') + '>Yeni Başlayan (0–6 Ay)</option>' +
                '<option value="developing"' + (state.level === 'developing' ? ' selected' : '') + '>Gelişmekte Olan (6 Ay – 2 Yıl)</option>' +
                '<option value="intermediate"' + (state.level === 'intermediate' ? ' selected' : '') + '>Orta / Düzenli Kulüp</option>' +
                '<option value="advanced"' + (state.level === 'advanced' ? ' selected' : '') + '>İleri / Turnuva</option>' +
              '</select>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="upg-budget">Yükseltme Bütçesi: <span class="mono" id="upg-budget-label" style="color:var(--color-amber-hover);">' + V.formatTry(state.budget) + '</span></label>' +
              '<input type="range" class="budget-range-input" id="upg-budget" min="1000" max="25000" step="250" value="' + state.budget + '">' +
            '</div>' +

            '<button type="button" class="btn btn-primary" id="upg-copy"' + (isReady ? '' : ' disabled') + '>📋 Yükseltme Planını Kopyala</button>' +
          '</aside>' +

          '<div class="upgrade-cards-stack">' +
            rightPanelHtml +
          '</div>' +
        '</div>' +
      '</div>';

    bindEvents(container, result, blades, rubbers);
  }

  function bindEvents(container, result, blades, rubbers) {
    var Engine = window.RaketPusula.Engine;
    var Picker = window.RaketPusula.EquipPicker;

    var resetBtn = container.querySelector('#upg-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.currentBladeId = '';
        state.currentFhId = '';
        state.currentBhId = '';
        state.brandPref = 'any';
        render(container);
      });
    }

    if (Picker) {
      Picker.mount(container.querySelector('#upg-blade-host'), {
        id: 'upg-blade',
        items: blades,
        virtualItems: Engine.VIRTUAL_BLADES,
        kind: 'blades',
        selectedId: state.currentBladeId,
        placeholder: 'Mevcut tahtanı ara veya seç...',
        onSelect: function (val) { state.currentBladeId = val; render(container); }
      });
      Picker.mount(container.querySelector('#upg-fh-host'), {
        id: 'upg-fh',
        items: rubbers,
        virtualItems: Engine.VIRTUAL_RUBBERS,
        kind: 'rubbers',
        selectedId: state.currentFhId,
        placeholder: 'Mevcut forehand lastiğini ara veya seç...',
        onSelect: function (val) { state.currentFhId = val; render(container); }
      });
      Picker.mount(container.querySelector('#upg-bh-host'), {
        id: 'upg-bh',
        items: rubbers,
        virtualItems: Engine.VIRTUAL_RUBBERS,
        kind: 'rubbers',
        selectedId: state.currentBhId,
        placeholder: 'Mevcut backhand lastiğini ara veya seç...',
        onSelect: function (val) { state.currentBhId = val; render(container); }
      });
    }

    var scopeEl = container.querySelector('#upg-scope');
    if (scopeEl) scopeEl.addEventListener('change', function () { state.scope = scopeEl.value; render(container); });

    var brandPrefEl = container.querySelector('#upg-brand-pref');
    if (brandPrefEl) brandPrefEl.addEventListener('change', function () { state.brandPref = brandPrefEl.value; render(container); });

    var levelEl = container.querySelector('#upg-level');
    if (levelEl) levelEl.addEventListener('change', function () { state.level = levelEl.value; render(container); });

    var budgetEl = container.querySelector('#upg-budget');
    var budgetLabelEl = container.querySelector('#upg-budget-label');
    if (budgetEl) {
      budgetEl.addEventListener('input', function () {
        state.budget = Number(budgetEl.value);
        if (budgetLabelEl) budgetLabelEl.textContent = window.RaketPusula.Visuals.formatTry(state.budget);
      });
      budgetEl.addEventListener('change', function () { state.budget = Number(budgetEl.value); render(container); });
    }

    container.querySelectorAll('[data-goal-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var gid = btn.getAttribute('data-goal-id');
        var idx = state.goals.indexOf(gid);
        if (idx !== -1) {
          if (state.goals.length > 1) state.goals.splice(idx, 1);
        } else {
          state.goals.push(gid);
        }
        render(container);
      });
    });

    container.querySelectorAll('[data-vs-ids]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-vs-kind');
        var ids = btn.getAttribute('data-vs-ids').split(',');
        if (window.RaketPusula.UICompare) window.RaketPusula.UICompare.openWith(kind, ids);
      });
    });

    container.querySelectorAll('[data-upg-save]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!result) return;
        var rec = result.recommendations[Number(btn.getAttribute('data-upg-save'))];
        if (rec && window.RaketPusula.Storage) {
          window.RaketPusula.Storage.saveRacket({
            source: 'Yükseltme',
            bladeId: rec.blade.id,
            fhId: rec.fh.id,
            bhId: rec.bh.id,
            fhThickness: rec.fhThickness,
            bhThickness: rec.bhThickness,
            handle: 'FL',
            totalPriceTry: rec.blade.priceTry + rec.fh.priceTry + rec.bh.priceTry
          });
        }
      });
    });

    container.querySelectorAll('[data-upg-combo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!result) return;
        var rec = result.recommendations[Number(btn.getAttribute('data-upg-combo'))];
        if (rec && window.RaketPusula.UICombo) {
          window.RaketPusula.UICombo.loadCombo({
            bladeId: rec.blade.id,
            fhId: rec.fh.id,
            bhId: rec.bh.id,
            fhThickness: rec.fhThickness,
            bhThickness: rec.bhThickness,
            handle: 'FL'
          });
        }
      });
    });

    var copyBtn = container.querySelector('#upg-copy');
    if (copyBtn && result) {
      copyBtn.addEventListener('click', function () {
        window.RaketPusula.App.copyText(Engine.formatUpgradeShareText(result));
      });
    }
  }

  return {
    render: render,
    setInitialEquipment: setInitialEquipment
  };
})();
