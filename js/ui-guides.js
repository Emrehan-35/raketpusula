/* ==========================================================================
   RaketPusula — Eğitici Rehberler, Efsaneler & Sözlük Görünümü
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UIGuides = (function () {
  var state = {
    openGuideId: 'blade-classes',
    glossarySearch: ''
  };

  function getDiagramHtml(type) {
    var V = window.RaketPusula.Visuals;
    if (type === 'ply') return '<div class="guide-diagram-wrap">' + V.renderPlyDiagram() + '</div>';
    if (type === 'sponge') return '<div class="guide-diagram-wrap">' + V.renderSpongeDiagram() + '</div>';
    if (type === 'handle') return '<div class="guide-diagram-wrap">' + V.renderHandleDiagram() + '</div>';
    return '';
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var guides = window.RaketPusula.GUIDES || [];
    var myths = window.RaketPusula.MYTHS || [];
    var glossary = window.RaketPusula.GLOSSARY || [];

    var guidesHtml = guides.map(function (g) {
      var isOpen = state.openGuideId === g.id;
      var extraLink = g.id === 'premade-trap'
        ? '<p><a href="#hazir-vs-toplama" class="btn btn-secondary btn-sm">Hazır vs. Toplama Maliyet Karşılaştırıcısını Aç →</a></p>'
        : '';

      return (
        '<article class="guide-accordion' + (isOpen ? ' open' : '') + '">' +
          '<button type="button" class="guide-trigger" data-guide-id="' + V.escapeHtml(g.id) + '" aria-expanded="' + isOpen + '">' +
            '<div>' +
              '<span class="badge badge-amber" style="margin-bottom:6px;">' + V.escapeHtml(g.badge) + '</span>' +
              '<div class="guide-trigger-title">' + V.escapeHtml(g.title) + '</div>' +
              '<div class="guide-trigger-sub">' + V.escapeHtml(g.subtitle) + '</div>' +
            '</div>' +
            '<span class="guide-chevron">' + (isOpen ? '−' : '+') + '</span>' +
          '</button>' +
          '<div class="guide-panel">' +
            '<div class="guide-panel-body">' +
              getDiagramHtml(g.diagramType) +
              g.paragraphs.map(function (p) { return '<p>' + V.escapeHtml(p) + '</p>'; }).join('') +
              extraLink +
              '<div class="guide-takeaway"><strong>' + V.escapeHtml(g.takeaway) + '</strong></div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var mythsHtml = myths.map(function (m) {
      return (
        '<article class="myth-card">' +
          '<div class="myth-bad">✕ Yanlış İnanış: ' + V.escapeHtml(m.myth) + '</div>' +
          '<div class="myth-good"><strong style="color:var(--color-emerald);">✓ Gerçek:</strong> ' + V.escapeHtml(m.truth) + '</div>' +
        '</article>'
      );
    }).join('');

    var q = state.glossarySearch.trim().toLowerCase();
    var filteredGlossary = glossary.filter(function (item) {
      if (!q) return true;
      return item.term.toLowerCase().indexOf(q) !== -1 || item.desc.toLowerCase().indexOf(q) !== -1;
    });

    var glossaryHtml = filteredGlossary.length
      ? filteredGlossary.map(function (item) {
          return (
            '<div class="glossary-item">' +
              '<h4>' + V.escapeHtml(item.term) + '</h4>' +
              '<p>' + V.escapeHtml(item.desc) + '</p>' +
            '</div>'
          );
        }).join('')
      : '<div class="card" style="grid-column:1/-1;">Aramanızla eşleşen terim bulunamadı.</div>';

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Masa Tenisi Ekipman Rehberi &amp; Sözlük</h1>' +
          '<p>Tahta ve lastik seçiminin temel mantığını görselli anlatımlarla 5 dakikada kavra; yanlış efsanelere kanma.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="section-header">' +
          '<span class="section-eyebrow">Temel Dersler</span>' +
          '<h2 class="section-title">Adım Adım Ekipman Okuryazarlığı</h2>' +
        '</div>' +
        '<div class="guides-stack">' + guidesHtml + '</div>' +

        '<div class="section-header" id="guides-myths-sec">' +
          '<span class="section-eyebrow">Efsaneler vs. Gerçekler</span>' +
          '<h2 class="section-title">Salonlarda Doğru Bilinen 6 Yanlış</h2>' +
        '</div>' +
        '<div class="myths-grid">' + mythsHtml + '</div>' +

        '<div class="section-header" id="guides-glossary-sec">' +
          '<span class="section-eyebrow">Hızlı Başvuru</span>' +
          '<h2 class="section-title">Masa Tenisi Terimleri Sözlüğü</h2>' +
        '</div>' +
        '<div class="glossary-search-wrap">' +
          '<input type="search" class="input-control" id="glossary-search" placeholder="Terim ara (ör. ESN, Dwell, Inner, Pütür)..." value="' + V.escapeHtml(state.glossarySearch) + '">' +
        '</div>' +
        '<div class="glossary-grid">' + glossaryHtml + '</div>' +
      '</div>';

    container.querySelectorAll('[data-guide-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var gid = btn.getAttribute('data-guide-id');
        state.openGuideId = state.openGuideId === gid ? null : gid;
        render(container);
      });
    });

    var gSearch = container.querySelector('#glossary-search');
    if (gSearch) {
      gSearch.addEventListener('input', function () {
        state.glossarySearch = gSearch.value;
        render(container);
        var nextInput = container.querySelector('#glossary-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }
  }

  function openTopic(topic) {
    var targetId = null;
    if (topic === 'myths') targetId = 'guides-myths-sec';
    else if (topic === 'glossary') targetId = 'guides-glossary-sec';
    else if (topic) state.openGuideId = topic;

    if (window.location.hash === '#rehber') {
      var root = document.getElementById('app-root');
      if (root) render(root);
    } else {
      window.location.hash = '#rehber';
    }

    if (targetId) {
      setTimeout(function () {
        var el = document.getElementById(targetId);
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  return {
    render: render,
    openTopic: openTopic
  };
})();
