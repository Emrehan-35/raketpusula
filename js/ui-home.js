/* ==========================================================================
   RaketPusula — Ana Sayfa (Sade, Minimalist Giriş & 4 Ana Kart)
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIHome = (function () {
  function render(container) {
    var status = window.RaketPusula.CatalogStore
      ? window.RaketPusula.CatalogStore.getSyncStatus()
      : { bladeCount: 70, rubberCount: 90, brandCount: 22 };

    container.innerHTML =
      '<section class="hero">' +
        '<div class="container">' +
          '<div style="max-width:740px;">' +
            '<h1>Oyun Tarzına <span class="highlight">En Doğru</span> Masa Tenisi Raketini Seç</h1>' +
            '<p class="hero-desc">Seviyene göre raket seç, mevcut raketini yükselt, modelleri kıyasla veya ekipman temellerini öğren.</p>' +
          '</div>' +

          '<div class="pillar-grid">' +
            '<a href="#raket-sec" class="pillar-card mission-1">' +
              '<h3>Raketini Seç</h3>' +
              '<p>6 soruda seviyene ve bütçene uygun tahta + lastik önerisi al.</p>' +
              '<span class="pillar-cta">Başla →</span>' +
            '</a>' +

            '<a href="#yukselt" class="pillar-card mission-2">' +
              '<h3>Raketini Yükselt</h3>' +
              '<p>Mevcut raketini gir, hedeflerine göre en doğru geçişi gör.</p>' +
              '<span class="pillar-cta">Yükselt →</span>' +
            '</a>' +

            '<a href="#karsilastir" class="pillar-card mission-3">' +
              '<h3>VS Karşılaştır</h3>' +
              '<p>2–4 tahta veya lastiği verilerle yan yana kıyasla.</p>' +
              '<span class="pillar-cta">Kıyasla →</span>' +
            '</a>' +

            '<a href="#rehber" class="pillar-card mission-4">' +
              '<h3>Raketler Hakkında Her Şey</h3>' +
              '<p>Ağaç vs. karbon, sünger kalınlığı, sap tipleri, efsaneler ve sözlük.</p>' +
              '<span class="pillar-cta">Rehberi Aç →</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="container">' +
          '<div class="home-tools-grid">' +
            '<a href="#kombin" class="module-card">' +
              '<h3>Raketini Tasarla</h3>' +
              '<p>1 tahta ve 2 lastiği seçip uyum puanını test et.</p>' +
              '<span class="pillar-cta">Atölyeyi Aç →</span>' +
            '</a>' +
            '<a href="#katalog" class="module-card">' +
              '<h3>Ekipman Kataloğu</h3>' +
              '<p>' + status.bladeCount + ' tahta ve ' + status.rubberCount + ' lastiği filtrele.</p>' +
              '<span class="pillar-cta">Kataloğa Git →</span>' +
            '</a>' +
            '<a href="#kaynaklar" class="module-card">' +
              '<h3>Mağazalar &amp; Kaynaklar</h3>' +
              '<p>Masatenisi.com, Deta Spor, Spin Spor ve forumlar.</p>' +
              '<span class="pillar-cta">İncele →</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  return { render: render };
})();
