/* ==========================================================================
   RaketPusula — Kayıtlı Raketler, Son Geçmiş ve Paylaşılabilir Raket Linkleri
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.Storage = (function () {
  var SAVED_KEY = 'raketpusula_saved_v1';
  var RECENT_KEY = 'raketpusula_recent_v1';
  var MAX_SAVED = 30;
  var MAX_RECENT = 20;

  function safeRead(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function safeWrite(key, arr) {
    try {
      window.localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {
      // localStorage kapalıysa sessizce geç
    }
  }

  function makeSignature(entry) {
    return [
      entry.bladeId || '',
      entry.fhId || '',
      entry.bhId || '',
      entry.fhThickness || '2.0 mm',
      entry.bhThickness || '2.0 mm',
      entry.handle || 'FL'
    ].join('|');
  }

  function normalizeEntry(entry) {
    var Store = window.RaketPusula.CatalogStore;
    var blade = Store ? Store.getById('blades', entry.bladeId) : null;
    var fh = Store ? Store.getById('rubbers', entry.fhId) : null;
    var bh = Store ? Store.getById('rubbers', entry.bhId) : null;

    return {
      id: entry.id || ('rk_' + Date.now() + '_' + Math.floor(Math.random() * 1000)),
      sig: makeSignature(entry),
      source: entry.source || 'Raketini Tasarla',
      title: entry.title || ((blade ? blade.name : entry.bladeId) + ' + ' + (fh ? fh.name : entry.fhId)),
      bladeId: entry.bladeId,
      bladeName: blade ? blade.name : (entry.bladeName || entry.bladeId),
      fhId: entry.fhId,
      fhName: fh ? fh.name : (entry.fhName || entry.fhId),
      bhId: entry.bhId,
      bhName: bh ? bh.name : (entry.bhName || entry.bhId),
      fhThickness: entry.fhThickness || '2.0 mm',
      bhThickness: entry.bhThickness || '2.0 mm',
      handle: entry.handle || 'FL',
      totalPriceTry: Number(entry.totalPriceTry) || ((blade ? blade.priceTry : 0) + (fh ? fh.priceTry : 0) + (bh ? bh.priceTry : 0)),
      savedAt: entry.savedAt || new Date().toLocaleDateString('tr-TR')
    };
  }

  function getSaved() {
    return safeRead(SAVED_KEY);
  }

  function getRecent() {
    return safeRead(RECENT_KEY);
  }

  function updateNavBadge() {
    var count = getSaved().length;
    var badge1 = document.getElementById('nav-rackets-count');
    var badge2 = document.getElementById('mobile-rackets-count');
    if (badge1) badge1.textContent = String(count);
    if (badge2) badge2.textContent = String(count);
  }

  function saveRacket(entry) {
    var item = normalizeEntry(entry);
    var list = getSaved();
    var existingIdx = list.findIndex(function (x) { return x.sig === item.sig; });
    if (existingIdx !== -1) {
      list.splice(existingIdx, 1);
    }
    list.unshift(item);
    if (list.length > MAX_SAVED) list = list.slice(0, MAX_SAVED);
    safeWrite(SAVED_KEY, list);
    updateNavBadge();
    if (window.RaketPusula.App) {
      window.RaketPusula.App.showToast('Raket “Raketlerim” listesine kaydedildi!');
    }
    return item;
  }

  function recordRecent(entry) {
    if (!entry || !entry.bladeId || !entry.fhId || !entry.bhId) return;
    var item = normalizeEntry(entry);
    var list = getRecent();
    list = list.filter(function (x) { return x.sig !== item.sig; });
    list.unshift(item);
    if (list.length > MAX_RECENT) list = list.slice(0, MAX_RECENT);
    safeWrite(RECENT_KEY, list);
  }

  function removeSaved(id) {
    var list = getSaved().filter(function (x) { return x.id !== id; });
    safeWrite(SAVED_KEY, list);
    updateNavBadge();
  }

  function clearRecent() {
    safeWrite(RECENT_KEY, []);
  }

  function buildShareUrl(entry) {
    var base = window.location.href.split('#')[0];
    var params = [
      'b=' + encodeURIComponent(entry.bladeId || ''),
      'fh=' + encodeURIComponent(entry.fhId || ''),
      'bh=' + encodeURIComponent(entry.bhId || ''),
      'ft=' + encodeURIComponent(entry.fhThickness || '2.0 mm'),
      'bt=' + encodeURIComponent(entry.bhThickness || '2.0 mm'),
      'h=' + encodeURIComponent(entry.handle || 'FL')
    ].join('&');
    return base + '#kombin?' + params;
  }

  function parseHashParams(hashStr) {
    var h = String(hashStr || '');
    var qIdx = h.indexOf('?');
    if (qIdx === -1) return null;
    var query = h.slice(qIdx + 1);
    var out = {};
    query.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq === -1) return;
      var k = decodeURIComponent(pair.slice(0, eq));
      var v = decodeURIComponent(pair.slice(eq + 1));
      out[k] = v;
    });
    return out.b ? out : null;
  }

  var _activeModalTab = 'saved';

  function renderModalContent(tab) {
    _activeModalTab = tab || _activeModalTab || 'saved';
    var V = window.RaketPusula.Visuals;
    var saved = getSaved();
    var recent = getRecent();
    var list = _activeModalTab === 'saved' ? saved : recent;

    var cardsHtml = list.length
      ? list.map(function (it) {
          return (
            '<article class="saved-racket-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
                '<div>' +
                  '<span class="badge badge-amber">' + V.escapeHtml(it.source) + '</span>' +
                  '<span style="font-size:0.78rem;color:var(--color-slate-muted);margin-left:8px;">' + V.escapeHtml(it.savedAt) + '</span>' +
                  '<h4 style="margin-top:6px;font-size:1.02rem;">' + V.escapeHtml(it.bladeName) + '</h4>' +
                  '<div style="font-size:0.85rem;color:var(--color-slate-muted);margin-top:2px;">' +
                    '<strong>FH:</strong> ' + V.escapeHtml(it.fhName) + ' (' + V.escapeHtml(it.fhThickness) + ') • ' +
                    '<strong>BH:</strong> ' + V.escapeHtml(it.bhName) + ' (' + V.escapeHtml(it.bhThickness) + ') • ' +
                    '<strong>Sap:</strong> ' + V.escapeHtml(it.handle) +
                  '</div>' +
                '</div>' +
                '<span class="mono" style="font-weight:800;color:var(--color-navy);white-space:nowrap;">~' + V.formatTry(it.totalPriceTry) + '</span>' +
              '</div>' +
              '<div class="saved-racket-actions">' +
                '<button type="button" class="btn btn-primary btn-sm" data-restore-id="' + V.escapeHtml(it.id) + '">Raketini Tasarla’da Aç →</button>' +
                '<button type="button" class="btn btn-secondary btn-sm" data-link-id="' + V.escapeHtml(it.id) + '">🔗 Linki Kopyala</button>' +
                (_activeModalTab === 'recent'
                  ? '<button type="button" class="btn btn-ghost btn-sm" data-pin-id="' + V.escapeHtml(it.id) + '">★ Kaydet</button>'
                  : '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-crimson);" data-del-id="' + V.escapeHtml(it.id) + '">Sil</button>') +
              '</div>' +
            '</article>'
          );
        }).join('')
      : '<div class="card" style="text-align:center;color:var(--color-slate-muted);">' +
          (_activeModalTab === 'saved'
            ? 'Henüz kaydettiğin bir raket yok. Sihirbaz, Yükseltme veya Raketini Tasarla ekranından <strong>“Raketimi Kaydet”</strong> butonuna basarak buraya ekleyebilirsin.'
            : 'Henüz son bakılan bir raket geçmişi oluşmadı.') +
        '</div>';

    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<h2>Raketlerim &amp; Son Geçmiş</h2>' +
          '<p style="font-size:0.86rem;color:var(--color-slate-muted);margin-top:4px;">Kaydettiğin veya önerilen tüm raketleri tek tıkla geri açabilir ya da kalıcı linkini paylaşabilirsin.</p>' +
        '</div>' +
        '<button type="button" class="modal-close" data-modal-close aria-label="Kapat">×</button>' +
      '</div>' +
      '<div class="catalog-tabs" style="margin-bottom:16px;">' +
        '<button type="button" class="tab-btn' + (_activeModalTab === 'saved' ? ' active' : '') + '" data-rk-tab="saved">★ Kayıtlı Raketlerim (' + saved.length + ')</button>' +
        '<button type="button" class="tab-btn' + (_activeModalTab === 'recent' ? ' active' : '') + '" data-rk-tab="recent">🕒 Son Geçmiş (' + recent.length + ')</button>' +
      '</div>' +
      '<div style="display:grid;gap:12px;">' + cardsHtml + '</div>' +
      (_activeModalTab === 'recent' && recent.length
        ? '<div style="margin-top:14px;text-align:right;"><button type="button" class="btn btn-ghost btn-sm" id="rk-clear-recent">Geçmişi Temizle</button></div>'
        : '');

    window.RaketPusula.App.openModal(html);

    var root = document.getElementById('modal-root');
    if (!root) return;

    root.querySelectorAll('[data-rk-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderModalContent(btn.getAttribute('data-rk-tab'));
      });
    });

    root.querySelectorAll('[data-restore-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-restore-id');
        var found = list.find(function (x) { return x.id === id; });
        if (found && window.RaketPusula.UICombo) {
          window.RaketPusula.App.closeModal();
          window.RaketPusula.UICombo.loadCombo(found);
        }
      });
    });

    root.querySelectorAll('[data-link-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-link-id');
        var found = list.find(function (x) { return x.id === id; });
        if (found && window.RaketPusula.App) {
          window.RaketPusula.App.copyText(buildShareUrl(found));
        }
      });
    });

    root.querySelectorAll('[data-pin-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-pin-id');
        var found = list.find(function (x) { return x.id === id; });
        if (found) {
          saveRacket(found);
          renderModalContent('recent');
        }
      });
    });

    root.querySelectorAll('[data-del-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeSaved(btn.getAttribute('data-del-id'));
        renderModalContent('saved');
      });
    });

    var clearBtn = root.querySelector('#rk-clear-recent');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        clearRecent();
        renderModalContent('recent');
      });
    }
  }

  function openRacketsModal(defaultTab) {
    renderModalContent(defaultTab || 'saved');
  }

  return {
    saveRacket: saveRacket,
    recordRecent: recordRecent,
    getSaved: getSaved,
    getRecent: getRecent,
    removeSaved: removeSaved,
    clearRecent: clearRecent,
    buildShareUrl: buildShareUrl,
    parseHashParams: parseHashParams,
    updateNavBadge: updateNavBadge,
    openRacketsModal: openRacketsModal
  };
})();
