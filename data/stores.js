/* ==========================================================================
   RaketPusula — Türkiye’nin 3 Güvenilir Mağazası, Topluluklar & Resmi Kaynaklar
   Yalnızca ürünün gerçekten satıldığı mağaza için doğrudan ürün linki gösterilir.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.Stores = (function () {
  var TURKISH_STORES = [
    {
      id: 'masatenisi_com',
      name: 'Masatenisi.com',
      shortName: 'Masatenisi.com',
      domain: 'masatenisi.com',
      url: 'https://www.masatenisi.com',
      city: 'İstanbul',
      badge: 'Geniş Stok',
      desc: 'Türkiye’nin en geniş tahta, lastik ve salon ekipmanı çeşitliliğine sahip köklü masa tenisi mağazalarından biri.',
      highlights: ['Ücretsiz raket montajı seçeneği', '15+ dünya markası', 'Zengin pütür & anti seçenekleri'],
      searchBuilder: function (q) {
        return 'https://www.masatenisi.com/Arama?1&kelime=' + encodeURIComponent(q);
      }
    },
    {
      id: 'detaspor',
      name: 'Deta Spor (Masatenisi-Market.com)',
      shortName: 'Deta Spor',
      domain: 'masatenisi-market.com',
      url: 'https://www.masatenisi-market.com',
      city: 'Türkiye Geneli',
      badge: 'Şükrü Hoca / Deta Spor',
      desc: 'Şükrü Hoca güvencesiyle hizmet veren, başlangıçtan turnuva düzeyine kadar zengin tahta, lastik ve kombo raket stoğu sunan mağaza.',
      highlights: ['Güvenilir esnaf & danışmanlık', 'Kombo & parça seçenekleri', 'Hızlı kargo'],
      searchBuilder: function (q) {
        return 'https://www.masatenisi-market.com/arama?q=' + encodeURIComponent(q);
      }
    },
    {
      id: 'spinspor',
      name: 'Spin Spor',
      shortName: 'Spin Spor',
      domain: 'spinspor.com.tr',
      url: 'https://spinspor.com.tr',
      city: 'İstanbul (Kadıköy)',
      badge: 'Butterfly Yetkili',
      desc: 'Eski millî sporcu Gürhan Yaldız tarafından kurulan Türkiye’nin ilk masa tenisi mağazalarından; Butterfly Türkiye yetkili satıcısı.',
      highlights: ['Orijinal Butterfly yetkili satıcısı', 'Çoklu Avrupa/Japon markaları', 'Kadıköy merkez'],
      searchBuilder: function (q) {
        return 'https://spinspor.com.tr/Arama?1&kelime=' + encodeURIComponent(q);
      }
    }
  ];

  var COMMUNITY_RESOURCES = [
    {
      id: 'masatenisi_org',
      name: 'masatenisi.org Forum',
      badge: 'Türkiye Topluluğu',
      url: 'https://www.masatenisi.org',
      desc: 'Türkiye’nin en köklü masa tenisi forumu. Gerçek Türk oyuncu yorumları, ekipman tartışmaları ve ikinci el ilan bölümü.',
      searchBuilder: function (q) {
        return 'https://www.masatenisi.org/forums/search/?q=' + encodeURIComponent(q);
      }
    },
    {
      id: 'revspin',
      name: 'Revspin.net',
      badge: 'Küresel Puanlar',
      url: 'https://revspin.net',
      desc: 'Dünyanın en büyük ekipman inceleme veritabanı. Binlerce oyuncunun Hız, Spin, Kontrol ve Sertlik puan ortalamaları.',
      searchBuilder: function (q) {
        return buildRevspinSearchUrl(q);
      }
    },
    {
      id: 'ittf_larc',
      name: 'ITTF Onaylı Ekipman (LARC)',
      badge: 'Resmi Kurum',
      url: 'https://equipment.ittf.com',
      desc: 'Resmi turnuva ve liglerde kullanılması yasal olan tüm onaylı masa tenisi lastik ve ekipman listeleri.'
    },
    {
      id: 'tmtf',
      name: 'Türkiye Masa Tenisi Federasyonu',
      badge: 'Resmi Kurum',
      url: 'https://www.tmtf.gov.tr',
      desc: 'Türkiye ligleri, ulusal turnuva takvimi, lisans duyuruları ve resmi müsabaka talimatları.'
    },
    {
      id: 'ttdaily',
      name: 'TableTennisDaily',
      badge: 'Global Forum & Video',
      url: 'https://www.tabletennisdaily.com',
      desc: 'Uluslararası ekipman test videoları, incelemeler ve profesyonel oyuncularla teknik tartışmalar.'
    }
  ];

  var OFFICIAL_BRANDS = [
    { name: 'Butterfly', url: 'https://www.butterfly-global.com', country: 'Japonya' },
    { name: 'Tibhar', url: 'https://www.tibhar.com', country: 'Almanya' },
    { name: 'Xiom', url: 'https://www.xiom.tt', country: 'G. Kore' },
    { name: 'Yasaka', url: 'https://www.yasakajp.com', country: 'Japonya / İsveç' },
    { name: 'Donic', url: 'https://www.donic.com', country: 'Almanya' },
    { name: 'Stiga', url: 'https://www.stigasports.com', country: 'İsveç' },
    { name: 'Nittaku', url: 'https://nittaku.tt', country: 'Japonya' },
    { name: 'DHS', url: 'http://www.dhs-sports.com', country: 'Çin' },
    { name: 'Andro', url: 'https://www.andro.de', country: 'Almanya' },
    { name: 'Gewo', url: 'https://www.gewo-tt.com', country: 'Almanya' },
    { name: 'Joola', url: 'https://joola.com', country: 'Almanya / ABD' },
    { name: 'Victas', url: 'https://www.victas.com', country: 'Japonya' },
    { name: 'Dr. Neubauer', url: 'https://drneubauer.com', country: 'Almanya' },
    { name: 'Yinhe', url: 'https://www.yinhe1986.com', country: 'Çin' },
    { name: 'Friendship 729', url: 'https://www.729sports.com', country: 'Çin' }
  ];

  function getProductStoreLinks(item) {
    if (!item || !Array.isArray(item.offers) || !item.offers.length) {
      return [];
    }
    return item.offers.slice().sort(function (a, b) {
      return (a.priceTry || 999999) - (b.priceTry || 999999);
    });
  }

  function buildRevspinSearchUrl(query) {
    return 'https://revspin.net/search.php?q=' + encodeURIComponent(query) + '&cx=002787641644311981793:bb2nbpwlnz0&cof=FORID:10&ie=UTF-8';
  }

  function cleanReviewQuery(item) {
    var raw = item && item.name ? String(item.name) : '';
    var cleaned = raw
      .replace(/masa\s*tenisi/gi, ' ')
      .replace(/raket\s*tahtas[ıiİ]/gi, ' ')
      .replace(/raket\s*lasti[ğg]i/gi, ' ')
      .replace(/\b(tahtas[ıiİ]|lasti[ğg]i|dolu\s*sap)\b/gi, ' ')
      .replace(/\([^)]*sap[^)]*\)/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned || raw;
  }

  function getProductReviewLinks(item) {
    var q = cleanReviewQuery(item);
    return [
      {
        id: 'revspin',
        name: 'Revspin Yorumları',
        url: buildRevspinSearchUrl(q)
      },
      {
        id: 'forum',
        name: 'masatenisi.org Forum',
        url: 'https://www.masatenisi.org/forums/search/?q=' + encodeURIComponent(q)
      },
      {
        id: 'youtube',
        name: 'YouTube Test',
        url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q + ' table tennis review')
      }
    ];
  }

  function renderProductLinksHtml(item, mode) {
    var V = window.RaketPusula.Visuals;
    var offers = getProductStoreLinks(item);
    var reviews = getProductReviewLinks(item);

    var storePillsHtml = offers.length
      ? offers.map(function (of) {
          var priceLabel = of.priceTry > 0 ? ' · ~' + V.formatTry(of.priceTry) : '';
          var stockNote = of.inStock === false ? ' (Tükendi)' : '';
          return '<a class="store-pill" href="' + V.escapeHtml(of.url) + '" target="_blank" rel="noopener">' +
            V.escapeHtml(of.storeName) + priceLabel + stockNote + ' ↗</a>';
        }).join('')
      : '<span style="font-size:0.8rem;color:var(--color-slate-muted);">Bu model şu an takip edilen 3 mağazada listelenmiyor.</span>';

    if (mode === 'full') {
      return (
        '<div style="display:grid;gap:10px;width:100%;">' +
          '<div>' +
            '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-slate-muted);margin-bottom:6px;">Satıldığı Mağazalar (Doğrudan Ürün Sayfası)</div>' +
            '<div class="store-links-row">' + storePillsHtml + '</div>' +
          '</div>' +
          '<div>' +
            '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-slate-muted);margin-bottom:6px;">Topluluk İncelemeleri &amp; Video Testler</div>' +
            '<div class="store-links-row">' +
              reviews.map(function (rv) {
                return '<a class="review-pill" href="' + V.escapeHtml(rv.url) + '" target="_blank" rel="noopener">' + V.escapeHtml(rv.name) + ' ↗</a>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="store-links-row compact">' +
        storePillsHtml +
        '<a class="review-pill" href="' + V.escapeHtml(reviews[0].url) + '" target="_blank" rel="noopener">Revspin ↗</a>' +
        '<a class="review-pill" href="' + V.escapeHtml(reviews[2].url) + '" target="_blank" rel="noopener">YouTube ↗</a>' +
      '</div>'
    );
  }

  return {
    TURKISH_STORES: TURKISH_STORES,
    COMMUNITY_RESOURCES: COMMUNITY_RESOURCES,
    OFFICIAL_BRANDS: OFFICIAL_BRANDS,
    getProductStoreLinks: getProductStoreLinks,
    getProductReviewLinks: getProductReviewLinks,
    renderProductLinksHtml: renderProductLinksHtml
  };
})();
