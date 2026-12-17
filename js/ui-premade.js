/* ==========================================================================
   RaketPusula — Hazır Raket vs. Toplama Raket Karşılaştırıcı
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIPremade = (function () {
  var state = {
    mode: 'preset', // 'preset' | 'slider'
    selectedPresetId: 'butterfly-boll-black',
    sliderBudget: 2500
  };

  function findById(list, id) {
    return (list || []).find(function (item) { return item.id === id; });
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Engine = window.RaketPusula.Engine;
    var Store = window.RaketPusula.CatalogStore;
    var premades = window.RaketPusula.PREMADE || [];
    var blades = Store ? Store.getBlades() : (window.RaketPusula.BLADES || []);
    var rubbers = Store ? Store.getRubbers() : (window.RaketPusula.RUBBERS || []);

    var activePreset = findById(premades, state.selectedPresetId) || premades[0];

    var leftData;
    var rightData;

    if (state.mode === 'preset' && activePreset) {
      var blade = findById(blades, activePreset.customAlt.bladeId);
      var fh = findById(rubbers, activePreset.customAlt.fhId);
      var bh = findById(rubbers, activePreset.customAlt.bhId);
      var customTotal = blade.priceTry + fh.priceTry + bh.priceTry;

      leftData = {
        title: activePreset.name,
        priceTry: activePreset.priceTry,
        subtitle: activePreset.boxClaims,
        metrics: activePreset.realMetrics,
        points: activePreset.problems,
        threeYearCost: Math.round(activePreset.priceTry * (3 / activePreset.replacementYears))
      };

      rightData = {
        title: blade.name + ' + ' + (fh.id === bh.id ? '2x ' + fh.name : fh.name + ' / ' + bh.name),
        priceTry: customTotal,
        subtitle: 'Tahta: ' + blade.speedClass + ' (' + blade.compositionLabel + ') • Süngerler: ' + activePreset.customAlt.fhThickness + ' / ' + activePreset.customAlt.bhThickness,
        metrics: {
          speed: Math.round(blade.speed * 0.45 + fh.speed * 0.32 + bh.speed * 0.23),
          spin: Math.round(fh.spin * 0.45 + bh.spin * 0.32 + blade.feel * 0.23),
          control: Math.round(blade.control * 0.45 + fh.control * 0.25 + bh.control * 0.30),
          feel: blade.feel
        },
        points: [
          activePreset.customAlt.whyBetter,
          'Lastikler su bazlı yapıştırıcıyla sökülebilir; sadece lastik yenileyerek aynı tahtayı 5+ yıl kullanırsın.',
          'Seviyen arttıkça aynı tahtaya daha spinli veya hızlı lastik takarak zahmetsizce seviye atlarsın.'
        ],
        threeYearCost: customTotal + fh.priceTry + bh.priceTry // İlk kurulum + 1.5 yıl sonra 1 kez lastik yenileme
      };
    } else {
      var dyn = Engine.getDynamicCustomForBudget(state.sliderBudget);
      leftData = {
        title: 'Mağaza Hazır Raketi (~' + V.formatTry(state.sliderBudget) + ' Bütçe)',
        priceTry: state.sliderBudget,
        subtitle: 'Kutu İddiası: “5 Yıldız / Pro Karbon / Hız 95+” (Sökülemeyen hazır lastik)',
        metrics: {
          speed: Math.min(68, Math.round(36 + (state.sliderBudget - 1200) / 140)),
          spin: Math.min(58, Math.round(34 + (state.sliderBudget - 1200) / 180)),
          control: Math.max(40, Math.round(68 - (state.sliderBudget - 1200) / 160)),
          feel: 38
        },
        points: [
          'Bütçen yükseldikçe hazır raketlerde kontrol hızla düşer, ancak lastik hâlâ kalıcı yapıştırılmıştır.',
          'Lastik yüzeyi 1 yıl içinde kuruduğunda tüm raket atıl duruma düşer.',
          'Gerçek ağaç hissiyatı ve spin üretimi aynı fiyatlı toplama raketin çok gerisinde kalır.'
        ],
        threeYearCost: Math.round(state.sliderBudget * 2.4)
      };

      rightData = {
        title: dyn.blade.name + ' + ' + (dyn.fh.id === dyn.bh.id ? '2x ' + dyn.fh.name : dyn.fh.name + ' / ' + dyn.bh.name),
        priceTry: dyn.totalPriceTry,
        subtitle: 'Tahta: ' + dyn.blade.speedClass + ' (' + dyn.blade.compositionLabel + ') • Süngerler: ' + dyn.fhThickness + ' / ' + dyn.bhThickness,
        metrics: dyn.metrics,
        points: [
          'Bütçenle gerçek kulüp standardında tahta ve iki adet değiştirilebilir lastik kurarsın.',
          'İkinci yılda yalnızca lastik yenileme maliyeti (~' + V.formatTry(dyn.fh.priceTry + dyn.bh.priceTry) + ') ödersin.',
          'Tahta seçimi gelişimine engel olmaz; tam tersine tekniğini hızla yukarı taşır.'
        ],
        threeYearCost: dyn.totalPriceTry + dyn.fh.priceTry + dyn.bh.priceTry
      };
    }

    var maxTco = Math.max(leftData.threeYearCost, rightData.threeYearCost, 1);
    var leftPct = Math.round((leftData.threeYearCost / maxTco) * 100);
    var rightPct = Math.round((rightData.threeYearCost / maxTco) * 100);
    var savings = leftData.threeYearCost - rightData.threeYearCost;

    var pillsHtml = premades.map(function (pm) {
      var active = (state.mode === 'preset' && state.selectedPresetId === pm.id) ? ' active' : '';
      return '<button type="button" class="preset-pill' + active + '" data-preset-id="' + V.escapeHtml(pm.id) + '">' +
        V.escapeHtml(pm.name.replace(' (Hazır)', '')) + ' (' + V.formatTry(pm.priceTry) + ')' +
      '</button>';
    }).join('');

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Hazır Raket vs. Toplama Raket Karşılaştırıcı</h1>' +
          '<p>Mağazalarda satılan popüler hazır raketlerle aynı paraya kurabileceğin toplama raketleri performans ve 3 yıllık maliyet açısından kıyasla.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="preset-pills">' + pillsHtml + '</div>' +

        '<div class="budget-slider-box">' +
          '<div class="slider-header">' +
            '<div>' +
              '<strong>Kendi Bütçeni Dene: </strong>' +
              '<span class="mono" id="slider-val-label" style="font-weight:800;color:var(--color-amber-hover);">' + V.formatTry(state.sliderBudget) + '</span>' +
              (state.mode === 'slider' ? ' <span class="badge badge-amber">Özel Bütçe Modu Aktif</span>' : '') +
            '</div>' +
            '<span style="font-size:0.84rem;color:var(--color-slate-muted);">Kaydırıcıyı hareket ettirerek her bütçedeki karşılığı görebilirsin</span>' +
          '</div>' +
          '<input type="range" class="budget-range-input" id="premade-budget-slider" min="1200" max="6000" step="100" value="' + state.sliderBudget + '" aria-label="Bütçe kaydırıcısı">' +
        '</div>' +

        '<div class="versus-grid">' +
          '<article class="versus-card premade">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">' +
              '<div>' +
                '<span class="badge badge-crimson">Hazır (Fabrika Yapıştırmalı)</span>' +
                '<h2 style="margin-top:8px;font-size:1.25rem;">' + V.escapeHtml(leftData.title) + '</h2>' +
              '</div>' +
              '<span class="mono" style="font-size:1.25rem;font-weight:800;color:var(--color-crimson);">~' + V.formatTry(leftData.priceTry) + '</span>' +
            '</div>' +
            '<p style="font-size:0.86rem;color:var(--color-slate-muted);">' + V.escapeHtml(leftData.subtitle) + '</p>' +
            V.renderMetricBars(leftData.metrics) +
            '<ul class="versus-list">' +
              leftData.points.map(function (pt) { return '<li>' + V.escapeHtml(pt) + '</li>'; }).join('') +
            '</ul>' +
          '</article>' +

          '<article class="versus-card custom">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">' +
              '<div>' +
                '<span class="badge badge-emerald">Aynı Bütçeyle Toplama (Önerilen)</span>' +
                '<h2 style="margin-top:8px;font-size:1.25rem;">' + V.escapeHtml(rightData.title) + '</h2>' +
              '</div>' +
              '<span class="mono" style="font-size:1.25rem;font-weight:800;color:var(--color-emerald);">~' + V.formatTry(rightData.priceTry) + '</span>' +
            '</div>' +
            '<p style="font-size:0.86rem;color:var(--color-slate-muted);">' + V.escapeHtml(rightData.subtitle) + '</p>' +
            V.renderMetricBars(rightData.metrics) +
            '<ul class="versus-list">' +
              rightData.points.map(function (pt) { return '<li>' + V.escapeHtml(pt) + '</li>'; }).join('') +
            '</ul>' +
          '</article>' +
        '</div>' +

        '<section class="tco-card">' +
          '<h3>3 Yıllık Gerçek Maliyet Analizi (Toplam Sahip Olma Maliyeti)</h3>' +
          '<p style="font-size:0.9rem;color:var(--color-slate-muted);margin-top:4px;">Hazır raketlerde lastik aşındığında raketin tamamı yenilenirken, toplama rakette yalnızca lastikler değiştirilir.</p>' +
          '<div class="tco-bars">' +
            '<div>' +
              '<div class="tco-row-head"><span>Hazır Raket (3 yılda ~2–3 kez sıfırdan raket alımı)</span><span class="mono" style="color:var(--color-crimson);">~' + V.formatTry(leftData.threeYearCost) + '</span></div>' +
              '<div class="tco-bar-track"><div class="tco-bar-fill" style="width:' + leftPct + '%;background:var(--color-crimson);"></div></div>' +
            '</div>' +
            '<div>' +
              '<div class="tco-row-head"><span>Toplama Raket (1 tahta + 3 yılda 1 kez lastik yenileme)</span><span class="mono" style="color:var(--color-emerald);">~' + V.formatTry(rightData.threeYearCost) + '</span></div>' +
              '<div class="tco-bar-track"><div class="tco-bar-fill" style="width:' + rightPct + '%;background:var(--color-emerald);"></div></div>' +
            '</div>' +
          '</div>' +
          (savings > 0
            ? '<p style="margin-top:14px;font-weight:700;color:var(--color-emerald);">Sonuç: 3 yıl içinde yaklaşık ' + V.formatTry(savings) + ' tasarruf ederken çok daha yüksek spin ve kontrolle oynarsın.</p>'
            : '<p style="margin-top:14px;font-weight:700;color:var(--color-navy);">Sonuç: İlk kurulumdan itibaren sökülebilir, ömürlük tahtalı gerçek bir kulüp raketine sahip olursun.</p>') +
        '</section>' +

        '<section class="card" style="background:var(--color-amber-soft);border-color:var(--color-amber-border);">' +
          '<h3 style="color:#9A3412;">“5 Yıldız” ve “Hız 100 / Spin 100” Etiketleri Neden Gerçekçi Değil?</h3>' +
          '<p style="margin-top:6px;font-size:0.93rem;color:#7C2D12;">Uluslararası Masa Tenisi Federasyonu (ITTF) tarafından onaylanmış evrensel bir “yıldız” puanlaması yoktur. Üreticiler 1 yıldızdan 5 yıldıza veya 100 üzerinden puanlara yalnızca kendi hazır raket serilerini birbirinden ayırmak için yer verir. Bu nedenle 5 yıldızlı bir hazır raketin spini, giriş seviyesi bir toplama lastiğin yarısına bile ulaşamaz.</p>' +
        '</section>' +
      '</div>';

    container.querySelectorAll('[data-preset-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = 'preset';
        state.selectedPresetId = btn.getAttribute('data-preset-id');
        render(container);
      });
    });

    var slider = container.querySelector('#premade-budget-slider');
    if (slider) {
      slider.addEventListener('input', function () {
        state.mode = 'slider';
        state.sliderBudget = Number(slider.value);
        render(container);
      });
    }
  }

  return { render: render };
})();
