/* ==========================================================================
   RaketPusula — Güvenilir 3 Türkiye Mağazası, Topluluklar & Resmi Kaynaklar
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIResources = (function () {
  var state = {
    query: ''
  };

  function renderInSiteResults(query) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var Stores = window.RaketPusula.Stores;
    var Picker = window.RaketPusula.EquipPicker;
    var q = Picker ? Picker.normalizeSearch(query) : String(query || '').trim().toLowerCase();
    var qComp = Picker ? Picker.compactSearch(query) : '';

    if (q.length < 2) {
      return '<p style="font-size:0.88rem;color:var(--color-slate-muted);margin-top:10px;">Bir tahta veya lastik adı yaz (ör. <strong>Viscaria</strong>, <strong>Vega Europe</strong>, <strong>Zyre 03</strong>); yalnızca gerçekten satıldığı mağazaların doğrudan ürün sayfalarını listeleyelim.</p>';
    }

    var all = Store.getBlades().concat(Store.getRubbers());
    var matches = all.filter(function (item) {
      if (Picker) {
        var hay = Picker.normalizeSearch(item.name + ' ' + item.brand);
        var tokMatch = q.split(' ').every(function (tk) { return hay.indexOf(tk) !== -1; });
        return tokMatch || (qComp && Picker.compactSearch(item.brand + item.name).indexOf(qComp) !== -1);
      }
      return (item.name + ' ' + item.brand).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);

    if (!matches.length) {
      return '<div style="margin-top:12px;font-size:0.9rem;color:var(--color-slate-muted);">Takip edilen 3 mağazada “' + V.escapeHtml(query) + '” adıyla eşleşen kayıt bulunamadı.</div>';
    }

    return (
      '<div style="margin-top:14px;display:grid;gap:10px;">' +
        matches.map(function (item) {
          return (
            '<div class="combo-part-card" style="padding:12px 14px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<strong>' + V.escapeHtml(item.name) + '</strong>' +
                '<span class="badge badge-slate">' + V.escapeHtml(item.brand) + '</span>' +
              '</div>' +
              Stores.renderProductLinksHtml(item, 'compact') +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Stores = window.RaketPusula.Stores;

    var storesHtml = Stores.TURKISH_STORES.map(function (st) {
      return (
        '<article class="card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<span class="badge badge-amber">' + V.escapeHtml(st.badge) + '</span>' +
              '<h3 style="margin-top:8px;font-size:1.15rem;">' + V.escapeHtml(st.name) + '</h3>' +
            '</div>' +
            '<span class="badge badge-slate">' + V.escapeHtml(st.city) + '</span>' +
          '</div>' +
          '<p style="font-size:0.9rem;color:var(--color-slate-muted);flex:1;">' + V.escapeHtml(st.desc) + '</p>' +
          '<ul style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--color-slate-deep);">' +
            st.highlights.map(function (h) { return '<li>' + V.escapeHtml(h) + '</li>'; }).join('') +
          '</ul>' +
          '<div style="padding-top:10px;border-top:1px solid var(--color-surface-subtle);display:flex;justify-content:space-between;align-items:center;">' +
            '<span class="mono" style="font-size:0.8rem;color:var(--color-slate-muted);">' + V.escapeHtml(st.domain) + '</span>' +
            '<a class="btn btn-primary btn-sm" href="' + V.escapeHtml(st.url) + '" target="_blank" rel="noopener">Mağazaya Git ↗</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var communityHtml = Stores.COMMUNITY_RESOURCES.map(function (res) {
      return (
        '<article class="card" style="display:flex;flex-direction:column;gap:10px;">' +
          '<div>' +
            '<span class="badge badge-sky">' + V.escapeHtml(res.badge) + '</span>' +
            '<h3 style="margin-top:8px;font-size:1.12rem;">' + V.escapeHtml(res.name) + '</h3>' +
          '</div>' +
          '<p style="font-size:0.9rem;color:var(--color-slate-muted);flex:1;">' + V.escapeHtml(res.desc) + '</p>' +
          '<div style="padding-top:10px;border-top:1px solid var(--color-surface-subtle);">' +
            '<a class="btn btn-secondary btn-sm" href="' + V.escapeHtml(res.url) + '" target="_blank" rel="noopener">Siteyi Aç ↗</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var brandsHtml = Stores.OFFICIAL_BRANDS.map(function (br) {
      return (
        '<a class="brand-dir-card" href="' + V.escapeHtml(br.url) + '" target="_blank" rel="noopener">' +
          '<strong>' + V.escapeHtml(br.name) + '</strong>' +
          '<span>' + V.escapeHtml(br.country) + ' ↗</span>' +
        '</a>'
      );
    }).join('');

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Güvenilir Mağazalar, Forumlar &amp; Resmi Kaynaklar</h1>' +
          '<p>Türkiye’de en çok tercih edilen 3 güvenilir masa tenisi mağazasında hangi ürünün gerçekten satıldığını kontrol et; forum, inceleme ve federasyon kaynaklarına tek yerden ulaş.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<section class="multi-search-card">' +
          '<div style="margin-bottom:10px;">' +
            '<span class="badge badge-emerald">Doğrulanmış Mağaza Kontrolü</span>' +
            '<h2 style="margin-top:6px;font-size:1.25rem;">Hangi Ürün Hangi Mağazada Satılıyor?</h2>' +
          '</div>' +
          '<input type="search" class="input-control" id="multi-store-input" placeholder="Model adı yaz (ör. Viscaria, Vega Europe, Dignics 09C, Zyre)..." value="' + V.escapeHtml(state.query) + '">' +
          '<div id="multi-store-results">' + renderInSiteResults(state.query) + '</div>' +
        '</section>' +

        '<div class="section-header" style="margin-top:36px;">' +
          '<span class="section-eyebrow">Güvenilir Tedarikçiler</span>' +
          '<h2 class="section-title">Türkiye’de En Çok Tercih Edilen 3 Masa Tenisi Mağazası</h2>' +
        '</div>' +
        '<div class="resources-grid">' + storesHtml + '</div>' +

        '<div class="section-header" style="margin-top:42px;">' +
          '<span class="section-eyebrow">Topluluk &amp; Federasyon</span>' +
          '<h2 class="section-title">Forumlar, İnceleme Veritabanları ve Resmi Kurumlar</h2>' +
        '</div>' +
        '<div class="resources-grid">' + communityHtml + '</div>' +

        '<div class="section-header" style="margin-top:42px;">' +
          '<span class="section-eyebrow">Üreticiler</span>' +
          '<h2 class="section-title">15 Resmi Marka Web Sitesi</h2>' +
        '</div>' +
        '<div class="brand-links-grid">' + brandsHtml + '</div>' +
      '</div>';

    var inputEl = container.querySelector('#multi-store-input');
    var resultsEl = container.querySelector('#multi-store-results');
    if (inputEl && resultsEl) {
      inputEl.addEventListener('input', function () {
        state.query = inputEl.value;
        resultsEl.innerHTML = renderInSiteResults(state.query);
      });
    }
  }

  return { render: render };
})();
