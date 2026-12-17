/* ==========================================================================
   RaketPusula — Masa Tenisi Ekipman Kataloğu
   5 Kategori + Sayfalama (48'erli) + Detaylı İnceleme / Mağaza Teklifleri
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.UICatalog = (function () {
  var PAGE_STEP = 48;

  var state = {
    category: 'blades', // 'blades' | 'smooth' | 'short_pips' | 'long_pips' | 'anti'
    search: '',
    brand: 'all',
    level: 'all',
    subFilter: 'all',
    sort: 'curated_first',
    onlyCurated: false,
    visibleLimit: PAGE_STEP,
    compareIds: [],
    compareType: 'blades'
  };

  var LEVEL_BADGES = {
    beginner: 'Başlangıç',
    developing: 'Gelişen',
    intermediate: 'Orta',
    advanced: 'İleri'
  };

  function isBladeCat(cat) {
    return cat === 'blades';
  }

  function getCategoryItems(cat) {
    var Store = window.RaketPusula.CatalogStore;
    if (cat === 'blades') return Store.getBlades();
    var rubbers = Store.getRubbers();
    if (cat === 'smooth') {
      return rubbers.filter(function (r) {
        return r.type === 'classic' || r.type === 'esn' || r.type === 'chinese_tacky' || r.type === 'hybrid';
      });
    }
    return rubbers.filter(function (r) { return r.type === cat; });
  }

  function filterAndSort(items) {
    var Picker = window.RaketPusula.EquipPicker;
    var q = Picker ? Picker.normalizeSearch(state.search) : state.search.trim().toLowerCase();
    var qComp = Picker ? Picker.compactSearch(state.search) : '';
    var filtered = items.filter(function (item) {
      if (state.onlyCurated && item.isNewlySynced) return false;
      if (q) {
        var hay = Picker
          ? Picker.normalizeSearch(item.name + ' ' + item.brand + ' ' + item.summary)
          : (item.name + ' ' + item.brand + ' ' + item.summary).toLowerCase();
        var tokens = q.split(' ');
        var tokMatch = tokens.every(function (tk) { return hay.indexOf(tk) !== -1; });
        var compMatch = qComp && Picker && Picker.compactSearch(item.brand + item.name).indexOf(qComp) !== -1;
        if (!tokMatch && !compMatch) return false;
      }
      if (state.brand !== 'all' && item.brand !== state.brand) return false;
      if (state.level !== 'all' && item.level.indexOf(state.level) === -1) return false;

      if (state.subFilter !== 'all') {
        if (state.category === 'blades' && item.speedClass !== state.subFilter) return false;
        if (state.category === 'smooth' && item.type !== state.subFilter) return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (state.sort === 'curated_first') {
        if (!!a.isNewlySynced !== !!b.isNewlySynced) return a.isNewlySynced ? 1 : -1;
        return (a.priceTry || 0) - (b.priceTry || 0);
      }
      if (state.sort === 'price_asc') return (a.priceTry || 0) - (b.priceTry || 0);
      if (state.sort === 'price_desc') return (b.priceTry || 0) - (a.priceTry || 0);
      if (state.sort === 'control_desc') return (b.control || 0) - (a.control || 0);
      if (state.sort === 'speed_desc') return (b.speed || 0) - (a.speed || 0);
      return 0;
    });

    return filtered;
  }

  function render(container) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var syncStatus = Store.getSyncStatus();

    var catPool = getCategoryItems(state.category);
    var items = filterAndSort(catPool);
    var visibleItems = items.slice(0, state.visibleLimit);
    var brands = Store.getAllBrands('all');

    var brandOptions = '<option value="all">Tüm Markalar (' + brands.length + ')</option>' +
      brands.map(function (b) {
        return '<option value="' + V.escapeHtml(b) + '"' + (state.brand === b ? ' selected' : '') + '>' + V.escapeHtml(b) + '</option>';
      }).join('');

    var subOptions = state.category === 'blades'
      ? '<option value="all">Tüm Hız Sınıfları</option>' +
        '<option value="DEF"' + (state.subFilter === 'DEF' ? ' selected' : '') + '>DEF (Savunma)</option>' +
        '<option value="ALL"' + (state.subFilter === 'ALL' ? ' selected' : '') + '>ALL (Kontrol)</option>' +
        '<option value="ALL+"' + (state.subFilter === 'ALL+' ? ' selected' : '') + '>ALL+ (Dengeli)</option>' +
        '<option value="OFF-"' + (state.subFilter === 'OFF-' ? ' selected' : '') + '>OFF- (Kontrollü Hücum)</option>' +
        '<option value="OFF"' + (state.subFilter === 'OFF' ? ' selected' : '') + '>OFF (Hücum)</option>' +
        '<option value="OFF+"' + (state.subFilter === 'OFF+' ? ' selected' : '') + '>OFF+ (Pro Hızlı)</option>'
      : (state.category === 'smooth'
        ? '<option value="all">Tüm Düz Lastikler</option>' +
          '<option value="classic"' + (state.subFilter === 'classic' ? ' selected' : '') + '>Klasik Başlangıç</option>' +
          '<option value="esn"' + (state.subFilter === 'esn' ? ' selected' : '') + '>Alman/Japon ESN</option>' +
          '<option value="chinese_tacky"' + (state.subFilter === 'chinese_tacky' ? ' selected' : '') + '>Çin Yapışkan</option>' +
          '<option value="hybrid"' + (state.subFilter === 'hybrid' ? ' selected' : '') + '>Hibrit</option>'
        : '<option value="all">Tüm Alt Modeller</option>');

    var curCompareType = isBladeCat(state.category) ? 'blades' : 'rubbers';

    var cardsHtml = visibleItems.length
      ? visibleItems.map(function (item) {
          var isCompared = state.compareType === curCompareType && state.compareIds.indexOf(item.id) !== -1;
          var primaryTag = isBladeCat(state.category) ? item.speedClass : item.typeLabel;
          var secondaryTag = isBladeCat(state.category) ? item.compositionLabel : item.hardnessLabel;
          var sourceBadge = item.isNewlySynced
            ? '<span class="badge badge-sky">Mağaza Kataloğu</span>'
            : '<span class="badge badge-emerald">★ 3 Katman</span>';
          var stockTag = item.inStock === false ? ' <span class="badge badge-crimson">Tükendi</span>' : '';
          var metricsObj = isBladeCat(state.category)
            ? { speed: item.speed, control: item.control, feel: item.feel }
            : { speed: item.speed, spin: item.spin, control: item.control };

          return (
            '<article class="equip-card' + (isCompared ? ' compared' : '') + '">' +
              '<div class="equip-card-top">' +
                '<div>' +
                  '<div class="equip-brand">' + V.escapeHtml(item.brand) + '</div>' +
                  '<h3 class="equip-name">' + V.escapeHtml(item.name) + '</h3>' +
                '</div>' +
                '<span class="equip-price">' + (item.priceTry > 0 ? '~' + V.formatTry(item.priceTry) : 'Mağazada Gör') + '</span>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                '<span class="badge badge-navy">' + V.escapeHtml(primaryTag) + '</span>' +
                '<span class="badge badge-slate">' + V.escapeHtml(secondaryTag) + '</span>' +
                sourceBadge + stockTag +
              '</div>' +
              '<p class="equip-summary">' + V.escapeHtml(item.summary) + '</p>' +
              V.renderMetricBars(metricsObj) +
              '<div class="equip-actions">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-detail-id="' + V.escapeHtml(item.id) + '">İncele</button>' +
                '<button type="button" class="btn ' + (isCompared ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-compare-id="' + V.escapeHtml(item.id) + '">' +
                  (isCompared ? '✓ VS Seçili' : '+ VS’ye Ekle') +
                '</button>' +
              '</div>' +
            '</article>'
          );
        }).join('')
      : '<div class="card" style="grid-column:1/-1;text-align:center;"><h3>Eşleşen ekipman bulunamadı</h3><p style="margin-top:6px;color:var(--color-slate-muted);">Filtreleri temizleyip tekrar deneyebilirsin.</p></div>';

    var remaining = items.length - visibleItems.length;
    var paginationHtml = remaining > 0
      ? '<div style="margin-top:28px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" id="cat-load-more">Daha Fazla Göster (+' + Math.min(PAGE_STEP, remaining) + ')</button>' +
          '<button type="button" class="btn btn-secondary" id="cat-show-all">Tümünü Göster (' + items.length + ')</button>' +
        '</div>'
      : '';

    var syncText = syncStatus.lastUpdated
      ? 'Son katalog güncellemesi: <strong>' + V.escapeHtml(syncStatus.lastUpdated) + '</strong> • Toplam <strong>' + syncStatus.bladeCount + ' tahta</strong> ve <strong>' + syncStatus.rubberCount + ' lastik</strong>'
      : 'Toplam <strong>' + syncStatus.bladeCount + ' tahta</strong> ve <strong>' + syncStatus.rubberCount + ' lastik</strong> listeleniyor';

    container.innerHTML =
      '<div class="page-banner">' +
        '<div class="container">' +
          '<h1>Masa Tenisi Ekipman Kataloğu</h1>' +
          '<p>Tüm tahta, düz lastik, pütür ve anti-spin modellerini 5 kategoride incele; derin analizli modelleri veya tüm kataloğu filtreleyip VS Arenasında kıyasla.</p>' +
        '</div>' +
      '</div>' +

      '<div class="container">' +
        '<div class="sync-banner">' +
          '<span>🔄 ' + syncText + '</span>' +
          '<a class="btn-store" href="#kombin">Kendi Kombinini Kur →</a>' +
        '</div>' +

        '<div class="catalog-tabs" role="tablist" style="flex-wrap:wrap;">' +
          '<button type="button" class="tab-btn' + (state.category === 'blades' ? ' active' : '') + '" data-cat-tab="blades">Tahtalar (' + getCategoryItems('blades').length + ')</button>' +
          '<button type="button" class="tab-btn' + (state.category === 'smooth' ? ' active' : '') + '" data-cat-tab="smooth">Düz Lastikler (' + getCategoryItems('smooth').length + ')</button>' +
          '<button type="button" class="tab-btn' + (state.category === 'short_pips' ? ' active' : '') + '" data-cat-tab="short_pips">Kısa Tırtıl (' + getCategoryItems('short_pips').length + ')</button>' +
          '<button type="button" class="tab-btn' + (state.category === 'long_pips' ? ' active' : '') + '" data-cat-tab="long_pips">Uzun Tırtıl (' + getCategoryItems('long_pips').length + ')</button>' +
          '<button type="button" class="tab-btn' + (state.category === 'anti' ? ' active' : '') + '" data-cat-tab="anti">Anti-Spin (' + getCategoryItems('anti').length + ')</button>' +
        '</div>' +

        '<div class="filter-bar">' +
          '<input type="search" class="input-control" id="cat-search" placeholder="Model veya marka ara..." value="' + V.escapeHtml(state.search) + '">' +
          '<select class="select-control" id="cat-brand">' + brandOptions + '</select>' +
          '<select class="select-control" id="cat-level">' +
            '<option value="all">Tüm Seviyeler</option>' +
            '<option value="beginner"' + (state.level === 'beginner' ? ' selected' : '') + '>Yeni Başlayan</option>' +
            '<option value="developing"' + (state.level === 'developing' ? ' selected' : '') + '>Gelişen</option>' +
            '<option value="intermediate"' + (state.level === 'intermediate' ? ' selected' : '') + '>Orta Seviye</option>' +
            '<option value="advanced"' + (state.level === 'advanced' ? ' selected' : '') + '>İleri / Turnuva</option>' +
          '</select>' +
          '<select class="select-control" id="cat-sub">' + subOptions + '</select>' +
          '<select class="select-control" id="cat-sort">' +
            '<option value="curated_first"' + (state.sort === 'curated_first' ? ' selected' : '') + '>Önce Detaylı İncelemeler</option>' +
            '<option value="price_asc"' + (state.sort === 'price_asc' ? ' selected' : '') + '>Fiyat: Artan</option>' +
            '<option value="price_desc"' + (state.sort === 'price_desc' ? ' selected' : '') + '>Fiyat: Azalan</option>' +
            '<option value="control_desc"' + (state.sort === 'control_desc' ? ' selected' : '') + '>Kontrol: En Yüksek</option>' +
            '<option value="speed_desc"' + (state.sort === 'speed_desc' ? ' selected' : '') + '>Hız: En Yüksek</option>' +
          '</select>' +
        '</div>' +

        '<div class="catalog-meta-row" style="flex-wrap:wrap;gap:10px;">' +
          '<span><strong>' + items.length + '</strong> üründen <strong>' + visibleItems.length + '</strong> tanesi gösteriliyor</span>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<button type="button" class="goal-chip' + (state.onlyCurated ? ' active' : '') + '" id="cat-curated-toggle">★ Sadece 3 Katman İncelemeliler</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="cat-reset">Filtreleri Sıfırla</button>' +
          '</div>' +
        '</div>' +

        '<div class="catalog-grid">' + cardsHtml + '</div>' +
        paginationHtml +
      '</div>';

    bindEvents(container, items.length);
    renderCompareTray();
  }

  function bindEvents(container, totalCount) {
    container.querySelectorAll('[data-cat-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.getAttribute('data-cat-tab');
        state.subFilter = 'all';
        state.visibleLimit = PAGE_STEP;
        render(container);
      });
    });

    var searchEl = container.querySelector('#cat-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        state.search = searchEl.value;
        state.visibleLimit = PAGE_STEP;
        render(container);
        var nextInput = container.querySelector('#cat-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    var brandEl = container.querySelector('#cat-brand');
    if (brandEl) brandEl.addEventListener('change', function () { state.brand = brandEl.value; state.visibleLimit = PAGE_STEP; render(container); });

    var levelEl = container.querySelector('#cat-level');
    if (levelEl) levelEl.addEventListener('change', function () { state.level = levelEl.value; state.visibleLimit = PAGE_STEP; render(container); });

    var subEl = container.querySelector('#cat-sub');
    if (subEl) subEl.addEventListener('change', function () { state.subFilter = subEl.value; state.visibleLimit = PAGE_STEP; render(container); });

    var sortEl = container.querySelector('#cat-sort');
    if (sortEl) sortEl.addEventListener('change', function () { state.sort = sortEl.value; state.visibleLimit = PAGE_STEP; render(container); });

    var curToggle = container.querySelector('#cat-curated-toggle');
    if (curToggle) {
      curToggle.addEventListener('click', function () {
        state.onlyCurated = !state.onlyCurated;
        state.visibleLimit = PAGE_STEP;
        render(container);
      });
    }

    var resetEl = container.querySelector('#cat-reset');
    if (resetEl) {
      resetEl.addEventListener('click', function () {
        state.search = '';
        state.brand = 'all';
        state.level = 'all';
        state.subFilter = 'all';
        state.sort = 'curated_first';
        state.onlyCurated = false;
        state.visibleLimit = PAGE_STEP;
        render(container);
      });
    }

    var moreBtn = container.querySelector('#cat-load-more');
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.visibleLimit += PAGE_STEP;
        render(container);
      });
    }

    var allBtn = container.querySelector('#cat-show-all');
    if (allBtn) {
      allBtn.addEventListener('click', function () {
        state.visibleLimit = totalCount;
        render(container);
      });
    }

    container.querySelectorAll('[data-detail-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDetailModal(isBladeCat(state.category) ? 'blade' : 'rubber', btn.getAttribute('data-detail-id'));
      });
    });

    container.querySelectorAll('[data-compare-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleCompare(btn.getAttribute('data-compare-id'), container);
      });
    });
  }

  function toggleCompare(id, container) {
    var targetType = isBladeCat(state.category) ? 'blades' : 'rubbers';
    if (state.compareType !== targetType) {
      state.compareType = targetType;
      state.compareIds = [];
    }
    var idx = state.compareIds.indexOf(id);
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 4) {
        window.RaketPusula.App.showToast('Aynı anda en fazla 4 ekipmanı VS Arenasına gönderebilirsin.');
        return;
      }
      state.compareIds.push(id);
    }
    render(container);
  }

  function renderCompareTray() {
    var tray = document.getElementById('compare-tray');
    if (!tray) return;
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;

    if (!state.compareIds.length) {
      tray.classList.remove('visible');
      tray.innerHTML = '';
      return;
    }

    var pool = state.compareType === 'blades' ? Store.getBlades() : Store.getRubbers();
    var selected = state.compareIds.map(function (id) {
      return pool.find(function (x) { return x.id === id; });
    }).filter(Boolean);

    tray.classList.add('visible');
    tray.innerHTML =
      '<div class="compare-tray-items">' +
        '<span style="font-size:0.85rem;font-weight:700;color:#FDBA74;">VS Sepeti (' + selected.length + '/4):</span>' +
        selected.map(function (item) {
          return '<span class="compare-chip">' + V.escapeHtml(item.name) +
            '<button type="button" data-remove-compare="' + V.escapeHtml(item.id) + '" aria-label="Kaldır">×</button></span>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-shrink:0;">' +
        '<button type="button" class="btn btn-ghost btn-sm" style="color:#CBD5E1;" id="tray-clear">Temizle</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="tray-open"' + (selected.length < 2 ? ' disabled' : '') + '>VS Arenasında Kıyasla →</button>' +
      '</div>';

    tray.querySelectorAll('[data-remove-compare]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rid = btn.getAttribute('data-remove-compare');
        state.compareIds = state.compareIds.filter(function (x) { return x !== rid; });
        var root = document.getElementById('app-root');
        if (window.location.hash === '#katalog' && root) render(root);
        else renderCompareTray();
      });
    });

    var clearBtn = tray.querySelector('#tray-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.compareIds = [];
        var root = document.getElementById('app-root');
        if (window.location.hash === '#katalog' && root) render(root);
        else renderCompareTray();
      });
    }

    var openBtn = tray.querySelector('#tray-open');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        if (window.RaketPusula.UICompare) {
          window.RaketPusula.UICompare.openWith(state.compareType, state.compareIds.slice());
        }
      });
    }
  }

  function openDetailModal(kind, id) {
    var V = window.RaketPusula.Visuals;
    var Store = window.RaketPusula.CatalogStore;
    var isBlade = kind === 'blade' || kind === 'blades';
    var item = Store.getById(isBlade ? 'blades' : 'rubbers', id);
    if (!item) return;

    var off = item.officialSpecs || {};
    var comm = item.communityRatings || {};

    var availList = !isBlade && Store.getAvailableThicknesses ? Store.getAvailableThicknesses(item) : [];
    var specsRows = isBlade
      ? '<div class="recipe-row"><span>Sınıf</span><strong>' + V.escapeHtml(item.speedClass) + '</strong></div>' +
        '<div class="recipe-row"><span>Katman Yapısı</span><strong>' + V.escapeHtml((item.plies || 5) + ' Katman • ' + item.compositionLabel) + '</strong></div>' +
        '<div class="recipe-row"><span>Katman Ağacı</span><strong>' + V.escapeHtml(off.plyWood || item.compositionLabel) + '</strong></div>' +
        '<div class="recipe-row"><span>Ağırlık / Kalınlık</span><strong>~' + item.weightG + ' g / ' + item.thicknessMm + ' mm</strong></div>' +
        '<div class="recipe-row"><span>Kafa Boyutu / Menşei</span><strong>' + V.escapeHtml(off.bladeSize || '-') + ' • ' + V.escapeHtml(off.origin || '-') + '</strong></div>' +
        '<div class="recipe-row"><span>Sap Seçenekleri</span><strong>' + V.escapeHtml(item.handles.join(', ')) + '</strong></div>'
      : '<div class="recipe-row"><span>Lastik Türü</span><strong>' + V.escapeHtml(item.typeLabel) + '</strong></div>' +
        '<div class="recipe-row"><span>Teknoloji / Menşei</span><strong>' + V.escapeHtml(off.technology || '-') + ' (' + V.escapeHtml(off.origin || '-') + ')</strong></div>' +
        '<div class="recipe-row"><span>Sertlik</span><strong>' + V.escapeHtml(item.hardnessLabel) + (item.hardnessDeg ? ' (' + item.hardnessDeg + '°)' : '') + '</strong></div>' +
        '<div class="recipe-row"><span>Çıkış Açısı (Throw)</span><strong>' + V.escapeHtml(item.throwAngle) + '</strong></div>' +
        '<div class="recipe-row"><span>Üretilen Süngerler</span><strong>' + V.escapeHtml(availList.join(' / ')) + '</strong></div>' +
        '<div class="recipe-row"><span>Önerilen Sünger</span><strong>Başlangıç: ' + V.escapeHtml(item.recommendedThickness.beginner) + ' / Orta: ' + V.escapeHtml(item.recommendedThickness.intermediate) + '</strong></div>';

    var levelsHtml = item.level.map(function (lv) {
      return '<span class="badge badge-sky">' + V.escapeHtml(LEVEL_BADGES[lv] || lv) + '</span>';
    }).join(' ');

    var metricsObj = isBlade
      ? { speed: item.speed, control: item.control, feel: item.feel }
      : { speed: item.speed, spin: item.spin, control: item.control };

    var pairKind = isBlade ? 'rubbers' : 'blades';
    var pairedButtons = (item.pairedWith || []).map(function (pid) {
      var target = Store.getById(pairKind, pid);
      if (!target) return '';
      return '<button type="button" class="pairing-chip-btn" data-modal-pair-kind="' + (isBlade ? 'rubber' : 'blade') + '" data-modal-pair-id="' + V.escapeHtml(target.id) + '">' +
        V.escapeHtml(target.name) + ' (~' + target.priceTry + ' ₺)</button>';
    }).join('');

    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<span class="equip-brand">' + V.escapeHtml(item.brand) + '</span>' +
          '<h2 style="margin-top:2px;">' + V.escapeHtml(item.name) + '</h2>' +
          '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">' + levelsHtml + '</div>' +
        '</div>' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Kapat">×</button>' +
      '</div>' +
      '<p style="color:var(--color-slate-deep);margin-bottom:16px;">' + V.escapeHtml(item.summary) + '</p>' +

      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:16px;">' +
        '<div class="card" style="padding:16px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><strong>1. Resmi Üretici Verileri</strong><span class="mono" style="font-weight:800;color:var(--color-navy);">' + (item.priceTry > 0 ? '~' + V.formatTry(item.priceTry) : 'Mağazada Gör') + '</span></div>' +
          '<div class="recipe-list">' + specsRows + '</div>' +
        '</div>' +
        '<div class="card" style="padding:16px;">' +
          '<strong style="display:block;margin-bottom:10px;">2. Performans &amp; Revspin/Forum Özeti</strong>' +
          V.renderMetricBars(metricsObj) +
          '<p style="margin-top:12px;font-size:0.86rem;color:var(--color-slate-deep);background:var(--color-bg-canvas);padding:10px;border-radius:8px;border:1px solid var(--color-border);">' +
            ((comm.reviewVolume || 0) > 0
              ? '<strong>Topluluk Özeti (' + comm.reviewVolume + '+ yorum):</strong> '
              : '<strong>Teknik Profil Notu:</strong> ') +
            V.escapeHtml(comm.forumConsensus || item.bestFor) +
          '</p>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="padding:16px;margin-bottom:16px;background:var(--color-emerald-soft);border-color:var(--color-emerald-border);">' +
        '<strong style="color:var(--color-emerald);">3. Antrenör Notu &amp; Önerilen Eşleşmeler</strong>' +
        '<p style="margin-top:6px;font-size:0.9rem;color:#065F46;">' + V.escapeHtml(item.coachNote || item.bestFor) + '</p>' +
        (pairedButtons ? '<div class="pairing-chips" style="margin-top:10px;">' + pairedButtons + '</div>' : '') +
      '</div>' +

      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-top:12px;border-top:1px solid var(--color-border);">' +
        (window.RaketPusula.Stores ? window.RaketPusula.Stores.renderProductLinksHtml(item, 'full') : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-left:auto;">' +
          '<button type="button" class="btn btn-navy btn-sm" id="modal-upgrade-btn">Bundan Yükseltme Planla →</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="modal-vs-btn">VS Arenasında Kıyasla</button>' +
        '</div>' +
      '</div>';

    window.RaketPusula.App.openModal(html);

    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.querySelectorAll('[data-modal-pair-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDetailModal(btn.getAttribute('data-modal-pair-kind'), btn.getAttribute('data-modal-pair-id'));
      });
    });

    var upgBtn = modalRoot.querySelector('#modal-upgrade-btn');
    if (upgBtn) {
      upgBtn.addEventListener('click', function () {
        window.RaketPusula.App.closeModal();
        if (window.RaketPusula.UIUpgrade) window.RaketPusula.UIUpgrade.setInitialEquipment(isBlade ? 'blades' : 'rubbers', item.id);
      });
    }

    var vsBtn = modalRoot.querySelector('#modal-vs-btn');
    if (vsBtn) {
      vsBtn.addEventListener('click', function () {
        window.RaketPusula.App.closeModal();
        if (window.RaketPusula.UICompare) {
          window.RaketPusula.UICompare.openWith(isBlade ? 'blades' : 'rubbers', [item.id]);
        }
      });
    }
  }

  return {
    render: render,
    openDetailModal: openDetailModal,
    renderCompareTray: renderCompareTray
  };
})();
