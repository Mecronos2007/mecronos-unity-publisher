/* ==========================================================================
   MECRONOS — Website Interactive Features (Bilingual FR/EN, Slider, Docs Search)
   ========================================================================== */

(function () {
  'use strict';

  // 1. Language Switcher (Auto-detects FR vs EN + saves user preference)
  function getInitialLanguage() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'fr') {
      return urlLang;
    }
    try {
      var saved = localStorage.getItem('mecronos_lang');
      if (saved === 'en' || saved === 'fr') {
        return saved;
      }
    } catch (e) {
      // Ignore storage errors on strict file:// protocol
    }
    var browserLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return browserLang.indexOf('fr') === 0 ? 'fr' : 'en';
  }

  function applyLanguage(lang) {
    document.documentElement.setAttribute('data-current-lang', lang);
    document.documentElement.setAttribute('lang', lang);

    var buttons = document.querySelectorAll('.lang-btn');
    buttons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-set-lang') === lang;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    var searchInput = document.getElementById('docsSearchInput');
    if (searchInput) {
      searchInput.placeholder = lang === 'fr'
        ? 'Rechercher dans la doc (ex: FBX, Rollback)...'
        : 'Search docs (e.g. FBX, Rollback, Cutout)...';
    }

    try {
      localStorage.setItem('mecronos_lang', lang);
    } catch (e) {
      // Ignore storage errors
    }
  }

  // Apply immediately
  applyLanguage(getInitialLanguage());

  document.addEventListener('DOMContentLoaded', function () {
    // Re-sync language buttons once DOM is ready
    var activeLang = document.documentElement.getAttribute('data-current-lang') || 'en';
    applyLanguage(activeLang);

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetLang = btn.getAttribute('data-set-lang');
        if (targetLang) {
          applyLanguage(targetLang);
        }
      });
    });

    // 2. Mobile Navigation Menu
    var menuToggle = document.getElementById('menuToggle');
    var navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
      menuToggle.addEventListener('click', function () {
        var isOpen = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    // 3. Interactive Pink-to-URP Before/After Slider (Product Page)
    var compareRange = document.getElementById('compareRange');
    var compareBefore = document.getElementById('compareBefore');
    var compareHandle = document.getElementById('compareHandle');

    function updateComparison(percent) {
      if (!compareBefore || !compareHandle) return;
      var clamped = Math.max(0, Math.min(100, Number(percent)));
      var rightInset = 100 - clamped;
      compareBefore.style.clipPath = 'inset(0 ' + rightInset + '% 0 0)';
      compareHandle.style.left = clamped + '%';
    }

    if (compareRange) {
      compareRange.addEventListener('input', function (e) {
        updateComparison(e.target.value);
      });
      updateComparison(compareRange.value);
    }

    // 4. Documentation Live Filter & Active Link Highlight
    var docsSearchInput = document.getElementById('docsSearchInput');
    var docsSections = document.querySelectorAll('.docs-section');
    var docsNavLinks = document.querySelectorAll('.docs-nav a');

    if (docsSearchInput && docsSections.length > 0) {
      docsSearchInput.addEventListener('input', function () {
        var query = docsSearchInput.value.trim().toLowerCase();
        docsSections.forEach(function (section) {
          if (!query) {
            section.style.display = '';
            return;
          }
          var text = section.textContent.toLowerCase();
          section.style.display = text.indexOf(query) !== -1 ? '' : 'none';
        });
      });
    }

    if (docsNavLinks.length > 0 && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.target.id) {
              docsNavLinks.forEach(function (link) {
                link.classList.toggle(
                  'active',
                  link.getAttribute('href') === '#' + entry.target.id
                );
              });
            }
          });
        },
        { rootMargin: '-15% 0px -70% 0px' }
      );

      docsSections.forEach(function (sec) {
        observer.observe(sec);
      });
    }

    // 5. Dynamic Year in Footer
    var yearSpans = document.querySelectorAll('.js-year');
    var currentYear = new Date().getFullYear();
    yearSpans.forEach(function (el) {
      el.textContent = currentYear;
    });
  });
})();
