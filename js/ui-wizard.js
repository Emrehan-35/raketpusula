/* ==========================================================================
   RaketPusula — Misyon 1: Raket Seçim Sihirbazı (Tüm Seviyeler — #raket-sec)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIWizard = (function () {
  var STEPS = [
    {
      key: 'level',
      shortLabel: '1. Seviye',
      title: 'Masa tenisinde şu an hangi seviyedesin?',
      help: 'Dürüst seviye seçimi en doğru hız/kontrol dengesini verir; yeni başlayanlara kontrol odaklı ağaç, ileri oyunculara yüksek tempolu turnuva kurulumları önerilir.',
      options: [
        { value: 'beginner', title: 'Yeni Başlayan (0–6 Ay)', desc: 'Temel forehand/backhand vuruşlarını yeni oturtuyorum, topu masada tutmak önceliğim.', tag: 'ALL / ALL+' },
        { value: 'developing', title: 'Gelişmekte Olan (6 Ay – 2 Yıl)', desc: 'Düzenli oynuyorum, kesme ve ilk topspin açılışlarını yapabiliyorum.', tag: 'ALL+ / OFF-' },
        { value: 'intermediate', title: 'Orta / Düzenli Kulüp (2–4 Yıl)', desc: 'Servis-karşılama, blok ve iki kanatlı spin rallilerinde düzenliyim.', tag: 'OFF- / OFF' },
        { value: 'advanced', title: 'İleri / Turnuva Oyuncusu', desc: 'Yüksek tempoda kontra topspin oynuyorum, hızlı ve keskin tepki istiyorum.', tag: 'OFF / OFF+' }
      ]
    },
    {
      key: 'style',
      shortLabel: '2. Stil',
      title: 'Masada nasıl bir oyun oynamayı hedefliyorsun?',
      help: 'Oyun tarzın tahtanın hız sınıfını ve lastiklerin sünger karakterini belirler.',
      options: [
        { value: 'allround', title: 'Allround (Dengeli Kontrol & Hücum)', desc: 'Hem güvenli blok ve kesme yaparım hem de fırsat bulduğumda atak çıkarım.', tag: 'Çok Yönlü' },
        { value: 'off_spin', title: 'Spin Odaklı Hücum (Topspin)', desc: 'Bol falsolu topspin açılışlarıyla rakibi hataya zorlamayı seviyorum.', tag: 'Yüksek Spin' },
        { value: 'off_speed', title: 'Hızlı Şut & Masa Üstü Atak', desc: 'Masaya yakın durup düz, sert ve hızlı vuruşlarla tempoyu yükseltirim.', tag: 'Direkt Hız' },
        { value: 'control_block', title: 'Kontrollü Blok & Karşı-Atak', desc: 'Rakibin sert toplarını blokla karşılayıp açı vererek sayı alırım.', tag: 'Yüksek Blok' },
        { value: 'defensive', title: 'Savunma & Kesme (Chop)', desc: 'Topu keserek (backspin) rakibin hızını bozarım, sabırlı savunma oynarım.', tag: 'DEF / Chop' }
      ]
    },
    {
      key: 'balance',
      shortLabel: '3. Kanatlar',
      title: 'Forehand ve Backhand tercihlerin nasıl?',
      help: 'İki yüzün aynı olmak zorunda değil; oyun dağılımına göre farklı lastik karakterleri seçebiliriz.',
      options: [
        { value: 'balanced', title: 'İki Taraf da Dengeli', desc: 'Hem forehand hem backhand’de benzer hissiyatlı düz lastikler istiyorum.', tag: 'Simetrik' },
        { value: 'fh_dominant', title: 'Forehand Baskın / Backhand Kontrollü', desc: 'Asıl hücumum forehand; backhand’de daha kolay kontrol edilen bir lastik olsun.', tag: 'FH Spin + BH Kontrol' },
        { value: 'pip_bh', title: 'Backhand’de Pütürlü / Anti Oyun İstiyorum', desc: 'Backhand’de gelen falsoyı azaltmak veya bozucu etki için kısa/uzun pütür düşünüyorum.', tag: 'Pütür (BH)' }
      ]
    },
    {
      key: 'currentSetup',
      shortLabel: '4. Deneyim',
      title: 'Mevcut raket deneyimin nasıl?',
      help: 'Şu anki alışkanlığın sünger kalınlığını ve sıçrama tepkisini ince ayarlamamıza yardım eder.',
      options: [
        { value: 'first', title: 'İlk Ciddi Raketim Olacak', desc: 'Daha önce kendime ait düzenli bir raketim olmadı veya salon/ödünç raketlerle oynadım.', tag: 'İlk Kurulum' },
        { value: 'premade', title: 'Standart Hazır Raketten Geçiyorum', desc: 'Daha önce hazır raket kullandım, artık kendi oyunuma uygun toplama raket istiyorum.', tag: 'Geçiş Modu' },
        { value: 'too_fast', title: 'Mevcut / Denediğim Raket Fazla Hızlı Geliyor', desc: 'Elimdeki veya denediğim hızlı raketlerle toplar dışarı gidiyor, kontrolümü yüksek tutmak istiyorum.', tag: 'Yüksek Kontrol' },
        { value: 'upgrading', title: 'Aktif Kombin Raketim Var / Seviyeme Uygun Yeni Set Arıyorum', desc: 'Düzenli toplama raketle oynuyorum; doğrudan seviyeme ve oyun tarzıma uygun yeni bir kombinasyon istiyorum.', tag: 'Deneyimli' }
      ]
    },
    {
      key: 'handle',
      shortLabel: '5. Sap',
      title: 'Hangi sap şeklini ve tutuşu tercih edersin?',
      help: 'Türkiye’deki oyuncuların büyük çoğunluğu FL (Konkav) sap kullanır; emin değilsen FL seçebilirsin.',
      options: [
        { value: 'FL', title: 'FL — Konkav Sap (En Yaygın)', desc: 'Uca doğru genişler, elden kaymaz. Shakehand tutuşta en güvenli standarttır.', tag: 'Önerilen' },
        { value: 'ST', title: 'ST — Düz Sap', desc: 'Baştan sona düz kesittir. Bilek açısını sık değiştirenler ve savunmacılar sever.', tag: 'Esnek Bilek' },
        { value: 'AN', title: 'AN — Anatomik Sap', desc: 'Avuç içi kavisine göre ortası hafif şişkindir, elinde dolgun temas arayanlar içindir.', tag: 'Ergonomik' },
        { value: 'PEN', title: 'PEN — Kalem Tutuşu (Penhold)', desc: 'Asya stili kalem tutuşu tekniğiyle oynuyorum.', tag: 'Kalem Tutuş' }
      ]
    },
    {
      key: 'budget',
      shortLabel: '6. Bütçe',
      title: 'Tahta + 2 Lastik için toplam bütçe aralığın nedir?',
      help: 'Fiyatlar Türkiye piyasasındaki 3 güvenilir mağaza referanslı yaklaşık ortalama değerlerdir.',
      options: [
        { value: 'budget', title: '1.500 – 2.800 ₺ (Fiyat / Performans)', desc: 'Ekonomik Çin tahtaları ve fiyat/performans lastikleriyle en verimli başlangıç.', tag: 'F/P Odaklı' },
        { value: 'mid', title: '2.800 – 5.600 ₺ (Dengeli Orta Segment)', desc: 'İsveç/Avrupa ağaç tahtalar ve güvenilir ESN veya hibrit lastikler.', tag: 'En Popüler' },
        { value: 'upper', title: '5.600 – 9.800 ₺ (Üst Segment)', desc: 'Üst sınıf Avrupa/Japon tahtalar ve uzun ömürlü performans lastikleri.', tag: 'Üst Kalite' },
        { value: 'pro', title: '9.800 ₺+ (Turnuva / Pro Seviye)', desc: 'Bütçe sınırı olmadan en üst düzey malzeme ve turnuva standardı.', tag: 'Pro' }
      ]
    }
  ];

  var state = {
    stepIndex: 0,
    completed: false,
    answers: {
      level: 'beginner',
      style: 'allround',
      balance: 'balanced',
      currentSetup: 'first',
      handle: 'FL',
      budget: 'budget'
    }
  };

  function render(container) {
    if (state.completed) {
      renderResult(container);
      return;
    }

    var V = window.RaketPusula.Visuals;
    var step = STEPS[state.stepIndex];
    var currentVal = state.answers[step.key];
    var pct = Math.round(((state.stepIndex + 1) / STEPS.length) * 100);

    var stepsBarHtml = STEPS.map(function (s, idx) {
      var cls = 'wizard-step-pill';
      if (idx === state.stepIndex) cls += ' active';
      else if (idx < state.stepIndex) cls += ' done';
      return '<button type="button" class="' + cls + '" data-jump-step="' + idx + '"' +
        (idx > state.stepIndex ? ' disabled' : '') + '>' + V.escapeHtml(s.shortLabel) + '</button>';
    }).join('');

    var optionsHtml = step.options.map(function (opt) {
      var sel = currentVal === opt.value ? ' selected' : '';
      return (
        '<button type="button" class="option-card' + sel + '" data-option-val="' + V.escapeHtml(opt.value) + '">' +
          '<div class="option-card-head">' +
            '<span class="option-card-title">' + V.escapeHtml(opt.title) + '</span>' +
            '<span class="option-card-tag">' + V.escapeHtml(opt.tag) + '</span>' +
          '</div>' +
          '<span class="option-card-desc">' + V.escapeHtml(opt.desc) + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Raket Seçim Sihirbazı</h1>' +
          '<p>Yeni başlayandan turnuva oyuncusuna: 6 kısa adımda seviyene, oyun tarzına ve bütçene özel tahta + forehand/backhand lastik reçeteni oluştur. Mevcut raketinden parça parça geçiş yapmak istersen <a href="#yukselt" style="text-decoration:underline;color:#FDBA74;">Raket Yükseltme Motorunu</a> kullanabilirsin.</p>' +
        '</div>' +
      '</div>' +
      '<div class="container">' +
        '<div class="wizard-shell">' +
          '<div class="wizard-progress-card">' +
            '<div class="wizard-steps-bar">' + stepsBarHtml + '</div>' +
            '<div class="wizard-progress-track"><div class="wizard-progress-fill" style="width:' + pct + '%"></div></div>' +
          '</div>' +

          '<div class="wizard-question-card">' +
            '<div class="wizard-q-meta">Adım ' + (state.stepIndex + 1) + ' / ' + STEPS.length + '</div>' +
            '<h2 class="wizard-q-title">' + V.escapeHtml(step.title) + '</h2>' +
            '<p class="wizard-q-help">' + V.escapeHtml(step.help) + '</p>' +

            '<div class="wizard-options">' + optionsHtml + '</div>' +

            '<div class="wizard-nav-footer">' +
              '<button type="button" class="btn btn-secondary" id="wiz-prev"' + (state.stepIndex === 0 ? ' disabled' : '') + '>← Geri</button>' +
              '<button type="button" class="btn btn-primary" id="wiz-next">' +
                (state.stepIndex === STEPS.length - 1 ? 'Önerimi Oluştur →' : 'Devam Et →') +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    bindWizardEvents(container, step);
  }

  function bindWizardEvents(container, step) {
    container.querySelectorAll('[data-option-val]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.answers[step.key] = btn.getAttribute('data-option-val');
        render(container);
      });
    });

    container.querySelectorAll('[data-jump-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-jump-step'));
        if (idx <= state.stepIndex) {
          state.stepIndex = idx;
          render(container);
        }
      });
    });

    var prevBtn = container.querySelector('#wiz-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (state.stepIndex > 0) {
          state.stepIndex -= 1;
          render(container);
        }
      });
    }

    var nextBtn = container.querySelector('#wiz-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (state.stepIndex < STEPS.length - 1) {
          state.stepIndex += 1;
          render(container);
        } else {
          state.completed = true;
          render(container);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  function renderAltCard(alt) {
    var V = window.RaketPusula.Visuals;
    return (
      '<article class="alt-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<span class="badge badge-slate">' + V.escapeHtml(alt.tagLabel) + '</span>' +
          '<span class="mono" style="font-weight:800;color:var(--color-navy);">~' + V.formatTry(alt.totalPriceTry) + '</span>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:0.86rem;color:var(--color-slate-muted);">Tahta: <strong style="color:var(--color-navy);">' + V.escapeHtml(alt.blade.name) + '</strong> (' + V.escapeHtml(alt.blade.speedClass) + ')</div>' +
          '<div style="font-size:0.86rem;color:var(--color-slate-muted);margin-top:4px;">Forehand: <strong style="color:var(--color-navy);">' + V.escapeHtml(alt.fh.name) + '</strong> (' + V.escapeHtml(alt.fhThickness) + ')</div>' +
          '<div style="font-size:0.86rem;color:var(--color-slate-muted);margin-top:4px;">Backhand: <strong style="color:var(--color-navy);">' + V.escapeHtml(alt.bh.name) + '</strong> (' + V.escapeHtml(alt.bhThickness) + ')</div>' +
        '</div>' +
        V.renderMetricBars(alt.metrics) +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-vs-blades="' + V.escapeHtml(alt.blade.id) + '">Tahtayı VS’de Kıyasla</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderResult(container) {
    var Engine = window.RaketPusula.Engine;
    var V = window.RaketPusula.Visuals;
    var result = Engine.recommendSetup(state.answers);
    var p = result.primary;

    if (window.RaketPusula.Storage) {
      window.RaketPusula.Storage.recordRecent({
        source: 'Raketini Seç',
        bladeId: p.blade.id,
        fhId: p.fh.id,
        bhId: p.bh.id,
        fhThickness: p.fhThickness,
        bhThickness: p.bhThickness,
        handle: state.answers.handle || 'FL',
        totalPriceTry: p.totalPriceTry
      });
    }

    var guardrailHtml = result.guardrail
      ? '<div class="guardrail-banner"><h3>' + V.escapeHtml(result.guardrail.title) + '</h3><p>' + V.escapeHtml(result.guardrail.body) + '</p></div>'
      : '';

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Sana Özel Raket Reçeten Hazır</h1>' +
          '<p>' + V.escapeHtml(Engine.LEVEL_LABELS[state.answers.level]) + ' • ' + V.escapeHtml(Engine.STYLE_LABELS[state.answers.style]) + ' • ' + V.escapeHtml(Engine.HANDLE_LABELS[state.answers.handle]) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="container">' +
        '<div class="wizard-shell">' +
          guardrailHtml +

          '<section class="result-hero-card">' +
            '<div class="result-top-bar">' +
              '<div>' +
                '<span class="badge badge-emerald">Sana En Uygun Birincil Kombinasyon</span>' +
                '<h2 style="margin-top:8px;font-size:1.45rem;">' + V.escapeHtml(p.blade.name) + ' + ' + V.escapeHtml(p.fh.name) + ' / ' + V.escapeHtml(p.bh.name) + '</h2>' +
              '</div>' +
              '<div class="result-price-box">' +
                '<div class="result-price-label">Tahmini Toplam Set</div>' +
                '<div class="result-price-value">~' + V.formatTry(p.totalPriceTry) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="result-main-grid">' +
              '<div class="blueprint-box">' +
                V.renderRacketBlueprint(p, state.answers.handle) +
                '<div class="blueprint-caption">Kırmızı FH / Siyah BH renk düzeni resmi maç standardıdır.</div>' +
                '<div style="margin-top:14px;text-align:left;">' + V.renderMetricBars(p.metrics) + '</div>' +
              '</div>' +

              '<div class="combo-parts-list">' +
                '<div class="combo-part-card blade">' +
                  '<div class="combo-part-head">' +
                    '<div>' +
                      '<div class="combo-part-role">1. Tahta (Blade)</div>' +
                      '<div class="combo-part-name">' + V.escapeHtml(p.blade.name) + '</div>' +
                    '</div>' +
                    '<div style="display:flex;gap:6px;">' +
                      '<button type="button" class="btn btn-secondary btn-sm" data-inspect="blade" data-id="' + V.escapeHtml(p.blade.id) + '">3 Katman Detay</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="combo-part-meta">' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.blade.speedClass) + '</span>' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.blade.compositionLabel) + '</span>' +
                    '<span class="badge badge-slate">Sap: ' + V.escapeHtml(state.answers.handle) + '</span>' +
                    '<span class="mono" style="font-weight:700;color:var(--color-navy);">~' + V.formatTry(p.blade.priceTry) + '</span>' +
                  '</div>' +
                  '<p class="combo-part-why">' + V.escapeHtml(p.blade.summary) + '</p>' +
                  (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(p.blade, 'compact') : '') +
                '</div>' +

                '<div class="combo-part-card fh">' +
                  '<div class="combo-part-head">' +
                    '<div>' +
                      '<div class="combo-part-role">2. Forehand Lastiği (Kırmızı Önerilir)</div>' +
                      '<div class="combo-part-name">' + V.escapeHtml(p.fh.name) + '</div>' +
                    '</div>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-inspect="rubber" data-id="' + V.escapeHtml(p.fh.id) + '">3 Katman Detay</button>' +
                  '</div>' +
                  '<div class="combo-part-meta">' +
                    '<span class="badge badge-crimson">Sünger: ' + V.escapeHtml(p.fhThickness) + '</span>' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.fh.hardnessLabel) + '</span>' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.fh.typeLabel) + '</span>' +
                    '<span class="mono" style="font-weight:700;color:var(--color-navy);">~' + V.formatTry(p.fh.priceTry) + '</span>' +
                  '</div>' +
                  '<p class="combo-part-why">' + V.escapeHtml(p.fh.summary) + '</p>' +
                  (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(p.fh, 'compact') : '') +
                '</div>' +

                '<div class="combo-part-card bh">' +
                  '<div class="combo-part-head">' +
                    '<div>' +
                      '<div class="combo-part-role">3. Backhand Lastiği (Siyah Önerilir)</div>' +
                      '<div class="combo-part-name">' + V.escapeHtml(p.bh.name) + '</div>' +
                    '</div>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-inspect="rubber" data-id="' + V.escapeHtml(p.bh.id) + '">3 Katman Detay</button>' +
                  '</div>' +
                  '<div class="combo-part-meta">' +
                    '<span class="badge badge-navy">Sünger: ' + V.escapeHtml(p.bhThickness) + '</span>' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.bh.hardnessLabel) + '</span>' +
                    '<span class="badge badge-slate">' + V.escapeHtml(p.bh.typeLabel) + '</span>' +
                    '<span class="mono" style="font-weight:700;color:var(--color-navy);">~' + V.formatTry(p.bh.priceTry) + '</span>' +
                  '</div>' +
                  '<p class="combo-part-why">' + V.escapeHtml(p.bh.summary) + '</p>' +
                  (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(p.bh, 'compact') : '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<div class="result-sub-grid">' +
            '<div class="card">' +
              '<h3>Markadan Bağımsız Teknik Reçeten</h3>' +
              '<p style="font-size:0.88rem;color:var(--color-slate-muted);margin-top:4px;">Bu modellerden biri stokta yoksa mağazadan birebir aynı özelliklerde ürün isteyebilirsin:</p>' +
              '<div class="recipe-list">' +
                '<div class="recipe-row"><span>Tahta Yapısı</span><strong>' + V.escapeHtml(result.recipe.bladeStructure) + '</strong></div>' +
                '<div class="recipe-row"><span>Sap Tipi</span><strong>' + V.escapeHtml(result.recipe.handleLabel) + '</strong></div>' +
                '<div class="recipe-row"><span>Forehand Profili</span><strong>' + V.escapeHtml(result.recipe.fhProfile) + '</strong></div>' +
                '<div class="recipe-row"><span>Backhand Profili</span><strong>' + V.escapeHtml(result.recipe.bhProfile) + '</strong></div>' +
                '<div class="recipe-row"><span>Tahmini Toplam Ağırlık</span><strong>' + V.escapeHtml(result.recipe.weightEstimate) + '</strong></div>' +
              '</div>' +
            '</div>' +

            '<div class="card">' +
              '<h3>Neden Bu Kombinasyonu Seçtik?</h3>' +
              '<ul class="reasons-list">' +
                result.reasons.map(function (r) { return '<li>' + r + '</li>'; }).join('') +
              '</ul>' +
            '</div>' +
          '</div>' +

          '<div class="section-header" style="margin-bottom:14px;">' +
            '<h3 style="font-size:1.22rem;">Alternatif Kombinasyonlar</h3>' +
          '</div>' +
          '<div class="alts-grid">' +
            renderAltCard(result.budgetAlt) +
            renderAltCard(result.stepUpAlt) +
          '</div>' +

          '<div class="action-toolbar no-print">' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
              '<button type="button" class="btn btn-primary" id="wiz-save">💾 Öneriyi Kaydet</button>' +
              '<button type="button" class="btn btn-secondary" id="wiz-open-combo">🧩 Raketini Tasarla’da Aç</button>' +
              '<button type="button" class="btn btn-secondary" id="wiz-copy">📋 Reçeteyi Kopyala</button>' +
              '<button type="button" class="btn btn-secondary" id="wiz-print">🖨️ PDF / Yazdır</button>' +
              '<button type="button" class="btn btn-navy" id="wiz-compare-blades">⚖️ Tahtaları VS’de Kıyasla</button>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost" id="wiz-restart">↺ Soruları Yeniden Yanıtla</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    container.querySelectorAll('[data-inspect]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.RaketPusula.UICatalog && window.RaketPusula.UICatalog.openDetailModal) {
          window.RaketPusula.UICatalog.openDetailModal(btn.getAttribute('data-inspect'), btn.getAttribute('data-id'));
        }
      });
    });

    container.querySelectorAll('[data-vs-blades]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var altId = btn.getAttribute('data-vs-blades');
        if (window.RaketPusula.UICompare) {
          window.RaketPusula.UICompare.openWith('blades', [p.blade.id, altId]);
        }
      });
    });

    var vsBtn = container.querySelector('#wiz-compare-blades');
    if (vsBtn && window.RaketPusula.UICompare) {
      vsBtn.addEventListener('click', function () {
        var ids = [p.blade.id, result.budgetAlt.blade.id, result.stepUpAlt.blade.id]
          .filter(function (v, idx, arr) { return arr.indexOf(v) === idx; });
        if (ids.length < 2) ids.push('yasaka-sweden-extra');
        window.RaketPusula.UICompare.openWith('blades', ids.slice(0, 3));
      });
    }

    var saveBtn = container.querySelector('#wiz-save');
    if (saveBtn && window.RaketPusula.Storage) {
      saveBtn.addEventListener('click', function () {
        window.RaketPusula.Storage.saveRacket({
          source: 'Raketini Seç',
          bladeId: p.blade.id,
          fhId: p.fh.id,
          bhId: p.bh.id,
          fhThickness: p.fhThickness,
          bhThickness: p.bhThickness,
          handle: state.answers.handle || 'FL',
          totalPriceTry: p.totalPriceTry
        });
      });
    }

    var comboBtn = container.querySelector('#wiz-open-combo');
    if (comboBtn && window.RaketPusula.UICombo) {
      comboBtn.addEventListener('click', function () {
        window.RaketPusula.UICombo.loadCombo({
          bladeId: p.blade.id,
          fhId: p.fh.id,
          bhId: p.bh.id,
          fhThickness: p.fhThickness,
          bhThickness: p.bhThickness,
          handle: state.answers.handle || 'FL'
        });
      });
    }

    var copyBtn = container.querySelector('#wiz-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      window.RaketPusula.App.copyText(Engine.formatShareText(result, state.answers));
    });

    var printBtn = container.querySelector('#wiz-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    var restartBtn = container.querySelector('#wiz-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', function () {
        state.completed = false;
        state.stepIndex = 0;
        render(container);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  return { render: render };
})();
