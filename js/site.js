// Site behaviour: replaces the old main.js / init.js / scripts.js / WOW setup.
(function () {
  'use strict';

  // ---- Scroll-in animations (AOS replaces WOW.js)
  if (window.AOS) {
    AOS.init({ once: true, duration: 700, offset: 60 });
  }

  // ---- Navbar: solid background once the page is scrolled (CSS does the styling)
  var nav = document.querySelector('.site-nav');
  var threshold = document.getElementById('h') ? 400 : 60;
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > threshold);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Collapse the mobile menu after tapping a link
  var menu = document.getElementById('top-navbar-1');
  if (menu && window.bootstrap) {
    menu.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
      });
    });
    // Give the bar a background while the mobile menu is open
    menu.addEventListener('show.bs.collapse', function () { nav.classList.add('menu-open'); });
    menu.addEventListener('hidden.bs.collapse', function () { nav.classList.remove('menu-open'); });
  }

  // ---- Light / dark mode (Bootstrap 5.3 colour modes via data-bs-theme).
  //      The initial value is set by the inline script in <head>.
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-toggle');
  function applyTheme(t) {
    root.setAttribute('data-bs-theme', t);
    if (themeBtn) themeBtn.setAttribute('aria-pressed', t === 'dark');
  }
  if (themeBtn) {
    applyTheme(root.getAttribute('data-bs-theme') || 'light');
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }
  // follow the OS setting until the visitor picks one explicitly
  if (window.matchMedia) {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (err) {}
      if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  // ---- Project filters (All / Research / Side projects)
  var filterBtns = document.querySelectorAll('.project-filter [data-filter]');
  var projectCards = document.querySelectorAll('.direction-aware [data-category]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
      });
      projectCards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-category') === f;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.remove('is-entering');
          void card.offsetWidth;            // restart the fade-in animation
          card.classList.add('is-entering');
        }
      });
    });
  });

  // ---- Latest News: show the newest items, expand on demand
  var newsList = document.getElementById('news-list');
  var newsToggle = document.getElementById('news-toggle');
  if (newsList && newsToggle) {
    newsToggle.addEventListener('click', function () {
      var open = newsList.classList.toggle('expanded');
      newsToggle.setAttribute('aria-expanded', open);
      newsToggle.textContent = open ? 'Show less' : 'Show all news';
      if (!open) newsList.scrollIntoView({ block: 'start' });
    });
  }

  // ---- Back to top
  var toTop = document.getElementById('back-to-top');
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---- Activities carousel (Swiper 11). Breakpoints handle resizing, so the
  //      slider is never destroyed/rebuilt when the mobile address bar collapses.
  if (window.Swiper && document.querySelector('.swiper')) {
    new Swiper('.swiper', {
      slidesPerView: 1,
      spaceBetween: 8,
      autoplay: { delay: 4500, disableOnInteraction: false },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      pagination: { el: '.swiper-pagination', clickable: true },
      breakpoints: { 700: { slidesPerView: 3 } }
    });
  }

  // ---- Photo lightbox (GLightbox replaces prettyPhoto)
  if (window.GLightbox && document.querySelector('.glightbox')) {
    GLightbox({ selector: '.glightbox', touchNavigation: true, loop: true });
  }

  // ---- Album grid + filter (Isotope 3). Column widths live in CSS.
  var grid = document.querySelector('.portfolio');
  if (grid && window.Isotope) {
    var iso = new Isotope(grid, {
      itemSelector: '.portfolio-item',
      percentPosition: true,
      layoutMode: 'masonry'
    });
    if (window.imagesLoaded) {
      imagesLoaded(grid).on('progress', function () { iso.layout(); });
    }
    document.querySelectorAll('.portfolio-menu li[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.portfolio-menu li').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        iso.arrange({ filter: btn.getAttribute('data-filter') });
      });
    });

    // Touch screens have no hover, so the overlay with the zoom button never
    // appears; let a tap anywhere on the photo open the lightbox instead.
    if (window.matchMedia('(hover: none)').matches) {
      grid.querySelectorAll('.he-wrap').forEach(function (wrap) {
        wrap.addEventListener('click', function (e) {
          var a = wrap.querySelector('a.glightbox');
          if (a && !e.target.closest('a')) a.click();
        });
      });
    }
  }
})();
