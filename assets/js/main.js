/* =========================================================
   Mahbubul Alom Alomgir | Real Estate Agent
   Interactions + GSAP motion. Motion personality: smooth.
   ========================================================= */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !prefersReduced;

  /* ---------- Basics that always run ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const toggle = $('.menu-toggle');
  const nav = $('#nav');
  const mobileMQ = window.matchMedia('(max-width: 860px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  mobileMQ.addEventListener('change', e => { if (!e.matches) setMenu(false); });

  /* ---------- Hero slideshow (CSS-driven; works without GSAP) ---------- */
  const hero = $('.hero');
  const slides = $$('.slide');
  const thumbs = $$('.thumb');
  const SLIDE_MS = 7000;
  let current = 0;

  hero.style.setProperty('--slide-dur', SLIDE_MS + 'ms');
  slides.forEach(s => { $('img', s).style.objectPosition = s.dataset.pos || '50% 50%'; });

  function showSlide(i) {
    if (i === current) return;
    slides[current].classList.remove('is-active');
    thumbs[current].classList.remove('is-active');
    thumbs[current].setAttribute('aria-pressed', 'false');
    current = i;
    slides[current].classList.add('is-active');
    thumbs[current].classList.add('is-active');
    thumbs[current].setAttribute('aria-pressed', 'true');
  }

  thumbs.forEach((t, i) => t.addEventListener('click', () => showSlide(i)));

  // Autoplay: the progress bar's CSS animation ends -> next slide.
  hero.addEventListener('animationend', e => {
    if (e.animationName === 'progress') showSlide((current + 1) % slides.length);
  });

  // Pause while hovering/focusing the panel, when the tab is hidden, or when the hero is off screen.
  const pauseState = { hover: false, hidden: false, offscreen: false };
  const applyPause = () => hero.classList.toggle('is-paused', Object.values(pauseState).some(Boolean));
  const panel = $('.hero-panel');
  panel.addEventListener('pointerenter', () => { pauseState.hover = true; applyPause(); });
  panel.addEventListener('pointerleave', () => { pauseState.hover = false; applyPause(); });
  panel.addEventListener('focusin', () => { pauseState.hover = true; applyPause(); });
  panel.addEventListener('focusout', () => { pauseState.hover = false; applyPause(); });
  document.addEventListener('visibilitychange', () => { pauseState.hidden = document.hidden; applyPause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      pauseState.offscreen = !entry.isIntersecting;
      applyPause();
    }, { threshold: 0.15 }).observe(hero);
  }

  /* ---------- Service area pin: cycle through the cities ---------- */
  const cityWrap = $('.pin-cities');
  if (cityWrap) {
    const cities = $$('.pin-city', cityWrap);
    const pinIcon = $('.area-pin .i');
    let current = 0, timer = null;
    const next = () => {
      const out = cities[current];
      current = (current + 1) % cities.length;
      out.classList.remove('is-on'); out.classList.add('is-out');
      cities[current].classList.add('is-on');
      setTimeout(() => out.classList.remove('is-out'), 450);   // reset below, invisibly (opacity is 0)
      if (pinIcon) { pinIcon.classList.remove('pop'); void pinIcon.getBoundingClientRect(); pinIcon.classList.add('pop'); }
    };
    const start = () => { if (!timer && cities.length > 1) timer = setInterval(next, 2600); };
    const stop = () => { clearInterval(timer); timer = null; };
    // Only run while the pin is on screen and the tab is visible.
    let visible = false;
    const sync = () => (visible && !document.hidden ? start() : stop());
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: 0.2 })
      .observe($('.area-pin'));
    document.addEventListener('visibilitychange', sync);
  }

  /* ---------- Stop here when there is no motion to run ---------- */
  if (!animate) {
    html.classList.remove('js');
    const c = $('.curtain');
    if (c) c.remove();
    return;
  }

  /* =========================================================
     GSAP motion
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  /* ---------- Initial hidden states (set before the curtain lifts) ---------- */
  gsap.set('.site-header', { autoAlpha: 0, y: -24 });
  gsap.set('[data-hero]', { autoAlpha: 0, y: 26 });
  gsap.set('.hero-title .line-inner', { yPercent: 118, visibility: 'visible' });

  const scrollItems = $$('[data-anim]').filter(el => !el.hasAttribute('data-hero'));
  scrollItems.forEach(el => {
    const type = el.dataset.anim;
    gsap.set(el, type === 'scale' ? { autoAlpha: 0, scale: 0.8 } : { autoAlpha: 0, y: 34 });
  });

  /* ---------- Intro: curtain -> hero ---------- */
  const curtain = $('.curtain');
  const firstImg = $('.slide.is-active img');
  const imgReady = firstImg && firstImg.decode ? firstImg.decode().catch(() => {}) : Promise.resolve();
  const ready = Promise.race([imgReady, new Promise(r => setTimeout(r, 2500))]);

  function heroIn() {
    const tl = gsap.timeline();
    tl.to('.site-header', { autoAlpha: 1, y: 0, duration: 0.9, clearProps: 'transform' }, 0)
      .to('.hero-tag', { autoAlpha: 1, y: 0, duration: 0.8 }, 0.1)
      .to('.hero-title .line-inner', { yPercent: 0, duration: 1.25, ease: 'power4.out', stagger: 0.14 }, 0.15)
      .to('.hero-lead', { autoAlpha: 1, y: 0, duration: 0.9 }, 0.65)
      .to('.hero-cta', { autoAlpha: 1, y: 0, duration: 0.9 }, 0.8)
      .to('.hero-panel', { autoAlpha: 1, y: 0, duration: 1, clearProps: 'transform' }, 0.95);
    return tl;
  }

  ready.then(() => {
    const tl = gsap.timeline({ onComplete: () => { curtain.remove(); } });
    tl.from('.curtain-mark', { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.7)' })
      .from('.curtain-name', { y: 14, autoAlpha: 0, duration: 0.6 }, '-=0.35')
      .to('.curtain-inner', { autoAlpha: 0, y: -12, duration: 0.35 }, '+=0.3')
      .to(curtain, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.1')
      .add(heroIn, '-=0.6');
  });

  /* ---------- Scroll progress bar ---------- */
  gsap.to('.scroll-progress', {
    scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.2 }
  });

  /* ---------- Hero parallax (scroll) ---------- */
  gsap.to('.hero-bg', {
    yPercent: 14, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-grid', {
    y: -70, autoAlpha: 0.15, ease: 'none',
    scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: true }
  });

  /* ---------- Hero parallax (pointer) ---------- */
  if (canHover) {
    const layer = $('.hero-slides');
    const qx = gsap.quickTo(layer, 'x', { duration: 1.4, ease: 'power3.out' });
    const qy = gsap.quickTo(layer, 'y', { duration: 1.4, ease: 'power3.out' });
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      qx(-((e.clientX - r.left) / r.width - 0.5) * 28);
      qy(-((e.clientY - r.top) / r.height - 0.5) * 18);
    });
    hero.addEventListener('pointerleave', () => { qx(0); qy(0); });
  }

  /* ---------- Reveal on scroll: fade-up items, batched with stagger ---------- */
  ScrollTrigger.batch(scrollItems, {
    start: 'top 88%',
    once: true,
    onEnter: batch => gsap.to(batch, {
      autoAlpha: 1, y: 0, scale: 1,
      duration: 0.95, stagger: 0.12, overwrite: true,
      clearProps: 'transform'
    })
  });

  /* ---------- Image reveals (clip-path wipe + settle) ---------- */
  $$('.img-reveal').forEach(el => {
    const img = $('img', el);
    const st = () => ({ trigger: el, start: 'top 90%', once: true });
    // The CSS hides .img-reveal with a clip-path, so finish on 'none' (clearProps would bring the hidden state back).
    gsap.to(el, {
      clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: st(),
      onComplete: () => gsap.set(el, { clipPath: 'none' })
    });
    if (img) gsap.from(img, { scale: 1.3, duration: 1.9, ease: 'power3.out', scrollTrigger: st(), clearProps: 'transform' });
  });

  /* ---------- Gentle parallax on layered images ---------- */
  const parallax = (sel, y, trigger) => {
    const el = $(sel);
    if (!el) return;
    gsap.to(el, { y, ease: 'none', scrollTrigger: { trigger: trigger || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  };
  parallax('.about-card', -60, '.about');
  parallax('.about-badge', 40, '.about');
  parallax('.area-img-a', -36, '.area');
  parallax('.area-img-b', 36, '.area');

  /* ---------- Active nav link ---------- */
  const links = $$('.nav-link');
  const setActive = id => links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + id));
  ['home', 'about', 'services', 'contact'].forEach(id => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 45%', end: 'bottom 45%',
      onToggle: self => { if (self.isActive) setActive(id); }
    });
  });
  setActive('home');

  /* ---------- Magnetic buttons ---------- */
  if (canHover) {
    $$('[data-magnetic]').forEach(btn => {
      const qx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
      const qy = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.22);
        qy((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      btn.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }

  /* ---------- Refresh after everything has loaded ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
