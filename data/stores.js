/* ==========================================================================
   RaketPusula — Türkiye Masa Tenisi Mağazaları, Topluluklar & Resmi Kaynaklar
   Tüm mağaza ve forum bağlantıları doğrudan kendi arama sayfalarını açar.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.Stores = (function () {
  var TURKISH_STORES = [
    {
      id: 'masatenisi_com',
      name: 'Masatenisi.com',
      shortName: 'masatenisi.com',
      domain: 'masatenisi.com',
      url: 'https://www.masatenisi.com',
      city: 'İstanbul',
      badge: 'Ana Canlı Katalog',
      desc: 'Türkiye’nin en geniş tahta, lastik ve salon ekipmanı stoğuna sahip mağazası. RaketPusula kataloğu ile günlük senkronize edilir.',
      highlights: ['Ücretsiz raket montajı seçeneği', '15+ dünya markası', 'Geniş stok çeşitliliği'],
      searchBuilder: function (q) {
        return 'https://www.masatenisi.com/Arama?1&kelime=' + encodeURIComponent(q);
      }
    },
    {
      id: 'masatenisci',
      name: 'Masatenisci.com',
      shortName: 'Masatenisci',
      domain: 'masatenisci.com',
      url: 'https://www.masatenisci.com',
      city: 'Türkiye Geneli',
      badge: 'Çoklu Marka',
      desc: 'Butterfly, Tibhar, Xiom, Stiga, Andro ve Joola markalarında dönemsel kampanyalar ve taksit/ödeme kolaylıkları sunan e-ticaret sitesi.',
      highlights: ['Popüler Avrupa & Japon markaları', 'Kampanyalı setler', 'Online sipariş'],
      searchBuilder: function (q) {
        return 'https://www.masatenisci.com/Arama?1&kelime=' + encodeURIComponent(q);
      }
    },
    {
      id: 'masatenisi_market',
      name: 'Masatenisi-Market.com',
      shortName: 'Masatenisi-Market',
      domain: 'masatenisi-market.com',
      url: 'https://www.masatenisi-market.com',
      city: 'Türkiye Geneli',
      badge: 'Geniş Stok',
      desc: 'Başlangıçtan profesyonel seviyeye geniş tahta, lastik, kombin raket ve salon malzemesi çeşitliliği sunan masa tenisi mağazası.',
      highlights: ['Zengin tahta & lastik kataloğu', 'Kombin raket seçenekleri', 'Hızlı kargo'],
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
      highlights: ['Orijinal Butterfly güvencesi', 'Çoklu marka yelpazesi', 'Kadıköy merkez'],
      searchBuilder: function (q) {
        return 'https://spinspor.com.tr/Arama?1&kelime=' + encodeURIComponent(q);
      }
    },
    {
      id: 'masatenisim',
      name: 'Masatenisim.com (Adil Spor)',
      shortName: 'Masatenisim',
      domain: 'masatenisim.com',
      url: 'https://www.masatenisim.com',
      city: 'İstanbul (Ataşehir)',
      badge: 'Gewo / Sanwei / Nittaku',
      desc: 'Adil Spor güvencesiyle Gewo, Sanwei, Nittaku, Donic ve Stiga ürünlerini sunan, ücretsiz yapıştırma desteği veren ihtisas mağazası.',
      highlights: ['Gewo & Sanwei distribütörü', 'Ücretsiz montaj desteği', 'Ataşehir merkez'],
      searchBuilder: function (q) {
        return 'https://www.masatenisim.com/arama?q=' + encodeURIComponent(q);
      }
    },
    {
      id: 'masatenisionline',
      name: 'MasatenisiOnline (Loop Spor)',
      shortName: 'Loop / Online',
      domain: 'masatenisionline.com',
      url: 'https://www.masatenisionline.com',
      city: 'İstanbul (Şişli)',
      badge: 'Yasaka / Hanno',
      desc: 'Millî sporcu Davit Kumru tarafından kurulan, Yasaka ve Hanno başta olmak üzere birçok markayı hızlı kargo ile sunan mağaza.',
      highlights: ['Yasaka & Hanno odak', 'Hızlı kargo', 'Şişli merkez'],
      searchBuilder: function (q) {
        return 'https://www.masatenisionline.com/arama?q=' + encodeURIComponent(q);
      }
    },
    {
      id: 'hazerspor',
      name: 'Hazer Spor',
      shortName: 'Hazer Spor',
      domain: 'hazerspor.com',
      url: 'https://www.hazerspor.com',
      city: 'Ankara',
      badge: 'Kulüp & Salon',
      desc: 'Ankara merkezli masa tenisi kulübü ve ekipman tedarikçisi; tahta ve lastiklerin yanında masa, top ve kulüp malzemeleri sunar.',
      highlights: ['Ankara merkezli tedarik', 'Masa & salon ekipmanları', 'Turnuva merkezi'],
      searchBuilder: function (q) {
        return 'https://www.hazerspor.com/arama?q=' + encodeURIComponent(q);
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
        return 'https://revspin.net/search/?q=' + encodeURIComponent(q);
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

  function getStoreSearchUrl(storeId, query) {
    var store = TURKISH_STORES.find(function (s) { return s.id === storeId; });
    if (!store) return 'https://www.masatenisi.com/Arama?1&kelime=' + encodeURIComponent(query || '');
    return store.searchBuilder(query || '');
  }

  function getProductStoreLinks(item) {
    var name = item && item.name ? item.name : '';
    var directMt = item && item.masatenisiUrl && item.masatenisiUrl.indexOf('/ara?q=') === -1 && item.masatenisiUrl.indexOf('/Arama?') === -1
      ? item.masatenisiUrl
      : 'https://www.masatenisi.com/Arama?1&kelime=' + encodeURIComponent(name);

    return TURKISH_STORES.map(function (st) {
      return {
        id: st.id,
        name: st.shortName,
        url: st.id === 'masatenisi_com' ? directMt : st.searchBuilder(name)
      };
    });
  }

  function getProductReviewLinks(item) {
    var name = item && item.name ? item.name : '';
    return [
      {
        id: 'revspin',
        name: 'Revspin Yorumları',
        url: 'https://revspin.net/search/?q=' + encodeURIComponent(name)
      },
      {
        id: 'forum',
        name: 'masatenisi.org Forum',
        url: 'https://www.masatenisi.org/forums/search/?q=' + encodeURIComponent(name)
      },
      {
        id: 'youtube',
        name: 'YouTube Test',
        url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' table tennis review')
      }
    ];
  }

  function renderProductLinksHtml(item, mode) {
    var V = window.RaketPusula.Visuals;
    var stores = getProductStoreLinks(item);
    var reviews = getProductReviewLinks(item);

    if (mode === 'full') {
      return (
        '<div style="display:grid;gap:10px;width:100%;">' +
          '<div>' +
            '<div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-slate-muted);margin-bottom:6px;">Türkiye Mağazalarında Fiyat / Stok Ara (Doğrudan Site)</div>' +
            '<div class="store-links-row">' +
              stores.map(function (s) {
                return '<a class="store-pill" href="' + V.escapeHtml(s.url) + '" target="_blank" rel="noopener">' + V.escapeHtml(s.name) + ' ↗</a>';
              }).join('') +
            '</div>' +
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

    var compactStores = stores.slice(0, 5);
    var compactReviews = [reviews[0], reviews[2]];
    return (
      '<div class="store-links-row compact">' +
        compactStores.map(function (s) {
          return '<a class="store-pill" href="' + V.escapeHtml(s.url) + '" target="_blank" rel="noopener">' + V.escapeHtml(s.name) + ' ↗</a>';
        }).join('') +
        compactReviews.map(function (rv) {
          return '<a class="review-pill" href="' + V.escapeHtml(rv.url) + '" target="_blank" rel="noopener">' + V.escapeHtml(rv.name === 'Revspin Yorumları' ? 'Revspin' : 'YouTube') + ' ↗</a>';
        }).join('') +
      '</div>'
    );
  }

  return {
    TURKISH_STORES: TURKISH_STORES,
    COMMUNITY_RESOURCES: COMMUNITY_RESOURCES,
    OFFICIAL_BRANDS: OFFICIAL_BRANDS,
    getStoreSearchUrl: getStoreSearchUrl,
    getProductStoreLinks: getProductStoreLinks,
    getProductReviewLinks: getProductReviewLinks,
    renderProductLinksHtml: renderProductLinksHtml
  };
})();
