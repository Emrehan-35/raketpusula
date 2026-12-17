/* ==========================================================================
   RaketPusula — SVG Görseller ve Ortak Render Yardımcıları
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.Visuals = (function () {
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTry(amount) {
    var n = Math.round(Number(amount) || 0);
    return n.toLocaleString('tr-TR') + ' ₺';
  }

  function renderLogoSvg() {
    return (
      '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect width="36" height="36" rx="10" fill="#0F1E36"/>' +
        '<ellipse cx="17" cy="14" rx="8.5" ry="9.5" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.4"/>' +
        '<path d="M14.5 22.8L12.5 31H21.5L19.5 22.8" fill="#D9A76A"/>' +
        '<polygon points="17,8 20.5,14.5 17,13.2 13.5,14.5" fill="#F97316"/>' +
        '<circle cx="26.5" cy="9.5" r="3" fill="#FFFFFF" stroke="#F97316" stroke-width="1.4"/>' +
      '</svg>'
    );
  }

  function renderMetricBars(metrics) {
    var rows = [];
    if (typeof metrics.speed === 'number') rows.push({ key: 'speed', label: 'Hız', val: metrics.speed });
    if (typeof metrics.spin === 'number') rows.push({ key: 'spin', label: 'Spin', val: metrics.spin });
    if (typeof metrics.control === 'number') rows.push({ key: 'control', label: 'Kontrol', val: metrics.control });
    if (typeof metrics.feel === 'number') rows.push({ key: 'feel', label: 'Top Hissi', val: metrics.feel });
    return (
      '<div class="metrics-list">' +
      rows.map(function (r) {
        var clamped = Math.max(0, Math.min(100, Math.round(r.val || 0)));
        return (
          '<div class="metric-row">' +
            '<span class="metric-label">' + r.label + '</span>' +
            '<div class="metric-track"><div class="metric-fill ' + r.key + '" style="width:' + clamped + '%"></div></div>' +
            '<span class="metric-val">' + clamped + '</span>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function renderRacketBlueprint(combo, handleType) {
    var blade = combo.blade;
    var isCarbon = blade.composition === 'inner_carbon' || blade.composition === 'outer_carbon';
    var isInner = blade.composition === 'inner_carbon';
    var isSevenWood = blade.composition === '7_wood';

    // Sap silüeti seçilen sap tipine göre çizilir
    var handlePath = 'M 74 166 L 68 232 Q 68 238 75 238 L 105 238 Q 112 238 112 232 L 106 166 Z'; // FL
    var handleLabel = 'FL (Konkav Sap)';
    if (handleType === 'ST') {
      handlePath = 'M 75 166 L 75 235 Q 75 238 79 238 L 101 238 Q 105 238 105 235 L 105 166 Z';
      handleLabel = 'ST (Düz Sap)';
    } else if (handleType === 'AN') {
      handlePath = 'M 75 166 Q 68 198 76 218 L 71 234 Q 71 238 76 238 L 104 238 Q 109 238 109 234 L 104 218 Q 112 198 105 166 Z';
      handleLabel = 'AN (Anatomik Sap)';
    } else if (handleType === 'PEN') {
      handlePath = 'M 73 166 L 70 218 Q 70 223 76 223 L 104 223 Q 110 223 110 218 L 107 166 Z';
      handleLabel = 'PEN (Kalem Tutuşu)';
    }

    // Katman kesit şeridi (sağ tarafta tahta kesiti)
    var plyCount = Number(blade.plies) || (isSevenWood || isCarbon ? 7 : 5);
    var layerRects = '';
    var totalBladeW = 58;
    var startX = 204;
    var layerW = plyCount === 1 ? totalBladeW : Math.max(4, Math.floor(totalBladeW / plyCount));
    var fhIsOx = /ox/i.test(combo.fhThickness || '');
    var bhIsOx = /ox/i.test(combo.bhThickness || '');

    for (var i = 0; i < plyCount; i++) {
      var fill = (i % 2 === 0) ? '#D9A76A' : '#B47B44';
      if (isCarbon && plyCount === 5 && (i === 1 || i === 3)) fill = '#0284C7';
      else if (isCarbon && plyCount >= 7 && isInner && (i === 2 || i === plyCount - 3)) fill = '#0284C7';
      else if (isCarbon && plyCount >= 7 && !isInner && (i === 1 || i === plyCount - 2)) fill = '#0284C7';
      var w = plyCount === 1 ? totalBladeW : Math.max(3, layerW - 1);
      layerRects += '<rect x="' + (startX + i * layerW) + '" y="58" width="' + w + '" height="90" fill="' + fill + '" rx="1"/>';
    }

    var plyLegend = '';
    if (isCarbon && plyCount === 5) plyLegend = '3 Ağaç + 2 Karbon';
    else if (isCarbon && isInner) plyLegend = '5 Ağaç + 2 İç Karbon';
    else if (isCarbon && !isInner) plyLegend = '5 Ağaç + 2 Dış Karbon';
    else if (plyCount === 1) plyLegend = '1 Katman Tek Parça Hinoki';
    else plyLegend = plyCount + ' Katman Doğal Ağaç';

    var fhShort = combo.fh.name.length > 19 ? combo.fh.name.slice(0, 18) + '…' : combo.fh.name;
    var bhShort = combo.bh.name.length > 19 ? combo.bh.name.slice(0, 18) + '…' : combo.bh.name;
    var bhStartX = startX + (plyCount === 1 ? totalBladeW : plyCount * layerW) + 2;

    return (
      '<svg viewBox="0 0 280 255" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Önerilen raket teknik şeması">' +
        '<rect width="280" height="255" rx="12" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        '<text x="16" y="24" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#0F1E36">RAKET KESİTİ &amp; YÜZEY ŞEMASI</text>' +

        // Sap ve tahta başı
        '<path d="' + handlePath + '" fill="#D9A76A" stroke="#92400E" stroke-width="1.5"/>' +
        '<path d="M 73 166 L 107 166" stroke="#0F1E36" stroke-width="3"/>' +
        // Kafa (Kırmızı FH yüzeyi)
        '<ellipse cx="90" cy="100" rx="56" ry="68" fill="#DC2626" stroke="#0F1E36" stroke-width="2"/>' +
        '<ellipse cx="90" cy="100" rx="50" ry="62" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="4 3"/>' +
        '<text x="90" y="92" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="800" fill="#FFFFFF">FOREHAND</text>' +
        '<text x="90" y="108" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#FEE2E2">' + escapeHtml(combo.fhThickness) + '</text>' +
        '<text x="90" y="124" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" fill="#FFFFFF">(Siyah BH: ' + escapeHtml(combo.bhThickness) + ')</text>' +

        // Sağ panel: katman kesiti
        '<text x="180" y="48" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#64748B">KATMAN KESİTİ</text>' +
        // FH üst lastik + sünger
        '<rect x="' + (fhIsOx ? 195 : 184) + '" y="58" width="6" height="90" fill="#DC2626" rx="1"/>' +
        (fhIsOx ? '' : '<rect x="191" y="58" width="10" height="90" fill="#FDBA74" rx="1"/>') +
        // Tahta katmanları
        layerRects +
        // BH sünger + üst lastik
        (bhIsOx
          ? '<rect x="' + bhStartX + '" y="58" width="6" height="90" fill="#0F1E36" rx="1"/>'
          : '<rect x="' + bhStartX + '" y="58" width="9" height="90" fill="#CBD5E1" rx="1"/>' +
            '<rect x="' + (bhStartX + 10) + '" y="58" width="6" height="90" fill="#0F1E36" rx="1"/>') +

        // Açıklamalar
        '<circle cx="186" cy="172" r="4" fill="#DC2626"/>' +
        '<text x="195" y="175" font-family="Inter, sans-serif" font-size="9.5" fill="#1E293B">FH: ' + escapeHtml(fhShort) + '</text>' +
        '<circle cx="186" cy="190" r="4" fill="#0F1E36"/>' +
        '<text x="195" y="193" font-family="Inter, sans-serif" font-size="9.5" fill="#1E293B">BH: ' + escapeHtml(bhShort) + '</text>' +
        '<circle cx="186" cy="208" r="4" fill="' + (isCarbon ? '#0284C7' : '#B47B44') + '"/>' +
        '<text x="195" y="211" font-family="Inter, sans-serif" font-size="9.5" fill="#1E293B">' + escapeHtml(plyLegend) + '</text>' +

        '<text x="186" y="236" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#0F1E36">' + escapeHtml(handleLabel) + '</text>' +
      '</svg>'
    );
  }

  function renderPlyDiagram() {
    return (
      '<svg viewBox="0 0 640 165" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="5 katman ağaç, inner karbon ve outer karbon kesit karşılaştırması">' +
        '<rect width="640" height="165" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        // 1. 5 Katman Ağaç
        '<text x="20" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">1) 5 Katman Doğal Ağaç</text>' +
        '<rect x="20" y="38" width="175" height="10" fill="#D9A76A"/>' +
        '<rect x="20" y="50" width="175" height="10" fill="#B47B44"/>' +
        '<rect x="20" y="62" width="175" height="18" fill="#E5C08D"/>' +
        '<rect x="20" y="82" width="175" height="10" fill="#B47B44"/>' +
        '<rect x="20" y="94" width="175" height="10" fill="#D9A76A"/>' +
        '<text x="20" y="126" font-family="Inter, sans-serif" font-size="11" fill="#059669" font-weight="600">Yüksek top tutma ve his</text>' +
        '<text x="20" y="143" font-family="Inter, sans-serif" font-size="10.5" fill="#64748B">Başlangıç &amp; gelişim için ideal</text>' +

        // 2. Inner Karbon
        '<text x="230" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">2) Inner Karbon (İçte)</text>' +
        '<rect x="230" y="38" width="175" height="9" fill="#D9A76A"/>' +
        '<rect x="230" y="49" width="175" height="9" fill="#B47B44"/>' +
        '<rect x="230" y="60" width="175" height="5" fill="#0284C7"/>' +
        '<rect x="230" y="67" width="175" height="16" fill="#E5C08D"/>' +
        '<rect x="230" y="85" width="175" height="5" fill="#0284C7"/>' +
        '<rect x="230" y="92" width="175" height="9" fill="#B47B44"/>' +
        '<rect x="230" y="103" width="175" height="9" fill="#D9A76A"/>' +
        '<text x="230" y="129" font-family="Inter, sans-serif" font-size="11" fill="#0284C7" font-weight="600">Yavaşta ağaç, sertte karbon</text>' +
        '<text x="230" y="145" font-family="Inter, sans-serif" font-size="10.5" fill="#64748B">Orta-ileri spin oyuncuları</text>' +

        // 3. Outer Karbon
        '<text x="440" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">3) Outer Karbon (Dışta)</text>' +
        '<rect x="440" y="38" width="175" height="8" fill="#D9A76A"/>' +
        '<rect x="440" y="48" width="175" height="6" fill="#0284C7"/>' +
        '<rect x="440" y="56" width="175" height="9" fill="#B47B44"/>' +
        '<rect x="440" y="67" width="175" height="16" fill="#E5C08D"/>' +
        '<rect x="440" y="85" width="175" height="9" fill="#B47B44"/>' +
        '<rect x="440" y="96" width="175" height="6" fill="#0284C7"/>' +
        '<rect x="440" y="104" width="175" height="8" fill="#D9A76A"/>' +
        '<text x="440" y="129" font-family="Inter, sans-serif" font-size="11" fill="#DC2626" font-weight="600">Maksimum hız, az esneme</text>' +
        '<text x="440" y="145" font-family="Inter, sans-serif" font-size="10.5" fill="#64748B">Sadece ileri seviye için</text>' +
      '</svg>'
    );
  }

  function renderSpongeDiagram() {
    var items = [
      { label: '1.5 mm', h: 16, note: 'Maks. Kontrol / Savunma', color: '#059669' },
      { label: '1.8 mm', h: 24, note: 'Başlangıç &amp; Allround', color: '#0284C7' },
      { label: '2.0 mm', h: 32, note: 'Dengeli Spin / Gelişim', color: '#F97316' },
      { label: 'Max (2.2)', h: 40, note: 'En Yüksek Hız / Yay', color: '#DC2626' }
    ];
    var cols = items.map(function (it, idx) {
      var x = 26 + idx * 150;
      var yBase = 104 - it.h;
      return (
        '<rect x="' + x + '" y="' + (yBase - 8) + '" width="110" height="8" rx="2" fill="#0F1E36"/>' +
        '<rect x="' + x + '" y="' + yBase + '" width="110" height="' + it.h + '" rx="2" fill="#FDBA74" stroke="#EA580C"/>' +
        '<rect x="' + x + '" y="104" width="110" height="10" rx="2" fill="#D9A76A"/>' +
        '<text x="' + (x + 55) + '" y="26" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#0F1E36">' + it.label + '</text>' +
        '<text x="' + (x + 55) + '" y="136" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" font-weight="600" fill="' + it.color + '">' + it.note + '</text>'
      );
    }).join('');
    return (
      '<svg viewBox="0 0 640 155" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sünger kalınlığı karşılaştırma şeması">' +
        '<rect width="640" height="155" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        cols +
      '</svg>'
    );
  }

  function renderHandleDiagram() {
    return (
      '<svg viewBox="0 0 640 155" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FL, ST, AN ve Penhold sap şekilleri">' +
        '<rect width="640" height="155" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        // FL
        '<path d="M 65 24 L 58 95 L 92 95 L 85 24 Z" fill="#D9A76A" stroke="#92400E" stroke-width="1.5"/>' +
        '<text x="75" y="118" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">FL (Konkav)</text>' +
        '<text x="75" y="135" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#64748B">Uca doğru geniş</text>' +

        // ST
        '<rect x="217" y="24" width="26" height="71" rx="3" fill="#D9A76A" stroke="#92400E" stroke-width="1.5"/>' +
        '<text x="230" y="118" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">ST (Düz)</text>' +
        '<text x="230" y="135" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#64748B">Bilek dönüşü rahat</text>' +

        // AN
        '<path d="M 374 24 Q 363 54 375 74 L 369 95 L 401 95 L 395 74 Q 407 54 396 24 Z" fill="#D9A76A" stroke="#92400E" stroke-width="1.5"/>' +
        '<text x="385" y="118" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">AN (Anatomik)</text>' +
        '<text x="385" y="135" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#64748B">Avuç içi kavisli</text>' +

        // PEN
        '<path d="M 526 24 L 522 76 L 560 76 L 556 24 Z" fill="#D9A76A" stroke="#92400E" stroke-width="1.5"/>' +
        '<text x="541" y="118" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F1E36">PEN (Kalem)</text>' +
        '<text x="541" y="135" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#64748B">Kısa kalem tutuşu</text>' +
      '</svg>'
    );
  }

  return {
    escapeHtml: escapeHtml,
    formatTry: formatTry,
    renderLogoSvg: renderLogoSvg,
    renderMetricBars: renderMetricBars,
    renderRacketBlueprint: renderRacketBlueprint,
    renderPlyDiagram: renderPlyDiagram,
    renderSpongeDiagram: renderSpongeDiagram,
    renderHandleDiagram: renderHandleDiagram
  };
})();
