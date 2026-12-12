/* Motion design: GSAP + ScrollTrigger. Text reveals, image masks, timeline, parallax. */
(function () {
  'use strict';
  const KA = window.KA || {};
  const root = document.documentElement;
  const header = document.getElementById('siteHeader');

  /* ---------- Split text into masked words (keeps <em> and other inline tags) ---------- */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    const walk = (node) => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            outer.className = 'split-word';
            const inner = document.createElement('span');
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
  }

  const splitTargets = document.querySelectorAll('[data-split], [data-hero-words]');
  splitTargets.forEach(splitWords);

  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGsap || KA.reducedMotion) {
    root.classList.add('no-gsap');
    if (header) header.classList.add('is-ready');
    // Timeline: show all steps as complete
    document.querySelectorAll('.step').forEach(s => s.classList.add('is-active'));
    const prog = document.getElementById('timelineProgress');
    if (prog) prog.style.transform = 'none';
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  const EASE = 'expo.out';
  const mm = gsap.matchMedia();

  /* ---------- Hero entrance ---------- */
  const heroImg = document.querySelector('.hero__img');
  const heroTl = gsap.timeline({ delay: 0.15 });
  if (heroImg) heroTl.fromTo(heroImg, { scale: 1.14 }, { scale: 1.03, duration: 2.8, ease: 'power2.out' }, 0);
  heroTl
    .add(() => header && header.classList.add('is-ready'), 0.25)
    .to('[data-hero-words] .split-word > span', { y: 0, duration: 1.25, ease: EASE, stagger: 0.085 }, 0.35)
    .to('.hero__eyebrow', { opacity: 1, duration: 1 }, 0.3)
    .fromTo('.hero__lede', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1 }, 1.05)
    .fromTo('[data-hero-btn]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 1.2)
    .fromTo('.hero__meta', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.4);

  // Very gentle drift on the hero image while scrolling past it
  if (heroImg) {
    gsap.to('.hero__media', {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  /* ---------- Section headings: masked word reveal ---------- */
  document.querySelectorAll('[data-split]').forEach(el => {
    gsap.to(el.querySelectorAll('.split-word > span'), {
      y: 0, duration: 1.15, ease: EASE, stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  /* ---------- Eyebrow labels: slide and fade ---------- */
  document.querySelectorAll('[data-reveal-label]').forEach(el => {
    gsap.fromTo(el, { opacity: 0, x: -16 }, {
      opacity: 1, x: 0, duration: 0.9,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  /* ---------- Generic fade up ---------- */
  document.querySelectorAll('[data-fade]').forEach(el => {
    gsap.fromTo(el, { opacity: 0, y: 28 }, {
      opacity: 1, y: 0, duration: 1.1,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  /* ---------- Staggered lists ---------- */
  document.querySelectorAll('[data-stagger]').forEach(list => {
    gsap.to(list.children, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.08,
      scrollTrigger: { trigger: list, start: 'top 85%', once: true }
    });
  });

  /* ---------- Image mask reveals ---------- */
  document.querySelectorAll('[data-img-reveal]').forEach(el => {
    const img = el.querySelector('img');
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
    if (img && !img.hasAttribute('data-parallax')) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: EASE }, 0);
  });

  /* ---------- Subtle parallax on selected images (desktop only) ---------- */
  mm.add('(min-width: 861px)', () => {
    document.querySelectorAll('img[data-parallax]').forEach(img => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
        yPercent: 6, scale: 1.14, ease: 'none',
        scrollTrigger: { trigger: img.closest('section') || img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  });

  /* ---------- Service rows: title slides in ---------- */
  document.querySelectorAll('.service').forEach(row => {
    const title = row.querySelector('.service__title');
    const thumb = row.querySelector('.service__thumb');
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } });
    tl.fromTo(title, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 1.1, ease: EASE })
      .fromTo(thumb, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'expo.inOut' }, 0)
      .fromTo(row.querySelectorAll('.service__desc, .service__actions'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.25);
  });

  /* ---------- Marquee band moves with scroll (never on its own) ---------- */
  const band = document.querySelector('.band__track');
  if (band) {
    gsap.fromTo(band, { xPercent: 0 }, {
      xPercent: -35, ease: 'none',
      scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  }

  /* ---------- Process timeline progression ---------- */
  const steps = gsap.utils.toArray('.step');
  const progress = document.getElementById('timelineProgress');
  mm.add({ horizontal: '(min-width: 861px)', vertical: '(max-width: 860px)' }, (ctx) => {
    const { horizontal } = ctx.conditions;
    if (progress) {
      gsap.fromTo(progress, horizontal ? { scaleX: 0, scaleY: 1 } : { scaleY: 0, scaleX: 1 }, {
        [horizontal ? 'scaleX' : 'scaleY']: 1, ease: 'none',
        scrollTrigger: { trigger: '#timeline', start: horizontal ? 'top 75%' : 'top 70%', end: horizontal ? 'top 30%' : 'bottom 55%', scrub: 0.5 }
      });
    }
    steps.forEach((s, i) => {
      gsap.fromTo(s.children, { opacity: 0, y: 30 }, {
        opacity: 1, y: 0, duration: 1, stagger: 0.08, delay: horizontal ? i * 0.15 : 0,
        scrollTrigger: {
          trigger: horizontal ? '#timeline' : s, start: horizontal ? 'top 78%' : 'top 82%', once: true,
          onEnter: () => setTimeout(() => s.classList.add('is-active'), horizontal ? 400 + i * 350 : 300)
        }
      });
    });
  });

  /* ---------- Rating counter (verified figure: 5.0) ---------- */
  const counter = document.getElementById('ratingCounter');
  if (counter) {
    const target = parseFloat(counter.dataset.target) || 0;
    const obj = { v: 0 };
    counter.textContent = '0.0';
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { counter.textContent = obj.v.toFixed(1); },
      scrollTrigger: { trigger: counter, start: 'top 85%', once: true }
    });
    gsap.fromTo('.trust__stars .icon', { opacity: 0, scale: 0.6 }, {
      opacity: 1, scale: 1, duration: 0.6, stagger: 0.09, ease: 'power3.out',
      scrollTrigger: { trigger: '.trust__stars', start: 'top 88%', once: true }
    });
  }

  // Recalculate positions once fonts and lazy images settle
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
