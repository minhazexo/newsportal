/**
 * New York Times Homepage — Interactive Behaviors
 * Handles: hamburger menu, search overlay, scroll-to-top,
 * section nav scroll arrows, dark mode toggle, breaking news dismiss
 */

(function () {
  'use strict';

  /* ─── Utility ──────────────────────────────────────────────────── */

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function on(el, evt, fn, opts) {
    if (el) el.addEventListener(evt, fn, opts || false);
  }

  /* ─── DOM refs (resolved after DOMContentLoaded) ────────────────── */

  let hamburgerBtn, searchBtn, searchOverlay, searchInput,
      searchClose, scrollTopBtn, sectionNav, navScrollLeft,
      navScrollRight, breakingBanner, themeToggle;

  /* ════════════════════════════════════════════════════════════════
     1. HAMBURGER / MOBILE NAV
  ════════════════════════════════════════════════════════════════ */

  function initHamburger() {
    hamburgerBtn = $('.hamburger-btn') || $('.utility-hamburger');
    if (!hamburgerBtn) return;

    const mobileMenu = $('#mobile-nav') || $('.section-nav');

    on(hamburgerBtn, 'click', function () {
      const expanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      hamburgerBtn.setAttribute('aria-expanded', String(!expanded));
      hamburgerBtn.classList.toggle('is-active', !expanded);

      if (mobileMenu) {
        mobileMenu.classList.toggle('nav-open', !expanded);
        mobileMenu.setAttribute('aria-hidden', String(expanded));
      }

      // Animate three bars → X
      $$('.hamburger-bar', hamburgerBtn).forEach(function (bar, i) {
        bar.style.transform = '';
      });
    });

    // Close on outside click
    on(document, 'click', function (e) {
      if (!hamburgerBtn.contains(e.target) &&
          mobileMenu && !mobileMenu.contains(e.target)) {
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        hamburgerBtn.classList.remove('is-active');
        if (mobileMenu) {
          mobileMenu.classList.remove('nav-open');
          mobileMenu.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }

  /* ════════════════════════════════════════════════════════════════
     2. SEARCH OVERLAY
  ════════════════════════════════════════════════════════════════ */

  function initSearch() {
    searchBtn     = $('.search-btn, [aria-label="search"], .masthead-search');
    searchOverlay = $('#search-overlay, .search-overlay');
    searchInput   = $('input[type="search"], .search-input', searchOverlay);
    searchClose   = $('.search-close', searchOverlay);

    if (!searchOverlay) {
      // Build overlay on the fly if not in HTML
      searchOverlay = document.createElement('div');
      searchOverlay.id = 'search-overlay';
      searchOverlay.setAttribute('role', 'search');
      searchOverlay.setAttribute('aria-label', 'Search The New York Times');
      searchOverlay.setAttribute('aria-hidden', 'true');
      searchOverlay.innerHTML =
        '<div class="search-overlay-inner">' +
          '<label for="nyt-search" class="sr-only">Search</label>' +
          '<input id="nyt-search" class="search-input" type="search" ' +
                 'placeholder="Search NYT" autocomplete="off" />' +
          '<button class="search-close" aria-label="Close search">' +
            '&times;' +
          '</button>' +
        '</div>';
      document.body.appendChild(searchOverlay);
      searchInput = $('input[type="search"]', searchOverlay);
      searchClose = $('.search-close', searchOverlay);

      // Inject minimal overlay styles if not in CSS
      if (!document.getElementById('search-overlay-style')) {
        var s = document.createElement('style');
        s.id = 'search-overlay-style';
        s.textContent = [
          '#search-overlay{',
            'display:none;position:fixed;inset:0;',
            'background:rgba(255,255,255,.96);z-index:9999;',
            'align-items:flex-start;justify-content:center;padding-top:80px;',
          '}',
          '#search-overlay.is-open{display:flex;}',
          '.search-overlay-inner{',
            'width:100%;max-width:680px;display:flex;align-items:center;',
            'border-bottom:2px solid #121212;padding-bottom:8px;',
          '}',
          '.search-input{',
            'flex:1;border:none;outline:none;font-size:28px;',
            'font-family:Georgia,serif;background:transparent;color:#121212;',
          '}',
          '.search-close{',
            'background:none;border:none;cursor:pointer;font-size:32px;',
            'color:#121212;line-height:1;padding:0 0 0 12px;',
          '}',
          '@media(prefers-color-scheme:dark){',
            '#search-overlay{background:rgba(18,18,18,.97);}',
            '.search-input,.search-close{color:#fff;}',
            '.search-overlay-inner{border-color:#fff;}',
          '}',
          '[data-theme="dark"] #search-overlay{background:rgba(18,18,18,.97);}',
          '[data-theme="dark"] .search-input,',
          '[data-theme="dark"] .search-close{color:#fff;}',
          '[data-theme="dark"] .search-overlay-inner{border-color:#fff;}',
        ].join('');
        document.head.appendChild(s);
      }
    }

    function openSearch() {
      searchOverlay.classList.add('is-open');
      searchOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
    }

    function closeSearch() {
      searchOverlay.classList.remove('is-open');
      searchOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    on(searchBtn, 'click', openSearch);
    on(searchClose, 'click', closeSearch);

    on(searchOverlay, 'click', function (e) {
      if (e.target === searchOverlay) closeSearch();
    });

    on(document, 'keydown', function (e) {
      if (e.key === 'Escape') closeSearch();
    });

    // Handle search form submission
    if (searchInput) {
      on(searchInput, 'keydown', function (e) {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          var q = encodeURIComponent(searchInput.value.trim());
          window.open('https://www.nytimes.com/search?query=' + q, '_blank',
                      'noopener,noreferrer');
          closeSearch();
        }
      });
    }
  }

  /* ════════════════════════════════════════════════════════════════
     3. SCROLL-TO-TOP BUTTON
  ════════════════════════════════════════════════════════════════ */

  function initScrollTop() {
    scrollTopBtn = $('#scroll-top, .scroll-top-btn');
    if (!scrollTopBtn) return;

    var SHOW_AFTER = 600; // px

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      scrollTopBtn.classList.toggle('visible', y > SHOW_AFTER);
    }

    on(window, 'scroll', onScroll, { passive: true });

    on(scrollTopBtn, 'click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    onScroll(); // initial check
  }

  /* ════════════════════════════════════════════════════════════════
     4. SECTION NAV — HORIZONTAL SCROLL ARROWS
  ════════════════════════════════════════════════════════════════ */

  function initSectionNavScroll() {
    sectionNav = $('.section-nav-list, .section-nav ul');
    if (!sectionNav) return;

    var navWrap = sectionNav.closest('.section-nav');
    if (!navWrap) return;

    // Create arrow buttons
    navScrollLeft  = document.createElement('button');
    navScrollRight = document.createElement('button');

    navScrollLeft.className  = 'nav-scroll-btn nav-scroll-left';
    navScrollRight.className = 'nav-scroll-btn nav-scroll-right';
    navScrollLeft.setAttribute('aria-label', 'Scroll navigation left');
    navScrollRight.setAttribute('aria-label', 'Scroll navigation right');
    navScrollLeft.innerHTML  = '&#8249;';
    navScrollRight.innerHTML = '&#8250;';

    navWrap.style.position = 'relative';
    navWrap.appendChild(navScrollLeft);
    navWrap.appendChild(navScrollRight);

    // Inject button styles if not in CSS
    if (!document.getElementById('nav-scroll-style')) {
      var s = document.createElement('style');
      s.id = 'nav-scroll-style';
      s.textContent = [
        '.nav-scroll-btn{',
          'display:none;position:absolute;top:50%;transform:translateY(-50%);',
          'background:var(--col-bg,#fff);border:none;cursor:pointer;',
          'font-size:20px;padding:0 6px;color:var(--col-text,#121212);',
          'z-index:10;line-height:1;opacity:.9;',
        '}',
        '.nav-scroll-left{left:0;}',
        '.nav-scroll-right{right:0;}',
        '@media(max-width:900px){.nav-scroll-btn{display:block;}}',
      ].join('');
      document.head.appendChild(s);
    }

    var STEP = 200;

    on(navScrollLeft, 'click', function () {
      sectionNav.scrollBy({ left: -STEP, behavior: 'smooth' });
    });

    on(navScrollRight, 'click', function () {
      sectionNav.scrollBy({ left: STEP, behavior: 'smooth' });
    });

    function updateArrows() {
      var sl = sectionNav.scrollLeft;
      var maxScroll = sectionNav.scrollWidth - sectionNav.clientWidth;
      navScrollLeft.style.opacity  = sl > 0 ? '1' : '0.3';
      navScrollRight.style.opacity = sl < maxScroll - 1 ? '1' : '0.3';
    }

    on(sectionNav, 'scroll', updateArrows, { passive: true });
    updateArrows();
  }

  /* ════════════════════════════════════════════════════════════════
     5. DARK MODE TOGGLE
  ════════════════════════════════════════════════════════════════ */

  function initThemeToggle() {
    themeToggle = $('#theme-toggle, .theme-toggle');

    // Restore saved preference
    var saved = localStorage.getItem('nyt-theme');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }

    if (!themeToggle) return;

    function updateLabel() {
      var current = document.documentElement.getAttribute('data-theme');
      var isDark  = current === 'dark' ||
        (!current && window.matchMedia('(prefers-color-scheme: dark)').matches);
      themeToggle.setAttribute('aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.textContent = isDark ? '☀' : '☾';
    }

    on(themeToggle, 'click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('nyt-theme', next);
      updateLabel();
    });

    updateLabel();
  }

  /* ════════════════════════════════════════════════════════════════
     6. BREAKING NEWS BANNER — DISMISS
  ════════════════════════════════════════════════════════════════ */

  function initBreakingNews() {
    breakingBanner = $('.breaking-banner') || $('.breaking-news');
    if (!breakingBanner) return;

    // Add dismiss button
    var dismissBtn = document.createElement('button');
    dismissBtn.className = 'breaking-dismiss';
    dismissBtn.setAttribute('aria-label', 'Dismiss breaking news');
    dismissBtn.innerHTML = '&times;';
    dismissBtn.style.cssText = [
      'background:none;border:none;color:inherit;cursor:pointer;',
      'font-size:18px;line-height:1;padding:0 0 0 12px;opacity:.8;',
      'flex-shrink:0;',
    ].join('');
    breakingBanner.style.display = 'flex';
    breakingBanner.style.alignItems = 'center';
    breakingBanner.appendChild(dismissBtn);

    on(dismissBtn, 'click', function () {
      breakingBanner.style.transition = 'opacity .3s ease, max-height .4s ease';
      breakingBanner.style.opacity = '0';
      breakingBanner.style.maxHeight = '0';
      breakingBanner.style.overflow = 'hidden';
      setTimeout(function () {
        breakingBanner.style.display = 'none';
      }, 420);
    });
  }

  /* ════════════════════════════════════════════════════════════════
     7. SECTION NAV — ACTIVE LINK ON SCROLL (INTERSECTION OBSERVER)
  ════════════════════════════════════════════════════════════════ */

  function initSectionSpy() {
    var navLinks = $$('.section-nav-list a, .section-nav ul a');
    var sections = [];

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        var target = document.getElementById(href.slice(1));
        if (target) sections.push({ link: link, el: target });
      }
    });

    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var matched = sections.find(function (s) { return s.el === entry.target; });
        if (!matched) return;
        navLinks.forEach(function (l) { l.classList.remove('is-current'); });
        matched.link.classList.add('is-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(function (s) { observer.observe(s.el); });
  }

  /* ════════════════════════════════════════════════════════════════
     8. LAZY IMAGE PLACEHOLDERS
  ════════════════════════════════════════════════════════════════ */

  function initImageFallbacks() {
    $$('img[data-placeholder]').forEach(function (img) {
      if (!img.complete || img.naturalHeight === 0) {
        showPlaceholder(img);
      }
      on(img, 'error', function () { showPlaceholder(img); });
    });

    function showPlaceholder(img) {
      var ph = img.parentElement.querySelector('.img-placeholder');
      if (ph) {
        img.style.display = 'none';
        ph.style.display  = 'flex';
      }
    }
  }

  /* ════════════════════════════════════════════════════════════════
     9. UTILITY BAR DATE — Update to current day
  ════════════════════════════════════════════════════════════════ */

  function initDateDisplay() {
    var dateEl = $('.utility-date, .utility-left time');
    if (!dateEl) return;

    var now  = new Date();
    var opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    var formatted;
    try {
      formatted = now.toLocaleDateString('en-US', opts);
    } catch (e) {
      formatted = now.toString().split(' ').slice(0, 4).join(' ');
    }
    dateEl.textContent = formatted;
    dateEl.setAttribute('datetime', now.toISOString().split('T')[0]);
  }

  /* ════════════════════════════════════════════════════════════════
     10. SUBSCRIBE BUTTON — TOOLTIP / INTERSTITIAL HINT
  ════════════════════════════════════════════════════════════════ */

  function initSubscribeHint() {
    $$('.btn-subscribe, .subscribe-btn').forEach(function (btn) {
      on(btn, 'click', function (e) {
        e.preventDefault();
        // In a real implementation this would open a subscription modal.
        // Here we simply show a polite banner.
        if (document.getElementById('sub-hint')) return;
        var hint = document.createElement('div');
        hint.id = 'sub-hint';
        hint.setAttribute('role', 'alertdialog');
        hint.setAttribute('aria-modal', 'true');
        hint.setAttribute('aria-label', 'Subscribe');
        hint.style.cssText = [
          'position:fixed;bottom:24px;right:24px;z-index:9998;',
          'background:var(--col-black,#121212);color:#fff;',
          'padding:16px 20px;max-width:320px;',
          'font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;',
          'font-size:14px;line-height:1.5;box-shadow:0 4px 20px rgba(0,0,0,.4);',
        ].join('');
        hint.innerHTML =
          '<strong style="display:block;margin-bottom:6px">Subscribe to The New York Times</strong>' +
          'Unlimited access to award-winning journalism.' +
          '<button onclick="this.parentElement.remove()" style="display:block;margin-top:10px;' +
            'background:#fff;color:#121212;border:none;padding:6px 14px;cursor:pointer;' +
            'font-weight:700;font-size:13px;">Got it</button>';
        document.body.appendChild(hint);
        setTimeout(function () {
          if (hint.parentElement) hint.remove();
        }, 6000);
      });
    });
  }

  /* ════════════════════════════════════════════════════════════════
     11. SKIP-TO-CONTENT LINK
  ════════════════════════════════════════════════════════════════ */

  function initSkipLink() {
    if ($('.skip-link')) return;
    var skip = document.createElement('a');
    skip.href = '#main-content';
    skip.className = 'skip-link';
    skip.textContent = 'Skip to content';
    skip.style.cssText = [
      'position:absolute;top:-100%;left:0;z-index:99999;',
      'background:var(--col-black,#121212);color:#fff;',
      'padding:8px 16px;font-size:14px;text-decoration:none;',
      'transition:top .1s;',
    ].join('');
    on(skip, 'focus', function () { skip.style.top = '0'; });
    on(skip, 'blur',  function () { skip.style.top = '-100%'; });
    document.body.insertBefore(skip, document.body.firstChild);

    // Ensure main content has the target ID
    var main = $('main, #main-content, .content-row');
    if (main && !main.id) main.id = 'main-content';
  }

  /* ════════════════════════════════════════════════════════════════
     12. ARTICLE HOVER UNDERLINES (progressive enhancement)
  ════════════════════════════════════════════════════════════════ */

  function initArticleHovers() {
    // Most article links already get CSS :hover from sections.css.
    // This adds a subtle "reading time" tooltip to story teasers if wanted.
    $$('.article-teaser, .story').forEach(function (article) {
      var headline = $('h2, h3', article);
      var body     = $('p', article);
      if (!headline || !body) return;

      var wordCount = body.textContent.trim().split(/\s+/).length;
      var minutes   = Math.max(1, Math.round(wordCount / 200));

      headline.title = minutes + ' min read';
    });
  }

  /* ════════════════════════════════════════════════════════════════
     INIT — wire everything up once DOM is ready
  ════════════════════════════════════════════════════════════════ */

  function init() {
    initSkipLink();
    initDateDisplay();
    initHamburger();
    initSearch();
    initScrollTop();
    initSectionNavScroll();
    initThemeToggle();
    initBreakingNews();
    initSectionSpy();
    initImageFallbacks();
    initSubscribeHint();
    initArticleHovers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
