/* ==========================================================================
   RaketPusula — Uygulama Yönlendiricisi (Hash Router), Modal & Toast
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.App = (function () {
  var ROUTES = {
    '#anasayfa': function () { return window.RaketPusula.UIHome; },
    '#raket-sec': function () { return window.RaketPusula.UIWizard; },
    '#ilk-raket': function () { return window.RaketPusula.UIWizard; },
    '#sihirbaz': function () { return window.RaketPusula.UIWizard; },
    '#yukselt': function () { return window.RaketPusula.UIUpgrade; },
    '#karsilastir': function () { return window.RaketPusula.UICompare; },
    '#kombin': function () { return window.RaketPusula.UICombo; },
    '#tasarla': function () { return window.RaketPusula.UICombo; },
    '#katalog': function () { return window.RaketPusula.UICatalog; },
    '#kaynaklar': function () { return window.RaketPusula.UIResources; },
    '#rehber': function () { return window.RaketPusula.UIGuides; },
    '#hazir-vs-toplama': function () { return window.RaketPusula.UIPremade; }
  };

  function getRoute() {
    var raw = window.location.hash || '#anasayfa';
    var h = raw.split('?')[0];
    return ROUTES[h] ? h : '#anasayfa';
  }

  function updateActiveNav(route) {
    var normalized = route;
    if (route === '#ilk-raket' || route === '#sihirbaz') normalized = '#raket-sec';
    else if (route === '#tasarla') normalized = '#kombin';
    document.querySelectorAll('[data-nav-route]').forEach(function (link) {
      var target = link.getAttribute('data-nav-route');
      if (target === normalized) link.classList.add('active');
      else link.classList.remove('active');
    });
  }

  function renderCurrentRoute() {
    var route = getRoute();
    var root = document.getElementById('app-root');
    if (!root) return;

    var moduleGetter = ROUTES[route];
    var mod = moduleGetter ? moduleGetter() : null;
    if (mod && mod.render) {
      mod.render(root);
    }
    updateActiveNav(route);

    var drawer = document.getElementById('mobile-drawer');
    if (drawer) drawer.classList.remove('open');

    if (window.RaketPusula.UICatalog && window.RaketPusula.UICatalog.renderCompareTray) {
      window.RaketPusula.UICatalog.renderCompareTray();
    }
  }

  function showToast(message) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function openModal(innerHtml) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop">' +
        '<div class="modal-dialog" role="dialog" aria-modal="true">' + innerHtml + '</div>' +
      '</div>';

    var backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeModal();
      });
    }
    root.querySelectorAll('[data-modal-close]').forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Plan panoya kopyalandı!');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Plan panoya kopyalandı!');
    } catch (e) {
      showToast('Otomatik kopyalama desteklenmedi.');
    }
    document.body.removeChild(ta);
  }

  function isPageReload() {
    try {
      if (window.performance && window.performance.getEntriesByType) {
        var navEntries = window.performance.getEntriesByType('navigation');
        if (navEntries && navEntries.length && navEntries[0].type === 'reload') return true;
      }
      if (window.performance && window.performance.navigation && window.performance.navigation.type === 1) {
        return true;
      }
    } catch (e) {}
    return false;
  }

  function applySharedHashIfAny() {
    var h = window.location.hash || '';
    if (h.indexOf('#kombin?') === 0 && window.RaketPusula.Storage && window.RaketPusula.UICombo) {
      var params = window.RaketPusula.Storage.parseHashParams(h);
      if (params) window.RaketPusula.UICombo.applyQueryParams(params);
    }
  }

  function init() {
    var logoContainer = document.getElementById('brand-logo-slot');
    if (logoContainer && window.RaketPusula.Visuals) {
      logoContainer.innerHTML = window.RaketPusula.Visuals.renderLogoSvg();
    }

    var toggleBtn = document.getElementById('nav-toggle-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', function () {
        drawer.classList.toggle('open');
      });
    }

    var racketsBtn = document.getElementById('nav-rackets-btn');
    if (racketsBtn && window.RaketPusula.Storage) {
      racketsBtn.addEventListener('click', function () {
        window.RaketPusula.Storage.openRacketsModal('saved');
      });
    }

    var mobileRacketsBtn = document.getElementById('mobile-rackets-btn');
    if (mobileRacketsBtn && window.RaketPusula.Storage) {
      mobileRacketsBtn.addEventListener('click', function () {
        if (drawer) drawer.classList.remove('open');
        window.RaketPusula.Storage.openRacketsModal('saved');
      });
    }

    if (window.RaketPusula.Storage) {
      window.RaketPusula.Storage.updateNavBadge();
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });

    window.addEventListener('hashchange', function () {
      applySharedHashIfAny();
      renderCurrentRoute();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Sayfa yenilendiğinde (F5) paylaşımlı bir raket linki değilse temiz şekilde ana sayfadan başla
    var rawHash = window.location.hash || '';
    if (isPageReload() && rawHash.indexOf('?b=') === -1) {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#anasayfa');
      } else {
        window.location.hash = '#anasayfa';
      }
    } else if (!rawHash) {
      window.location.hash = '#anasayfa';
    }

    applySharedHashIfAny();
    renderCurrentRoute();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    copyText: copyText
  };
})();
