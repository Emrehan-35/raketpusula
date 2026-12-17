/* ==========================================================================
   RaketPusula — Ana Sayfa (Tüm Seviyeler İçin Ekipman Platformu + Rehber Vitrin)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIHome = (function () {
  function render(container) {
    var status = window.RaketPusula.CatalogStore
      ? window.RaketPusula.CatalogStore.getSyncStatus()
      : { bladeCount: 26, rubberCount: 34, brandCount: 15, lastUpdated: null };
    var guidesCount = (window.RaketPusula.GUIDES || []).length;

    container.innerHTML =
      '<section class="hero">' +
        '<svg class="hero-court-bg" viewBox="0 0 1200 480" preserveAspectRatio="none" aria-hidden="true">' +
          '<rect x="40" y="30" width="1120" height="420" fill="none" stroke="#FFFFFF" stroke-width="2"/>' +
          '<line x1="600" y1="30" x2="600" y2="450" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="10 8"/>' +
          '<line x1="40" y1="240" x2="1160" y2="240" stroke="#FFFFFF" stroke-width="1.5"/>' +
        '</svg>' +
        '<div class="container">' +
          '<div style="max-width:820px;position:relative;z-index:1;">' +
            '<span class="hero-pill">🏓 Türkiye’nin Ortak Masa Tenisi Ekipman Platformu</span>' +
            '<h1>Seviyene ve Oyun Tarzına <span class="highlight">En Doğru</span> Masa Tenisi Raketini Seç</h1>' +
            '<p class="hero-desc">İster yeni başlıyor ol ister aktif turnuva oyuncusu: oyun tarzına göre sıfırdan raket seç, elindeki raketi akıllıca yükselt veya modelleri resmi veriler, forum/Revspin puanları ve antrenör notlarıyla kafa kafaya kıyasla.</p>' +
          '</div>' +

          '<div class="pillar-grid" style="position:relative;z-index:1;">' +
            '<a href="#raket-sec" class="pillar-card mission-1">' +
              '<span class="badge badge-emerald">Misyon 01 • Tüm Seviyeler</span>' +
              '<h3>Bana Uygun Raketi Seç</h3>' +
              '<p>Yeni başlayandan ileri seviye turnuva oyuncusuna: 6 soruda seviyene, oyun tarzına ve bütçene tam oturan tahta + lastik reçeteni al.</p>' +
              '<span class="btn btn-primary btn-sm" style="align-self:flex-start;">Raket Sihirbazını Başlat →</span>' +
            '</a>' +

            '<a href="#yukselt" class="pillar-card mission-2">' +
              '<span class="badge badge-amber">Misyon 02 • Gelişim &amp; Geçiş</span>' +
              '<h3>Raketimi Yükseltiyorum</h3>' +
              '<p>Elinde bir tahta veya raket var ama daha fazla spin, hız, kontrol ya da hafiflik istiyorsun. Mevcut raketine göre nokta atışı yükseltme önerisi gör.</p>' +
              '<span class="btn btn-navy btn-sm" style="align-self:flex-start;">Yükseltme Motorunu Aç →</span>' +
            '</a>' +

            '<a href="#karsilastir" class="pillar-card mission-3">' +
              '<span class="badge badge-sky">Misyon 03 • Kararsızım (VS)</span>' +
              '<h3>Modelleri Derin Kıyasla</h3>' +
              '<p>Ekipmandan anlıyorsun ama 2–4 tahta veya lastik arasında kararsızsın. Resmi verileri, Revspin/forum puanlarını ve antrenör notlarını yan yana gör.</p>' +
              '<span class="btn btn-secondary btn-sm" style="align-self:flex-start;">VS Arenasına Gir →</span>' +
            '</a>' +
          '</div>' +

          '<div class="stats-strip">' +
            '<div class="stat-box"><strong>' + status.bladeCount + '</strong><span>Tahta Modeli</span></div>' +
            '<div class="stat-box"><strong>' + status.rubberCount + '</strong><span>Düz, Pütür &amp; Anti Lastik</span></div>' +
            '<div class="stat-box"><strong>' + status.brandCount + '+</strong><span>Dünya Markası</span></div>' +
            '<div class="stat-box"><strong>3 Katman</strong><span>Resmi + Forum + Antrenör</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section guide-spotlight-section">' +
        '<div class="container">' +
          '<div class="guide-spotlight-header">' +
            '<div>' +
              '<span class="section-eyebrow">Öne Çıkan • Ekipman Okuryazarlığı</span>' +
              '<h2 class="section-title">Ekipman Seçmeden Önce 5 Dakikada Temelleri Kavra</h2>' +
              '<p class="section-subtitle">Ağaç vs. karbon kesit çizimleri, sünger kalınlıkları, salonlarda doğru bilinen 6 yanlış ve aranabilir masa tenisi terimleri sözlüğü tek yerde.</p>' +
            '</div>' +
            '<a href="#rehber" class="btn btn-navy">📚 Rehber &amp; Sözlüğü Aç →</a>' +
          '</div>' +

          '<div class="guide-spotlight-grid">' +
            '<button type="button" class="guide-spotlight-card" data-open-guide="blade-classes">' +
              '<span class="badge badge-amber">Kesit Diyagramlı</span>' +
              '<h3>Tahta Sınıfları &amp; Katmanlar</h3>' +
              '<p>5 katman ağaç, Inner karbon ve Outer karbonun top hissi ve hız farkını görselle öğren.</p>' +
              '<span class="guide-spot-cta">Rehberde Aç →</span>' +
            '</button>' +

            '<button type="button" class="guide-spotlight-card" data-open-guide="sponge-thickness">' +
              '<span class="badge badge-sky">Teknik Ayar</span>' +
              '<h3>Sünger Kalınlığı &amp; Sertlik</h3>' +
              '<p>1.5 mm, 1.8 mm, 2.0 mm ve Max farkı neden tüm oyunu değiştirir?</p>' +
              '<span class="guide-spot-cta">Rehberde Aç →</span>' +
            '</button>' +

            '<button type="button" class="guide-spotlight-card" data-open-guide="myths">' +
              '<span class="badge badge-crimson">6 Yanlış İnanış</span>' +
              '<h3>Doğru Bilinen Efsaneler</h3>' +
              '<p>“En hızlı karbonu almalıyım” ve “5 yıldız” tuzaklarının gerçek teknik karşılıkları.</p>' +
              '<span class="guide-spot-cta">Efsanelere Bak →</span>' +
            '</button>' +

            '<button type="button" class="guide-spotlight-card" data-open-guide="glossary">' +
              '<span class="badge badge-emerald">20+ Terim</span>' +
              '<h3>Ekipman Terimleri Sözlüğü</h3>' +
              '<p>ESN, Dwell Time, Throw Angle, OX, Limba/Koto ve FL/ST/AN terimlerini anında ara.</p>' +
              '<span class="guide-spot-cta">Sözlüğe Git →</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="container">' +
          '<div class="section-header">' +
            '<span class="section-eyebrow">Neden RaketPusula?</span>' +
            '<h2 class="section-title">Her Önerinin Arkasında 3 Güvenilir Bilgi Katmanı</h2>' +
            '<p class="section-subtitle">Yalnızca katalog yazılarındaki abartılı rakamlara değil, gerçek saha verilerine ve oyuncuların uzun dönem tecrübelerine dayanır.</p>' +
          '</div>' +
          '<div class="layers-strip">' +
            '<article class="layer-info-card">' +
              '<span class="badge badge-navy">Katman 1</span>' +
              '<h3>Resmi Üretici Verileri</h3>' +
              '<p>Katman ağaç türleri (Limba, Koto, Ayous, Hinoki), ALC/Inner karbon mimarisi, sünger sertliği (°), ağırlık ve kalınlık verileri.</p>' +
            '</article>' +
            '<article class="layer-info-card">' +
              '<span class="badge badge-amber">Katman 2</span>' +
              '<h3>Revspin &amp; Forum Konsensüsü</h3>' +
              '<p>Dünya çapındaki Revspin puan ortalamaları ile masatenisi.org Türk topluluğunun gerçek dayanıklılık, çıkış açısı ve his yorumları.</p>' +
            '</article>' +
            '<article class="layer-info-card">' +
              '<span class="badge badge-emerald">Katman 3</span>' +
              '<h3>Antrenör &amp; Kombinasyon Notları</h3>' +
              '<p>Her modelin hangi tahta/lastikle en iyi eşleştiği, kimlere uygun olmadığı ve bir sonraki adımda nasıl yükseltileceği bilgisi.</p>' +
            '</article>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="container">' +
          '<div class="section-header">' +
            '<span class="section-eyebrow">Tüm Araçlar</span>' +
            '<h2 class="section-title">Atölye, Katalog, Mağazalar ve Maliyet Analizi</h2>' +
          '</div>' +
          '<div class="modules-grid">' +
            '<a href="#kombin" class="module-card">' +
              '<span class="module-icon">04</span>' +
              '<h3>Raketini Tasarla (1 Tahta + 2 Lastik)</h3>' +
              '<p>İstediğin tahtayı, forehand ve backhand lastiklerini gerçek sünger kalınlıklarıyla seç; uyum puanını, artılarını ve eksilerini hemen test et.</p>' +
              '<span class="badge badge-amber">Raketini Tasarla →</span>' +
            '</a>' +
            '<a href="#katalog" class="module-card">' +
              '<span class="module-icon">05</span>' +
              '<h3>Tüm Ekipman Kataloğu</h3>' +
              '<p>Tahtalar, Düz Lastikler, Kısa Tırtıllar, Uzun Tırtıllar ve Anti-Spin kategorilerinde ' + status.bladeCount + ' tahta ve ' + status.rubberCount + ' lastiği filtrele ve incele.</p>' +
              '<span class="badge badge-sky">Kataloğu İncele →</span>' +
            '</a>' +
            '<a href="#kaynaklar" class="module-card">' +
              '<span class="module-icon">06</span>' +
              '<h3>Güvenilir Mağazalar &amp; Kaynaklar</h3>' +
              '<p>Masatenisi.com, Deta Spor (masatenisi-market.com) ve Spin Spor bağlantılarıyla birlikte forumlar, Revspin, ITTF, TMTF ve 15 üretici sitesine ulaş.</p>' +
              '<span class="badge badge-emerald">Mağazalar &amp; Linkler →</span>' +
            '</a>' +
            '<a href="#hazir-vs-toplama" class="module-card">' +
              '<span class="module-icon">07</span>' +
              '<h3>Hazır Raket vs. Toplama Karşılaştırıcı</h3>' +
              '<p>Aynı bütçeyle alınan hazır raket ile toplama raketin performansını ve 3 yıllık gerçek maliyetini yan yana gör; ' + guidesCount + ' derslik rehberi incele.</p>' +
              '<span class="badge badge-slate">Karşılaştırıcıyı Aç →</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</section>';

    container.querySelectorAll('[data-open-guide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.RaketPusula.UIGuides && window.RaketPusula.UIGuides.openTopic) {
          window.RaketPusula.UIGuides.openTopic(btn.getAttribute('data-open-guide'));
        } else {
          window.location.hash = '#rehber';
        }
      });
    });
  }

  return { render: render };
})();
