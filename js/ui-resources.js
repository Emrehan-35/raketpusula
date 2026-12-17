/* ==========================================================================
   RaketPusula — Mağazalar, Topluluklar & Resmi Marka Kaynakları (#kaynaklar)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIResources = (function () {
  var state = {
    query: 'Xiom Vega Europe'
  };

  function renderSearchResultsHtml(query) {
    var V = window.RaketPusula.Visuals;
    var Stores = window.RaketPusula.Stores;
    var q = String(query || '').trim();
    if (!q) {
      return '<p style="font-size:0.88rem;color:var(--color-slate-muted);margin-top:10px;">Yukarıya bir tahta veya lastik adı yazarak tüm mağazalarda tek tıkla fiyat ve stok arayabilirsin.</p>';
    }

    var storeLinks = Stores.TURKISH_STORES.map(function (st) {
      return '<a class="btn btn-secondary btn-sm" href="' + V.escapeHtml(st.searchBuilder(q)) + '" target="_blank" rel="noopener">' +
        V.escapeHtml(st.shortName) + '’da Ara ↗</a>';
    }).join('');

    var revLinks = Stores.getProductReviewLinks({ name: q }).map(function (rv) {
      return '<a class="review-pill" href="' + V.escapeHtml(rv.url) + '" target="_blank" rel="noopener">' +
        V.escapeHtml(rv.name) + ' ↗</a>';
    }).join('');

    return (
      '<div style="margin-top:14px;display:grid;gap:10px;">' +
        '<div>' +
          '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:var(--color-slate-muted);margin-bottom:6px;">Türkiye Mağazalarında “' + V.escapeHtml(q) + '” Ara</div>' +
          '<div class="store-links-row">' + storeLinks + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:var(--color-slate-muted);margin-bottom:6px;">İnceleme &amp; Forumlarda Araştır</div>' +
          '<div class="store-links-row">' + revLinks + '</div>' +
        '</div>' +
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
          '<h1>Türkiye Mağazaları, Forumlar &amp; Resmi Kaynaklar</h1>' +
          '<p>Fiyat ve stok karşılaştırması için Türkiye’deki tüm masa tenisi mağazalarına, forum incelemelerine, ITTF/TMTF kaynaklarına ve üretici sitelerine tek merkezden ulaş.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<section class="multi-search-card">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">' +
            '<div>' +
              '<span class="badge badge-emerald">Çoklu Mağaza Arama</span>' +
              '<h2 style="margin-top:6px;font-size:1.25rem;">Bir Ürünü 6 Mağazada ve İncelemelerde Tek Tıkla Ara</h2>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
            '<input type="search" class="input-control" id="multi-store-input" style="flex:1;min-width:240px;" placeholder="Örn: Butterfly Viscaria, Xiom Vega Europe, Tibhar MX-P..." value="' + V.escapeHtml(state.query) + '">' +
          '</div>' +
          '<div id="multi-store-results">' + renderSearchResultsHtml(state.query) + '</div>' +
        '</section>' +

        '<div class="section-header" style="margin-top:36px;">' +
          '<span class="section-eyebrow">Ekipman Tedarikçileri</span>' +
          '<h2 class="section-title">Türkiye’deki Masa Tenisi İhtisas Mağazaları</h2>' +
          '<p class="section-subtitle">Stok, kampanya ve ücretsiz yapıştırma seçeneklerini karşılaştırmak için birden fazla mağazayı kontrol etmeni öneririz.</p>' +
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
        resultsEl.innerHTML = renderSearchResultsHtml(state.query);
      });
    }
  }

  return { render: render };
})();
