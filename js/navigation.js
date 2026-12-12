/* Navigation: header state, active section indicator, mobile menu */
(function () {
  'use strict';
  const KA = window.KA || {};
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  const hero = document.getElementById('home');
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));

  /* ---------- Solid header after the hero begins to scroll away ---------- */
  function updateHeader() {
    const threshold = hero ? Math.min(hero.offsetHeight * 0.12, 120) : 40;
    header.classList.toggle('is-solid', window.scrollY > threshold);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---------- Active section indicator ---------- */
  const sectionMap = [
    ['home', 'home'], ['about', 'about'], ['approach', 'approach'], ['services', 'services'],
    ['gallery', 'gallery'], ['process', 'approach'], ['why', 'about'], ['reviews', 'contact'],
    ['contact', 'contact'], ['location', 'contact']
  ];
  function setActive(id) {
    navLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const pair = sectionMap.find(p => p[0] === en.target.id);
          if (pair) setActive(pair[1]);
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sectionMap.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Mobile menu ---------- */
  let lastFocus = null;
  function openMenu() {
    lastFocus = document.activeElement;
    document.body.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    menu.setAttribute('aria-hidden', 'false');
    setTimeout(() => { const f = menu.querySelector('a'); if (f) f.focus({ preventScroll: true }); }, 350);
  }
  function closeMenu(restore = true) {
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    menu.setAttribute('aria-hidden', 'true');
    if (restore && lastFocus) toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => document.body.classList.contains('menu-open') ? closeMenu() : openMenu());
  menu.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) closeMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (!document.body.classList.contains('menu-open')) return;
    if (e.key === 'Escape') closeMenu();
    if (e.key === 'Tab') {
      // Trap focus within toggle + menu
      const items = [toggle, ...menu.querySelectorAll('a')];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 1100 && document.body.classList.contains('menu-open')) closeMenu(false); });

  /* ---------- Smooth anchor scrolling with header offset ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-open-service')) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const y = id === 'home' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: KA.reducedMotion ? 'auto' : 'smooth' });
    if (id !== 'home') history.pushState(null, '', '#' + id); else history.pushState(null, '', location.pathname + location.search);
    // Move focus for keyboard and screen reader users without jumping
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
})();
