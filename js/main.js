/* Kohli Architects and Interiors: shared utilities, service panel, back to top */
(function () {
  'use strict';

  const KA = (window.KA = window.KA || {});
  KA.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  KA.WA_NUMBER = '919910921894';

  /* ---------- Focus trap helper (used by menu, drawer, lightbox) ---------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
  KA.trapFocus = function (container, e) {
    if (e.key !== 'Tab') return;
    const items = Array.from(container.querySelectorAll(FOCUSABLE)).filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* ---------- Prefill the enquiry form project type ---------- */
  KA.setProjectType = function (type) {
    const select = document.getElementById('fType');
    if (!select || !type) return;
    const match = Array.from(select.options).find(o => o.value === type || o.text === type);
    if (match) {
      select.value = match.value || match.text;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  document.addEventListener('click', function (e) {
    const link = e.target.closest('[data-project-type]');
    if (link) KA.setProjectType(link.getAttribute('data-project-type'));
  });

  /* ---------- Service data (only confirmed service areas) ---------- */
  const SERVICES = {
    architecture: {
      num: '01', title: 'Architectural Design', img: 'assets/images/svc-architecture.webp',
      alt: 'Contemporary two storey residence with dark cladding and large glazed openings at dusk',
      type: 'Architecture',
      intro: 'Residential architecture shaped around your site, your family and the way you use each part of the day. We work from the plan outwards, so the building looks considered because it works well.',
      items: ['Residential architecture', 'Spatial planning of floors and rooms', 'Building elevations and facade design', 'Architectural detailing']
    },
    interior: {
      num: '02', title: 'Interior Design', img: 'assets/images/svc-interior.webp',
      alt: 'Living and dining space with a timber feature wall and sliding glass doors',
      type: 'Full Home Interiors',
      intro: 'A complete interior concept that ties every room together through a clear visual language, the right materials and furniture planned to fit the way you live.',
      items: ['Complete interior concepts', 'Material selection', 'Furniture planning', 'Spatial styling']
    },
    residential: {
      num: '03', title: 'Residential Interiors', img: 'assets/images/svc-residential.webp',
      alt: 'Calm bedroom with a plum upholstered bed and warm cove lighting',
      type: 'Full Home Interiors',
      intro: 'Homes are personal. Whether it is a single room or the whole house, we design spaces that feel calm, work hard and suit the people who live in them.',
      items: ['Living rooms', 'Bedrooms', 'Kitchens', 'Dining spaces', 'Complete home interiors']
    },
    kitchen: {
      num: '04', title: 'Modular Kitchens', img: 'assets/images/svc-kitchen.webp',
      alt: 'Modular kitchen with tall cabinetry and marble look counters',
      type: 'Modular Kitchen',
      intro: 'The kitchen is the hardest working room in an Indian home. We plan it around how you cook, store and move, then detail it so it stays easy to use for years.',
      items: ['Contemporary kitchen layouts', 'Storage solutions', 'Cabinetry design', 'Functional detailing']
    },
    planning: {
      num: '05', title: 'Space Planning', img: 'assets/images/svc-planning.webp',
      alt: 'Bright open plan home with a timber staircase and living area',
      type: 'Other',
      intro: 'Good space planning is often invisible: you simply notice that a home feels easy. We study circulation, zoning and use, so every square foot has a reason.',
      items: ['Efficient floor planning', 'Circulation and movement', 'Zoning of private and shared areas', 'Intelligent use of available space']
    },
    renovation: {
      num: '06', title: 'Renovation and General Contracting', img: 'assets/images/svc-renovation.webp',
      alt: 'Renovated apartment living and dining area with pendant lights',
      type: 'Renovation',
      intro: 'For homes that need more than a refresh. We help plan the renovation and coordinate execution so the finished space reflects the design that was agreed.',
      items: ['Residential renovation', 'Execution coordination', 'Interior improvement solutions']
    }
  };

  /* ---------- Service drawer ---------- */
  const drawer = document.getElementById('serviceDrawer');
  if (drawer) {
    const panel = drawer.querySelector('.drawer__panel');
    const els = {
      img: document.getElementById('drawerImg'),
      num: document.getElementById('drawerNum'),
      title: document.getElementById('drawerTitle'),
      intro: document.getElementById('drawerIntro'),
      list: document.getElementById('drawerList'),
      cta: document.getElementById('drawerCta'),
      wa: document.getElementById('drawerWa')
    };
    let lastFocus = null;
    let current = null;

    function open(key, trigger) {
      const s = SERVICES[key];
      if (!s) return;
      current = s;
      lastFocus = trigger || document.activeElement;
      els.img.src = s.img;
      els.img.alt = s.alt;
      els.num.textContent = s.num;
      els.title.textContent = s.title;
      els.intro.textContent = s.intro;
      els.list.innerHTML = '';
      s.items.forEach(t => { const li = document.createElement('li'); li.textContent = t; els.list.appendChild(li); });
      els.wa.href = 'https://wa.me/' + KA.WA_NUMBER + '?text=' + encodeURIComponent('Hello Kohli Architects and Interiors, I would like to know more about your ' + s.title + ' service.');
      drawer.setAttribute('aria-hidden', 'false');
      drawer.classList.add('is-open');
      document.body.classList.add('drawer-open');
      panel.scrollTop = 0;
      setTimeout(() => drawer.querySelector('.drawer__close').focus(), 60);
    }

    function close(returnFocus = true) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('drawer-open');
      if (returnFocus && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }

    document.addEventListener('click', function (e) {
      const t = e.target.closest('[data-open-service]');
      if (t) { e.preventDefault(); open(t.getAttribute('data-open-service'), t); return; }
      if (e.target.closest('[data-close-drawer]')) { close(); return; }
      if (e.target.closest('[data-close-drawer-nav]')) {
        // Let the anchor scroll to #contact, prefill type, close without stealing focus
        if (current) KA.setProjectType(current.type);
        close(false);
      }
    });

    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      KA.trapFocus(panel, e);
    });
    KA.closeDrawer = close;
  }

  /* ---------- Back to top ---------- */
  const toTop = document.getElementById('toTop');
  const waFloat = document.querySelector('.wa-float');
  if (waFloat) {
    const onWa = () => waFloat.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    window.addEventListener('scroll', onWa, { passive: true });
    onWa();
  }
  if (toTop) {
    const onScroll = () => toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 1.2);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: KA.reducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
      const brand = document.querySelector('.wordmark');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ---------- Philosophy: swap the sticky image as principles scroll by ---------- */
  const principles = document.querySelectorAll('.principle');
  const philImgs = document.querySelectorAll('.philosophy__img');
  const philCount = document.getElementById('philCount');
  if (principles.length) {
    let activeIdx = -1, ticking = false;
    const setActive = (i) => {
      if (i === activeIdx) return;
      activeIdx = i;
      principles.forEach(p => p.classList.toggle('is-active', p.dataset.index === String(i)));
      philImgs.forEach(img => img.classList.toggle('is-active', img.dataset.index === String(i)));
      if (philCount) philCount.textContent = String(Number(i) + 1).padStart(2, '0');
    };
    const pick = () => {
      ticking = false;
      const mid = window.innerHeight / 2;
      let best = 0, bestDist = Infinity;
      principles.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      setActive(best);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(pick); } }, { passive: true });
    principles.forEach((p, i) => p.addEventListener('mouseenter', () => setActive(i)));
    pick();
  }
})();
