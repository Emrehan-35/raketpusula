/* ==========================================================================
   RaketPusula — Aranabilir Ekipman Seçici (Searchable Combobox)
   Kombin Kur, Yükseltme Motoru ve VS Arenası için ortak bileşen.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.EquipPicker = (function () {
  var MAX_RENDERED = 75;
  var activeCloseFn = null;

  document.addEventListener('mousedown', function (e) {
    if (activeCloseFn) activeCloseFn(e);
  });

  function normalizeSearch(str) {
    return String(str || '')
      .replace(/İ/g, 'i')
      .replace(/I/g, 'i')
      .replace(/ı/g, 'i')
      .replace(/[Şş]/g, 's')
      .replace(/[Ğğ]/g, 'g')
      .replace(/[Üü]/g, 'u')
      .replace(/[Öö]/g, 'o')
      .replace(/[Çç]/g, 'c')
      .toLowerCase()
      .replace(/\u0307/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function compactSearch(str) {
    return normalizeSearch(str).replace(/[^a-z0-9]/g, '');
  }

  function matchesQuery(item, normQuery, compactQuery) {
    if (!normQuery) return true;
    var hay = normalizeSearch((item.brand || '') + ' ' + (item.name || ''));
    var tokens = normQuery.split(' ');
    var allTokensMatch = tokens.every(function (tk) {
      return hay.indexOf(tk) !== -1;
    });
    if (allTokensMatch) return true;
    if (compactQuery && compactSearch((item.brand || '') + (item.name || '')).indexOf(compactQuery) !== -1) {
      return true;
    }
    return false;
  }

  function toVirtualList(virtualItems) {
    if (!virtualItems) return [];
    if (Array.isArray(virtualItems)) return virtualItems.slice();
    return Object.keys(virtualItems).map(function (k) { return virtualItems[k]; });
  }

  function buildMetaText(item, kind, isVirtual) {
    if (isVirtual) return 'Genel / Hazır Raket';
    if (kind === 'blades') {
      return (item.brand || '') + ' • ' + (item.speedClass || '') + ' • ' + (item.compositionLabel || '');
    }
    return (item.brand || '') + ' • ' + (item.typeLabel || '') + (item.hardnessLabel ? ' • ' + item.hardnessLabel : '');
  }

  function mount(hostEl, cfg) {
    if (!hostEl || !cfg) return;
    var V = window.RaketPusula.Visuals;
    var items = Array.isArray(cfg.items) ? cfg.items : [];
    var virtualList = toVirtualList(cfg.virtualItems);
    var disabledMap = {};
    (cfg.disabledIds || []).forEach(function (id) {
      if (id && id !== cfg.selectedId) disabledMap[id] = true;
    });

    var selectedItem = null;
    if (cfg.selectedId) {
      selectedItem = virtualList.find(function (v) { return v.id === cfg.selectedId; }) ||
                     items.find(function (x) { return x.id === cfg.selectedId; }) || null;
    }

    var inputId = cfg.id || ('ep-inp-' + Math.floor(Math.random() * 100000));
    var placeholder = cfg.placeholder || 'Model veya marka ara...';
    var selectedText = selectedItem ? selectedItem.name : '';

    hostEl.innerHTML =
      '<div class="ep-picker">' +
        '<div class="ep-control">' +
          '<input type="text" class="ep-input' + (selectedItem ? ' has-value' : '') + '" id="' + V.escapeHtml(inputId) + '"' +
            ' autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false"' +
            ' placeholder="' + V.escapeHtml(placeholder) + '"' +
            ' value="' + V.escapeHtml(selectedText) + '">' +
          (selectedItem ? '<button type="button" class="ep-clear" tabindex="-1" aria-label="Seçimi temizle" title="Temizle">×</button>' : '') +
          '<button type="button" class="ep-chevron" tabindex="-1" aria-label="Listeyi aç">▾</button>' +
        '</div>' +
        '<div class="ep-menu" role="listbox"></div>' +
      '</div>';

    var pickerEl = hostEl.querySelector('.ep-picker');
    var inputEl = hostEl.querySelector('.ep-input');
    var clearBtn = hostEl.querySelector('.ep-clear');
    var chevronBtn = hostEl.querySelector('.ep-chevron');
    var menuEl = hostEl.querySelector('.ep-menu');

    var isOpen = false;
    var userHasTyped = false;
    var highlightedIndex = -1;
    var renderedOptions = [];

    function renderMenu(filterText) {
      var normQ = normalizeSearch(filterText);
      var compQ = compactSearch(filterText);

      var virtMatches = virtualList.filter(function (v) { return matchesQuery(v, normQ, compQ); });
      var curatedAll = [];
      var syncedAll = [];
      items.forEach(function (it) {
        if (!matchesQuery(it, normQ, compQ)) return;
        if (it.isNewlySynced) syncedAll.push(it);
        else curatedAll.push(it);
      });

      var totalMatches = virtMatches.length + curatedAll.length + syncedAll.length;
      var curatedCap = normQ ? 60 : 45;
      var curatedShown = curatedAll.slice(0, curatedCap);
      var remainingCap = Math.max(0, MAX_RENDERED - virtMatches.length - curatedShown.length);
      var syncedShown = syncedAll.slice(0, remainingCap);
      var shownCount = virtMatches.length + curatedShown.length + syncedShown.length;

      var html = '';
      renderedOptions = [];

      function pushGroup(title, list, isVirtual) {
        if (!list.length) return;
        html += '<div class="ep-group-label">' + V.escapeHtml(title) + '</div>';
        list.forEach(function (it) {
          var isDisabled = !!disabledMap[it.id];
          var isSelected = cfg.selectedId === it.id;
          var optIdx = renderedOptions.length;
          renderedOptions.push({ id: it.id, disabled: isDisabled });

          var priceHtml = isDisabled
            ? '<span class="ep-opt-badge">Seçili</span>'
            : (it.priceTry > 0 ? '<span class="ep-opt-price">~' + V.formatTry(it.priceTry) + '</span>' : '');

          html +=
            '<button type="button" class="ep-option' + (isSelected ? ' selected' : '') + '"' +
              ' role="option" data-ep-idx="' + optIdx + '" data-ep-id="' + V.escapeHtml(it.id) + '"' +
              (isDisabled ? ' disabled' : '') + '>' +
              '<span class="ep-opt-main">' +
                '<span class="ep-opt-name">' + V.escapeHtml(it.name) + '</span>' +
                '<span class="ep-opt-meta">' + V.escapeHtml(buildMetaText(it, cfg.kind, isVirtual)) + '</span>' +
              '</span>' +
              priceHtml +
            '</button>';
        });
      }

      if (!totalMatches) {
        html = '<div class="ep-empty">“' + V.escapeHtml(filterText) + '” ile eşleşen model bulunamadı.</div>';
      } else {
        pushGroup('Genel / Hazır Raket', virtMatches, true);
        pushGroup('★ Öne Çıkan Modeller (3 Katman)', curatedShown, false);
        pushGroup('Tüm Mağaza Kataloğu', syncedShown, false);

        if (totalMatches > shownCount) {
          html += '<div class="ep-menu-foot">' + totalMatches + ' eşleşmeden ilk ' + shownCount + ' tanesi gösteriliyor — daraltmak için yazmaya devam et.</div>';
        } else {
          html += '<div class="ep-menu-foot">' + totalMatches + ' model listeleniyor</div>';
        }
      }

      menuEl.innerHTML = html;

      // İlk geçerli seçeneği vurgula
      highlightedIndex = -1;
      if (normQ) {
        for (var k = 0; k < renderedOptions.length; k++) {
          if (!renderedOptions[k].disabled) { highlightedIndex = k; break; }
        }
        applyHighlight();
      }
    }

    function applyHighlight() {
      var btns = menuEl.querySelectorAll('.ep-option');
      btns.forEach(function (b, idx) {
        if (idx === highlightedIndex) {
          b.classList.add('highlighted');
          if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
        } else {
          b.classList.remove('highlighted');
        }
      });
    }

    function openMenu(useFilter) {
      if (activeCloseFn && activeCloseFn !== outsideHandler) {
        activeCloseFn(null);
      }
      isOpen = true;
      pickerEl.classList.add('open');
      menuEl.classList.add('open');
      inputEl.setAttribute('aria-expanded', 'true');
      renderMenu(useFilter ? inputEl.value : '');
      activeCloseFn = outsideHandler;
    }

    function closeMenu(restoreValue) {
      if (!isOpen) return;
      isOpen = false;
      userHasTyped = false;
      pickerEl.classList.remove('open');
      menuEl.classList.remove('open');
      inputEl.setAttribute('aria-expanded', 'false');
      if (restoreValue) {
        inputEl.value = selectedText;
      }
      if (activeCloseFn === outsideHandler) {
        activeCloseFn = null;
      }
    }

    function outsideHandler(e) {
      if (!e || !pickerEl.contains(e.target)) {
        closeMenu(true);
      }
    }

    function selectById(id) {
      closeMenu(false);
      if (cfg.onSelect) cfg.onSelect(id);
    }

    inputEl.addEventListener('focus', function () {
      userHasTyped = false;
      if (selectedText) {
        setTimeout(function () {
          try { inputEl.select(); } catch (err) {}
        }, 0);
      }
      openMenu(false);
    });

    inputEl.addEventListener('click', function () {
      if (!isOpen) openMenu(false);
    });

    inputEl.addEventListener('input', function () {
      userHasTyped = true;
      openMenu(true);
    });

    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        inputEl.blur();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen) { openMenu(userHasTyped); return; }
        for (var i = highlightedIndex + 1; i < renderedOptions.length; i++) {
          if (!renderedOptions[i].disabled) { highlightedIndex = i; applyHighlight(); break; }
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) return;
        for (var j = highlightedIndex - 1; j >= 0; j--) {
          if (!renderedOptions[j].disabled) { highlightedIndex = j; applyHighlight(); break; }
        }
        return;
      }
      if (e.key === 'Enter' && isOpen) {
        if (highlightedIndex >= 0 && renderedOptions[highlightedIndex] && !renderedOptions[highlightedIndex].disabled) {
          e.preventDefault();
          selectById(renderedOptions[highlightedIndex].id);
        }
      }
    });

    menuEl.addEventListener('mousedown', function (e) {
      var optBtn = e.target && e.target.closest ? e.target.closest('.ep-option') : null;
      if (!optBtn || optBtn.disabled) return;
      e.preventDefault();
      var id = optBtn.getAttribute('data-ep-id');
      if (id) selectById(id);
    });

    if (clearBtn) {
      clearBtn.addEventListener('mousedown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(false);
        if (cfg.onSelect) cfg.onSelect('');
      });
    }

    if (chevronBtn) {
      chevronBtn.addEventListener('mousedown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (isOpen) {
          closeMenu(true);
        } else {
          inputEl.focus();
          openMenu(false);
        }
      });
    }
  }

  return {
    normalizeSearch: normalizeSearch,
    compactSearch: compactSearch,
    mount: mount
  };
})();
