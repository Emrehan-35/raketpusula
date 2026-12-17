/* ==========================================================================
   RaketPusula — Uygulama Yönlendiricisi (Hash Router), Modal & Toast
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.App = (function () {
  var ROUTES = {
    '#anasayfa': function () { return window.RaketPusula.UIHome; },
    '#ilk-raket': function () { return window.RaketPusula.UIWizard; },
    '#sihirbaz': function () { return window.RaketPusula.UIWizard; },
    '#yukselt': function () { return window.RaketPusula.UIUpgrade; },
    '#karsilastir': function () { return window.RaketPusula.UICompare; },
    '#kombin': function () { return window.RaketPusula.UICombo; },
    '#katalog': function () { return window.RaketPusula.UICatalog; },
    '#kaynaklar': function () { return window.RaketPusula.UIResources; },
    '#rehber': function () { return window.RaketPusula.UIGuides; },
    '#hazir-vs-toplama': function () { return window.RaketPusula.UIPremade; }
  };

  function getRoute() {
    var h = window.location.hash || '#anasayfa';
    return ROUTES[h] ? h : '#anasayfa';
  }

  function updateActiveNav(route) {
    var normalized = route === '#sihirbaz' ? '#ilk-raket' : route;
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

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });

    window.addEventListener('hashchange', function () {
      renderCurrentRoute();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    if (!window.location.hash) {
      window.location.hash = '#anasayfa';
    }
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
