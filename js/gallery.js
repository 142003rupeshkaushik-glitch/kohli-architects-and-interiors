/* Design inspiration gallery: rendering, filtering, lightbox */
(function () {
  'use strict';
  const KA = window.KA || {};
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const CATS = { living: 'Living Spaces', bedroom: 'Bedrooms', kitchen: 'Kitchens', architecture: 'Architecture', details: 'Details' };

  // Order is curated so the masonry columns alternate portrait and landscape frames.
  const ITEMS = [
    { f: 'living-1', c: 'living', w: 1800, h: 1157, alt: 'Open living room with a curved sofa, a floating timber staircase and a patterned rug' },
    { f: 'detail-1', c: 'details', w: 1800, h: 2700, alt: 'Cluster of brushed copper pendant lights against a warm grey wall' },
    { f: 'bedroom-1', c: 'bedroom', w: 1800, h: 1294, alt: 'Bedroom with a tufted headboard, panelled walls and a carved screen wardrobe' },
    { f: 'arch-1', c: 'architecture', w: 1800, h: 1200, alt: 'Contemporary home with a timber clad entrance volume and a dark metal boundary wall' },
    { f: 'kitchen-1', c: 'kitchen', w: 1800, h: 1200, alt: 'White kitchen with a marble waterfall counter, open shelving and copper hardware' },
    { f: 'living-2', c: 'living', w: 1800, h: 1350, alt: 'Indian contemporary living room with a fluted navy feature wall, a wall mounted console and a prayer niche' },
    { f: 'arch-3', c: 'architecture', w: 1800, h: 2700, alt: 'Dark clad residence with clerestory windows and a timber lined entrance at dusk' },
    { f: 'bedroom-4', c: 'bedroom', w: 1800, h: 1648, alt: 'Bedroom in warm rust and terracotta tones with a timber bed and a lime plaster wall' },
    { f: 'detail-4', c: 'details', w: 1800, h: 1200, alt: 'Bathroom vanity in oak with marble walls and a tall slot window' },
    { f: 'living-3', c: 'living', w: 1800, h: 1201, alt: 'Formal living room with a traditional rug, soft sofas and a coffered ceiling' },
    { f: 'kitchen-2', c: 'kitchen', w: 1800, h: 1079, alt: 'Kitchen with a grey marble counter, white handleless cabinets and fresh produce' },
    { f: 'arch-2', c: 'architecture', w: 1800, h: 1200, alt: 'Two storey home with vertical slot windows glowing at dusk across a lawn' },
    { f: 'detail-3', c: 'details', w: 1800, h: 2700, alt: 'Herringbone timber floor with a mid century sideboard and an armchair' },
    { f: 'bedroom-2', c: 'bedroom', w: 1800, h: 1143, alt: 'Bedroom with a dark textured headboard wall, bench and a window to the trees' },
    { f: 'living-4', c: 'living', w: 1800, h: 1200, alt: 'Living room with a tan leather sofa, blush armchairs and a woven wall hanging' },
    { f: 'kitchen-3', c: 'kitchen', w: 1800, h: 1200, alt: 'Marble kitchen island with woven pendant lights and a patterned backsplash' },
    { f: 'arch-4', c: 'architecture', w: 1800, h: 1510, alt: 'Modern home with a timber clad upper volume and a paved front garden' },
    { f: 'bedroom-3', c: 'bedroom', w: 1800, h: 1200, alt: 'Hotel style bedroom with an upholstered headboard and a timber bedside table' },
    { f: 'detail-2', c: 'details', w: 1800, h: 2700, alt: 'Minimal corner with an arc floor lamp, a round table and soft white curtains' }
  ];

  // Render
  const frag = document.createDocumentFragment();
  ITEMS.forEach((it, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'g-item';
    btn.dataset.cat = it.c;
    btn.dataset.index = i;
    btn.setAttribute('aria-label', 'View larger: ' + it.alt);
    btn.innerHTML =
      '<span class="g-item__frame">' +
        '<img src="assets/images/gallery/thumb-' + it.f + '.webp" alt="' + it.alt + '" width="760" height="' + Math.round(760 * it.h / it.w) + '" loading="lazy" decoding="async">' +
        '<span class="g-item__view" aria-hidden="true">View</span>' +
      '</span>' +
      '<span class="g-item__meta"><strong>' + CATS[it.c] + '</strong><span>Design Inspiration</span></span>';
    frag.appendChild(btn);
  });
  grid.appendChild(frag);
  const nodes = Array.from(grid.children);

  /* ---------- Filtering ---------- */
  let visible = ITEMS.map((_, i) => i);
  const filters = Array.from(document.querySelectorAll('.filter'));
  filters.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filters.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
    visible = [];
    nodes.forEach((n, i) => {
      const show = f === 'all' || n.dataset.cat === f;
      n.classList.toggle('is-hidden', !show);
      if (show) {
        visible.push(i);
        if (!KA.reducedMotion) {
          n.classList.add('is-entering');
          // stagger the entrance slightly
          setTimeout(() => n.classList.remove('is-entering'), 40 + visible.length * 45);
        }
      }
    });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }));

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCat = document.getElementById('lbCat');
  const lbCap = document.getElementById('lbCap');
  const lbCount = document.getElementById('lbCount');
  const lbStage = document.getElementById('lbStage');
  let pos = 0;         // position within `visible`
  let lastFocus = null;

  function render(animate) {
    const it = ITEMS[visible[pos]];
    const apply = () => {
      lbImg.src = 'assets/images/gallery/' + it.f + '.webp';
      lbImg.alt = it.alt;
      lbImg.width = it.w; lbImg.height = it.h;
      lbCat.textContent = CATS[it.c] + ', Design Inspiration';
      lbCap.textContent = it.alt;
      lbCount.textContent = (pos + 1) + ' / ' + visible.length;
      lbImg.classList.remove('is-swapping');
    };
    if (animate && !KA.reducedMotion) {
      lbImg.classList.add('is-swapping');
      setTimeout(apply, 220);
    } else apply();
    // Preload neighbours
    [visible[(pos + 1) % visible.length], visible[(pos - 1 + visible.length) % visible.length]].forEach(i => {
      const im = new Image(); im.src = 'assets/images/gallery/' + ITEMS[i].f + '.webp';
    });
  }
  function open(index) {
    pos = Math.max(0, visible.indexOf(index));
    lastFocus = document.activeElement;
    render(false);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    setTimeout(() => document.getElementById('lbClose').focus(), 50);
  }
  function close() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  const step = (d) => { pos = (pos + d + visible.length) % visible.length; render(true); };

  grid.addEventListener('click', (e) => {
    const item = e.target.closest('.g-item');
    if (item) open(Number(item.dataset.index));
  });
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbPrev').addEventListener('click', () => step(-1));
  document.getElementById('lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === lbStage) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (KA.trapFocus) KA.trapFocus(lb, e);
  });

  // Touch swipe
  let sx = 0, sy = 0, tracking = false;
  lbStage.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; tracking = true; }, { passive: true });
  lbStage.addEventListener('touchend', (e) => {
    if (!tracking) return; tracking = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
  }, { passive: true });
})();
