/* Islam Zaky · portfolio · main interactions */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  let lenis = null;

  $('#year').textContent = new Date().getFullYear();

  /* ---------------- toast ---------------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg, ms = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), ms);
  }
  window.__toast = toast;

  /* ---------------- text splitting ---------------- */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'char';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
    }
  }
  function splitLines(el) {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map(p => `<span class="sl"><span class="sl-inner">${p.trim()}</span></span>`).join('');
  }
  if (hasGSAP && !reduce) {
    $$('.hero__title .split').forEach(el => { if (!el.classList.contains('glitch')) splitChars(el); });
    // glitch word keeps its text for the pseudo layers; split it too but keep data-text
    const g = $('.hero__title .glitch');
    if (g) splitChars(g);
    $$('.split-lines').forEach(splitLines);
    document.documentElement.classList.add('anim');
  }

  /* ---------------- smooth scroll ---------------- */
  if (!reduce && typeof window.Lenis !== 'undefined') {
    try { lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1, syncTouch: false });
    if (hasGSAP) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(t => lenis.raf(t * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    } catch (err) { lenis = null; }
  }
  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4) });
    else {
      const y = (typeof target === 'number') ? target : target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id === '#top' ? 0 : $(id);
      if (t === null) return;
      e.preventDefault();
      scrollToTarget(t);
    });
  });

  /* ---------------- loader -> intro ---------------- */
  const loader = $('#loader');
  function runLoader() {
    return new Promise(resolve => {
      if (reduce) { loader.classList.add('done'); return resolve(); }
      const items = $$('.loader__list li', loader);
      const bar = $('.loader__bar span', loader);
      let i = 0;
      const tick = () => {
        if (i < items.length) {
          items[i].classList.add('ok');
          items[i].querySelector('.tick').textContent = '✓';
          i++;
          bar.style.width = (i / items.length * 100) + '%';
          setTimeout(tick, 230);
        } else {
          setTimeout(() => { loader.classList.add('done'); resolve(); }, 180);
        }
      };
      setTimeout(tick, 200);
    });
  }
  const fontsReady = (document.fonts && document.fonts.ready) ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  fontsReady.then(runLoader).then(() => {
    setTimeout(() => loader.remove(), 1000);
    intro();
    startRunner();
  });

  function intro() {
    if (!hasGSAP || reduce) return;
    const gsap = window.gsap;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__title .char', { yPercent: 120, rotate: 8, duration: 1.1, stagger: 0.028 }, 0.05)
      .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.45)
      .from('.nav', { opacity: 0, duration: 0.8, ease: 'power2.out', clearProps: 'opacity' }, 0.2)
      .add(() => { const g = $('.glitch'); g && g.classList.add('zap'); setTimeout(() => g && g.classList.remove('zap'), 450); }, 1.2);
    setupScroll();
  }

  /* ---------------- scroll animations ---------------- */
  function setupScroll() {
    const gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);

    $$('.split-lines').forEach(el => {
      gsap.to(el.querySelectorAll('.sl-inner'), {
        y: 0, yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });
    // scroll reveals: one IntersectionObserver and a CSS animation on the `translate` property,
    // so they never fight hover transforms (that fight left cards hanging over the next block)
    const rvIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); if (e.target.classList.contains('job')) e.target.classList.add('lit');
      rvIO.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px' }) : null;
    const reveal = (el, i = 0, x = false) => {
      el.classList.add('rv'); if (x) el.classList.add('rv--x'); el.style.setProperty('--i', i);
      if (rvIO) rvIO.observe(el); else el.classList.add('in', 'lit');
    };
    $$('.reveal-up').forEach(el => { if (!el.closest('.hero')) reveal(el); });
    [['.cards:not(.pcs)', '.card'], ['.stats', '.stat'], ['.sx', '.sx__row'], ['.links', '.link']].forEach(([wrap, item]) => {
      const w = $(wrap); if (!w) return;
      w.querySelectorAll(item).forEach((el, i) => reveal(el, i % 3));
    });
    $$('.job').forEach(j => reveal(j, 0, true));
    // product cards: each little screen plays its story when the card is on screen
    // product deck: one product in the middle, the others angled at the sides
    const pd = $('#prodDeck');
    if (pd) {
      reveal(pd);
      const cards = [...pd.querySelectorAll('.pc')], tabs = [...pd.querySelectorAll('.pd__tab')];
      const view = pd.querySelector('.pd__view'), tabsEl = pd.querySelector('.pd__tabs');
      const N = cards.length; let cur = 0, live = false;
      const fit = () => { view.style.height = Math.max(...cards.map(c => c.offsetHeight)) + 'px'; };
      const place = () => {
        const mob = innerWidth <= 760;
        cards.forEach((c, i) => {
          let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
          const a = Math.abs(d);
          const x = d * (mob ? 90 : 66), sc = a === 0 ? 1 : a === 1 ? (mob ? .86 : .8) : .62, ry = mob ? 0 : -d * 14, z = -a * 140;
          c.style.transform = `translateX(calc(-50% + ${x}%)) translateZ(${z}px) rotateY(${ry}deg) scale(${sc})`;
          c.style.opacity = a === 0 ? 1 : a === 1 ? (mob ? .55 : .7) : 0;
          c.style.zIndex = 10 - a;
          c.style.pointerEvents = a > 1 ? 'none' : '';
          c.setAttribute('aria-hidden', a ? 'true' : 'false');
        });
      };
      const play = () => cards.forEach((c, k) => c.classList.toggle('is-on', live && k === cur));
      const set = (i) => {
        cur = (i + N) % N;
        place();
        cards.forEach((c, k) => c.classList.toggle('is-cur', k === cur));
        play();
        tabs.forEach((t, k) => { t.classList.toggle('is-on', k === cur); t.classList.remove('is-run'); t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
        const t = tabs[cur];
        if (!reduce) { void t.offsetWidth; t.classList.add('is-run'); }
        if (tabsEl.scrollWidth > tabsEl.clientWidth + 2) tabsEl.scrollTo({ left: t.offsetLeft - (tabsEl.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      };
      tabs.forEach((t, k) => { t.setAttribute('role', 'tab'); t.addEventListener('click', () => set(k)); });
      pd.querySelector('.pd__arrow--prev').addEventListener('click', () => set(cur - 1));
      pd.querySelector('.pd__arrow--next').addEventListener('click', () => set(cur + 1));
      pd.addEventListener('animationend', e => { if (e.animationName === 'pdProg') set(cur + 1); });
      view.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); set(cur + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); set(cur - 1); }
      });
      let sx = null, sy = 0, st = 0;
      view.addEventListener('pointerdown', e => { if (e.target.closest('.pd__arrow')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); });
      view.addEventListener('pointerup', e => {
        if (sx === null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { set(cur + (dx < 0 ? 1 : -1)); return; }
        if (Math.abs(dx) < 8 && performance.now() - st < 600) {
          const c = e.target.closest('.pc');
          if (c && !c.classList.contains('is-cur')) set(+c.dataset.i);
        }
      });
      view.addEventListener('pointercancel', () => { sx = null; });
      let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fit(); place(); }); }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { live = e.isIntersecting; pd.classList.toggle('is-live', live); play(); }), { threshold: 0.3 }).observe(pd);
      else { live = true; pd.classList.add('is-live'); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      fit(); set(0);
    }
    // toolbox deck: one area in the middle, its tools below
    const dk = $('#stackKit');
    if (dk && dk.classList.contains('dk')) {
      reveal(dk);
      const slides = [...dk.querySelectorAll('.dk__slide')], lists = [...dk.querySelectorAll('.dk__list')];
      const tabs = [...dk.querySelectorAll('.dk__tab')], tabsEl = dk.querySelector('.dk__tabs'), view = dk.querySelector('.dk__view');
      const N = slides.length; let cur = 0;
      const place = () => {
        const mob = innerWidth <= 760;
        slides.forEach((s, i) => {
          let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
          const a = Math.abs(d);
          const x = d * (mob ? 84 : 62), sc = a === 0 ? 1 : a === 1 ? (mob ? .84 : .78) : .6, ry = mob ? 0 : -d * 16, z = -a * 140;
          s.style.transform = `translateX(calc(-50% + ${x}%)) translateZ(${z}px) rotateY(${ry}deg) scale(${sc})`;
          s.style.opacity = a === 0 ? 1 : a === 1 ? .78 : 0;
          s.style.zIndex = 10 - a;
          s.style.pointerEvents = a > 1 ? 'none' : '';
          s.setAttribute('aria-hidden', a ? 'true' : 'false');
        });
      };
      const set = (i) => {
        cur = (i + N) % N;
        place();
        slides.forEach((s, k) => s.classList.toggle('is-on', k === cur));
        lists.forEach((l, k) => l.classList.toggle('is-on', k === cur));
        tabs.forEach((t, k) => { t.classList.toggle('is-on', k === cur); t.classList.remove('is-run'); t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
        const t = tabs[cur];
        if (!reduce) { void t.offsetWidth; t.classList.add('is-run'); }
        if (tabsEl.scrollWidth > tabsEl.clientWidth + 2) tabsEl.scrollTo({ left: t.offsetLeft - (tabsEl.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      };
      tabs.forEach((t, k) => { t.setAttribute('role', 'tab'); t.addEventListener('click', () => set(k)); });
      dk.querySelector('.dk__arrow--prev').addEventListener('click', () => set(cur - 1));
      dk.querySelector('.dk__arrow--next').addEventListener('click', () => set(cur + 1));
      dk.addEventListener('animationend', e => { if (e.animationName === 'dkProg') set(cur + 1); });
      view.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); set(cur + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); set(cur - 1); }
      });
      let sx = null, sy = 0, st = 0;
      view.addEventListener('pointerdown', e => { if (e.target.closest('.dk__arrow')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); });
      view.addEventListener('pointerup', e => {
        if (sx === null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { set(cur + (dx < 0 ? 1 : -1)); return; }
        if (Math.abs(dx) < 8 && performance.now() - st < 600) {
          const s = e.target.closest('.dk__slide');
          if (s && !s.classList.contains('is-on')) set(+s.dataset.i);
        }
      });
      view.addEventListener('pointercancel', () => { sx = null; });
      let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(place); }, { passive: true });
      set(0);
    }
    // toolbox scenes only animate while the toolbox is on screen
    const kitEl = $('#stackKit');
    if (kitEl) {
      if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => kitEl.classList.toggle('is-live', e.isIntersecting)), { rootMargin: '80px 0px' }).observe(kitEl);
      else kitEl.classList.add('is-live');
    }
    // education and languages: cards rise in, the timeline draws and the language bars fill
    $$('.edu__card').forEach((c, i) => reveal(c, i));
    const langEl = $('.lang'), eduList = $('.edu__list');
    if (langEl && eduList && 'IntersectionObserver' in window && !reduce) {
      eduList.classList.add('is-wait');
      const eIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { langEl.classList.add('is-in'); eduList.classList.remove('is-wait'); eIo.disconnect(); } }), { threshold: 0.35 });
      eIo.observe(langEl);
    } else if (langEl) langEl.classList.add('is-in');
    // Agilora card: bars fill when it comes into view
    const agEl = $('#agilora');
    if (agEl && !reduce && 'IntersectionObserver' in window) {
      agEl.classList.add('ag--wait');
      const agIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { agEl.classList.add('is-in'); agIo.disconnect(); } }), { threshold: 0.3 });
      agIo.observe(agEl);
    }
    // timeline line drawing
    const tl = $('#timeline');
    if (tl) {
      const tlSpan = tl.querySelector('.timeline__line span'); let tlLast = '';
      ST.create({ trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: true,
        onUpdate: s => { const v = s.progress.toFixed(3); if (v !== tlLast) { tlLast = v; tlSpan.style.setProperty('--p', v); } } });
      tl.querySelector('.timeline__line span').style.setProperty('--p', 0);
    }
    // count up
    $$('.count').forEach(el => {
      const to = +el.dataset.to;
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => { el.textContent = Math.round(o.v); } });
    });
    // marquee skew on scroll velocity
    const mq = $('.marquee__track');
    if (lenis && mq) {
      let skew = 0;
      lenis.on('scroll', e => { skew = Math.max(-10, Math.min(10, e.velocity * 0.6)); });
      const band = mq.parentElement;
      let shown = 1;
      gsap.ticker.add(() => { skew *= 0.9; if (Math.abs(skew) < 0.02) skew = 0; if (skew === shown) return; shown = skew; band.style.transform = `rotate(-2deg) scale(1.04) skewX(${skew.toFixed(2)}deg)`; });
    }
    const mm = gsap.matchMedia();
    $$('.step').forEach(st => reveal(st));
    // hero parallax out
    mm.add('(min-width: 761px)', () => {
      const a = gsap.to('.hero__copy', { yPercent: -14, opacity: 0.35, ease: 'none', force3D: true, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 } });
      const b = gsap.to('.runner', { yPercent: -24, ease: 'none', force3D: true, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.4 } });
      const c = gsap.from('.contact__title', { xPercent: -5, ease: 'none', force3D: true, scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.4 } });
      return () => { a.kill(); b.kill(); c.kill(); };
    });

    window.addEventListener('load', () => ST.refresh());
    let rzT; window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => ST.refresh(), 200); }, { passive: true });
  }

  /* ---------------- nav: always on screen, slimmer once scrolled, follows the section ---------------- */
  const nav = $('#nav');
  const navProg = nav.querySelector('.nav__prog'), navSec = nav.querySelector('.nav__sec');
  let navScrolled = null, navTick = false;
  const navUpdate = () => {
    navTick = false;
    const y = window.scrollY;
    const sc = y > 40; if (sc !== navScrolled) { navScrolled = sc; nav.classList.toggle('scrolled', sc); setTimeout(() => movePill(), 80); setTimeout(() => movePill(), 560); }
    if (navProg) { const max = document.documentElement.scrollHeight - innerHeight; navProg.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`; }
  };
  window.addEventListener('scroll', () => { if (!navTick) { navTick = true; requestAnimationFrame(navUpdate); } }, { passive: true });
  navUpdate();
  const links = $$('.nav__links a'), pill = nav.querySelector('.nav__pill'), linksEl = nav.querySelector('.nav__links');
  const SEC = { about: ['about', 'About'], work: ['work', 'Work'], experience: ['experience', 'Experience'], process: ['experience', 'How I work'],
    stack: ['stack', 'Skills'], education: ['stack', 'Education'], services: ['services', 'Services'], play: ['play', 'Game'], book: [null, 'Book a call'], contact: [null, 'Contact'], hero: [null, ''] };
  let activeLink = null;
  const movePill = () => {
    if (!pill) return;
    if (!activeLink || !linksEl.offsetParent) { pill.style.opacity = '0'; return; }
    pill.style.width = activeLink.offsetWidth + 'px';
    pill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    pill.style.opacity = '1';
  };
  const setSec = (id) => {
    const m = SEC[id] || [null, ''];
    activeLink = m[0] ? links.find(a => a.getAttribute('href') === '#' + m[0]) || null : null;
    links.forEach(a => a.classList.toggle('active', a === activeLink));
    movePill();
    if (navSec && navSec.dataset.t !== m[1]) {
      navSec.dataset.t = m[1];
      navSec.classList.remove('in'); void navSec.offsetWidth;
      navSec.textContent = m[1];
      if (m[1]) navSec.classList.add('in');
    }
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setSec(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(SEC).forEach(id => { const s = document.getElementById(id); s && io.observe(s); });
  }
  let npz = 0; addEventListener('resize', () => { cancelAnimationFrame(npz); npz = requestAnimationFrame(movePill); }, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);

  /* ---------------- test runner ---------------- */
  const RUN = [
    ['dim', 'Running 6 tests using 3 workers'],
    ['t', 'profile › 6 years of QA and automation', '0.4s'],
    ['t', 'frameworks › Java + TypeScript suites', '0.9s'],
    ['t', 'api › contracts, schemas, RBAC, JWT', '0.6s'],
    ['t', 'ci › release verdict in ~20 min', '0.3s'],
    ['t', 'ai › drafts with AI, reviews as a human', '0.5s'],
    ['t', 'location › Riyadh, open to relocation', '0.2s'],
  ];
  const body = $('#runnerBody'), prog = $('#runnerProgress');
  let runId = 0;
  function startRunner() {
    const id = ++runId;
    body.innerHTML = '<div class="l"><span class="ok">$</span><span>npx playwright test islam.spec.ts</span></div>';
    prog.style.width = '0%';
    const tests = RUN.filter(r => r[0] === 't').length;
    let done = 0, i = 0;
    const step = () => {
      if (id !== runId) return;
      if (i < RUN.length) {
        const r = RUN[i++];
        const l = document.createElement('div');
        l.className = 'l';
        if (r[0] === 'dim') l.innerHTML = `<span class="dim">${r[1]}</span>`;
        else {
          done++;
          l.innerHTML = `<span class="ok">✓</span><span>${r[1]}</span><span class="ms">${r[2]}</span>`;
          prog.style.width = (done / tests * 100) + '%';
        }
        body.appendChild(l);
        if (window.gsap && !reduce) window.gsap.from(l, { x: -14, opacity: 0, duration: 0.45, ease: 'expo.out' });
        setTimeout(step, reduce ? 0 : (r[0] === 'dim' ? 500 : 330 + Math.random() * 260));
      } else {
        const s = document.createElement('div');
        s.className = 'l sum';
        s.innerHTML = `<span><b>${tests} passed</b> <span class="dim">(2.9s)</span> &nbsp;<span class="caret"></span></span>`;
        body.appendChild(s);
      }
    };
    setTimeout(step, reduce ? 0 : 420);
  }
  $('#rerun').addEventListener('click', startRunner);

  /* ---------------- dot grid ---------------- */
  const cv = $('#dotgrid');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, dots = [], mx = -9999, my = -9999, visible = true, t0 = performance.now();
    const GAP = 30;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) dots.push(x, y);
    };
    resize();
    window.addEventListener('resize', resize);
    const hero = $('#hero');
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);
    const R = 150;
    let lastDraw = 0;
    const draw = now => {
      requestAnimationFrame(draw);
      if (!visible || document.hidden || now - lastDraw < 32) return; // ~30 fps is plenty for a soft dot wave
      lastDraw = now;
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i += 2) {
        let x = dots[i], y = dots[i + 1];
        const wave = reduce ? 0 : Math.sin(x * 0.012 + t * 1.2) * Math.cos(y * 0.014 + t * 0.9);
        const dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy);
        let r = 1 + wave * 0.35, a = 0.16 + wave * 0.06, lit = 0;
        if (d < R) {
          lit = 1 - d / R;
          const push = lit * 10;
          x += (dx / (d || 1)) * push; y += (dy / (d || 1)) * push;
          r += lit * 1.8; a += lit * 0.75;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.arc(x, y, Math.max(0.4, r), 0, 6.283);
        ctx.fill();
      }
    };
    requestAnimationFrame(draw);
  }

  /* ---------------- custom cursor + inspector ---------------- */
  const inspector = $('.inspector'), insLabel = $('.inspector__label');
  const inspectBtn = $('#inspectToggle');
  let inspectOn = false;
  if (finePointer && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor'), ring = $('.cursor__ring');
    // the real pointer stays visible; a soft halo follows it on a critically damped spring
    let x = -100, y = -100, rx = x, ry = y, vx = 0, vy = 0, sc = 1, seen = false, last = performance.now(), raf = 0, down = false;
    const target = () => (cur.classList.contains('is-link') ? 1.6 : 1) * (down ? 0.8 : 1);
    const frame = now => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      const w = 26, ks = 1 - Math.exp(-dt * 14);           // spring stiffness, smooth but quick
      vx += ((x - rx) * w * w - 2 * w * vx) * dt; vy += ((y - ry) * w * w - 2 * w * vy) * dt;
      rx += vx * dt; ry += vy * dt; sc += (target() - sc) * ks;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
      // stop once settled, so an idle page costs nothing
      if (Math.abs(x - rx) + Math.abs(y - ry) + Math.abs(vx) + Math.abs(vy) + Math.abs(target() - sc) > 0.08) raf = requestAnimationFrame(frame);
      else { rx = x; ry = y; raf = 0; }
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    window.addEventListener('pointermove', e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; vx = vy = 0; cur.classList.add('on'); }
      kick();
    }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('on'));
    document.addEventListener('mouseenter', () => { if (seen) cur.classList.add('on'); });
    window.addEventListener('blur', () => cur.classList.remove('on'));
    window.addEventListener('pointerdown', () => { down = true; kick(); }, { passive: true });
    window.addEventListener('pointerup', () => { down = false; kick(); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target;
      cur.classList.toggle('is-link', !!t.closest('a, button, .chip, .tab, .hidden-bug, .link, [role="button"]'));
      cur.classList.toggle('is-game', !!t.closest('#gCanvas'));
      cur.classList.toggle('is-text', !!t.closest('input, textarea, [contenteditable]'));
      cur.classList.toggle('is-dark', !!t.closest('.work, .play, .contact, .hire, .hunt, .hero__panel, .process, .palette, .dock, .footer, .marquee'));
      kick();
    });
  }
  /* inspect mode: real Playwright locators, worked out from the page itself (js/locator.js) */
  let inspected = null, insCode = '';
  function placeInspector(el) {
    const r = el.getBoundingClientRect();
    const bx = r.left - 4, by = r.top - 4, bw = r.width + 8, bh = r.height + 8;
    inspector.style.left = bx + 'px'; inspector.style.top = by + 'px';
    inspector.style.width = bw + 'px'; inspector.style.height = bh + 'px';
    if (insLabel.textContent !== insCode) insLabel.textContent = insCode;
    inspector.classList.add('on');
    // keep the whole label on screen: above the box, else below it, else inside it; never past either side
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 8, gap = 6;
    insLabel.style.maxWidth = (vw - pad * 2) + 'px';
    const lw = insLabel.offsetWidth, lh = insLabel.offsetHeight;
    const x = Math.min(Math.max(bx, pad), vw - lw - pad);
    let y = by - lh - gap;
    if (y < pad) y = by + bh + gap;
    if (y + lh > vh - pad) y = Math.min(Math.max(by + gap, pad), vh - lh - pad);
    insLabel.style.left = (x - bx) + 'px';
    insLabel.style.top = (y - by) + 'px';
  }
  function inspectEl(el) {
    if (!el) { inspected = null; inspector.classList.remove('on'); return; }
    if (el !== inspected) {
      inspected = el;
      try { insCode = window.pwLocator ? window.pwLocator.locatorFor(el) : ''; } catch (err) { insCode = ''; }
      if (!insCode) { inspected = null; inspector.classList.remove('on'); return; }
    }
    placeInspector(el);
  }
  document.addEventListener('pointerover', e => {
    if (!inspectOn || !window.pwLocator) return;
    inspectEl(window.pwLocator.pick(e.target));
  });
  let insRaf = 0;
  const reInspect = () => { if (insRaf) return; insRaf = requestAnimationFrame(() => { insRaf = 0; if (inspectOn && inspected && inspected.isConnected) placeInspector(inspected); }); };
  window.addEventListener('scroll', reInspect, { passive: true });
  window.addEventListener('resize', reInspect);
  // in inspect mode a click copies the locator instead of acting, like Playwright's own picker
  document.addEventListener('click', e => {
    if (!inspectOn || e.target.closest('#inspectToggle')) return;
    const el = window.pwLocator && window.pwLocator.pick(e.target);
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    inspectEl(el);
    if (!insCode) return;
    const done = () => toast('Copied: ' + insCode + (/contentFrame\(\)$/.test(insCode) ? '. The booking calendar is Calendly\'s own page, so chain getByRole on this frame for what is inside.' : ''));
    if (navigator.clipboard) navigator.clipboard.writeText(insCode).then(done, () => toast(insCode));
    else toast(insCode);
  }, true);
  function setInspect(on) {
    inspectOn = on;
    inspectBtn.setAttribute('aria-pressed', String(inspectOn));
    if (!inspectOn) { inspected = null; inspector.classList.remove('on'); }
    else toast('Inspect mode on: hover anything for its Playwright locator, click to copy it, Esc to stop');
  }
  inspectBtn.addEventListener('click', () => setInspect(!inspectOn));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && inspectOn) setInspect(false); });

  /* ---------------- magnetic buttons & tilt cards ---------------- */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `rotateY(${(px - 0.5) * 10}deg) rotateX(${(0.5 - py) * 8}deg) translateZ(0)`;
        el.style.setProperty('--mx', (px * 100) + '%');
        el.style.setProperty('--my', (py * 100) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- pipeline: swipe, drag, buttons ---------------- */
  const pTrack = $('#processTrack');
  if (pTrack) {
    const pPrev = $('#procPrev'), pNext = $('#procNext'), pBar = $('#procBar');
    const stepW = () => { const st = pTrack.querySelector('.step'); return st ? st.getBoundingClientRect().width + 20 : 320; };
    const pUpd = () => {
      const max = pTrack.scrollWidth - pTrack.clientWidth;
      const p = max > 0 ? pTrack.scrollLeft / max : 1;
      if (pBar) pBar.style.transform = `scaleX(${Math.max(0.1, p).toFixed(3)})`;
      if (pPrev) pPrev.disabled = pTrack.scrollLeft < 4;
      if (pNext) pNext.disabled = pTrack.scrollLeft > max - 4;
    };
    let pRaf = 0;
    pTrack.addEventListener('scroll', () => { if (!pRaf) pRaf = requestAnimationFrame(() => { pRaf = 0; pUpd(); }); }, { passive: true });
    window.addEventListener('resize', pUpd, { passive: true });
    pUpd();
    // snap points: the left edge of each step, minus the track's scroll padding
    const snaps = () => {
      const pad = parseFloat(getComputedStyle(pTrack).scrollPaddingLeft) || 0;
      const base = pTrack.getBoundingClientRect().left - pTrack.scrollLeft + pad;
      const max = pTrack.scrollWidth - pTrack.clientWidth;
      return $$('.step', pTrack).map(s => Math.max(0, Math.min(max, Math.round(s.getBoundingClientRect().left - base))));
    };
    const nearest = (x, list = snaps()) => list.reduce((b, v, i) => Math.abs(v - x) < Math.abs(list[b] - x) ? i : b, 0);
    let glideTw = null;
    const stopGlide = () => { if (glideTw) { glideTw.kill(); glideTw = null; pTrack.classList.remove('is-glide'); } };
    const glide = (to, dur) => {
      const max = pTrack.scrollWidth - pTrack.clientWidth;
      to = Math.max(0, Math.min(max, to));
      stopGlide();
      if (reduce || !window.gsap) { pTrack.scrollLeft = to; return; }
      const o = { x: pTrack.scrollLeft };
      const d = dur || Math.min(1.1, 0.55 + Math.abs(to - o.x) / 2200);
      pTrack.classList.add('is-glide');
      glideTw = window.gsap.to(o, { x: to, duration: d, ease: 'expo.out', onUpdate: () => { pTrack.scrollLeft = o.x; },
        onComplete: () => { glideTw = null; pTrack.classList.remove('is-glide'); } });
    };
    const go = d => { const l = snaps(); const from = glideTw ? nearest(+pTrack.dataset.to || pTrack.scrollLeft, l) : nearest(pTrack.scrollLeft, l); const i = Math.max(0, Math.min(l.length - 1, from + d)); pTrack.dataset.to = l[i]; glide(l[i]); };
    // sideways trackpad swipes scroll the row natively; keep the page's smooth scroller out of them
    pTrack.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { stopGlide(); e.stopPropagation(); } }, { passive: true });
    pTrack.addEventListener('touchstart', stopGlide, { passive: true });
    pPrev && pPrev.addEventListener('click', () => go(-1));
    pNext && pNext.addEventListener('click', () => go(1));
    pTrack.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    // mouse drag (touch and trackpads scroll natively)
    let dragOn = false, dragX = 0, dragL = 0, dragMoved = false, lastX = 0, lastT = 0, vel = 0;
    let dragRaf = 0, dragTo = 0;
    pTrack.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      stopGlide();
      dragOn = true; dragMoved = false; dragX = lastX = e.clientX; lastT = performance.now(); vel = 0; dragL = dragTo = pTrack.scrollLeft;
      pTrack.classList.add('is-drag');
    });
    window.addEventListener('pointermove', e => {
      if (!dragOn) return;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 4) dragMoved = true;
      const now = performance.now(), v = (e.clientX - lastX) / Math.max(1, now - lastT);
      vel = vel * 0.6 + v * 0.4; lastX = e.clientX; lastT = now;
      dragTo = dragL - dx;
      if (!dragRaf) dragRaf = requestAnimationFrame(() => { dragRaf = 0; pTrack.scrollLeft = dragTo; });
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (!dragOn) return;
      dragOn = false;
      if (performance.now() - lastT > 90) vel = 0;
      const l = snaps(), start = nearest(dragL, l);
      let i = nearest(pTrack.scrollLeft - vel * 260, l);
      if (i === start && Math.abs(pTrack.scrollLeft - dragL) > 50) i = start + (pTrack.scrollLeft > dragL ? 1 : -1);
      i = Math.max(0, Math.min(l.length - 1, i));
      pTrack.classList.remove('is-drag');
      glide(l[i], 0.75);
    });
    pTrack.addEventListener('click', e => { if (dragMoved) { e.preventDefault(); e.stopPropagation(); dragMoved = false; } }, true);
    pTrack.addEventListener('dragstart', e => e.preventDefault());
  }

  /* ---------------- services: interactive list ---------------- */
  const sxList = $('#svcList');
  if (sxList) {
    const sxItems = $$('.sx__item', sxList);
    const wide = window.matchMedia('(min-width: 901px)');
    const canHover = window.matchMedia('(hover: hover)');
    let sxCur = 0, sxTimer = 0, sxUser = false, sxSeen = false, sxVisible = false, sxHover = false;
    const TICK = 6000;
    const sxRestart = () => {
      clearTimeout(sxTimer);
      sxList.classList.remove('is-ticking');
      if (sxUser || !sxVisible || !wide.matches || sxHover || reduce) return;
      void sxList.offsetWidth;
      sxList.classList.add('is-ticking');
      sxTimer = setTimeout(() => sxSet((sxCur + 1) % sxItems.length), TICK);
    };
    function sxSet(i, fromUser) {
      if (fromUser) sxUser = true;
      const closing = !wide.matches && fromUser && i === sxCur && sxItems[i].classList.contains('is-on');
      sxCur = i;
      sxItems.forEach((it, k) => {
        const on = k === i && !closing;
        it.classList.toggle('is-on', on);
        $('.sx__row', it).setAttribute('aria-expanded', String(on));
        $('.sx__panel', it).classList.toggle('in', on && sxSeen);
      });
      sxRestart();
    }
    sxItems.forEach((it, k) => {
      const row = $('.sx__row', it);
      row.addEventListener('click', () => {
        sxSet(k, true);
        if (wide.matches) return;
        // the row above may have just closed: keep the opened row in view
        setTimeout(() => {
          const top = row.getBoundingClientRect().top;
          if (top < 84 || top > window.innerHeight * 0.6) {
            if (lenis) lenis.scrollTo(row, { offset: -90, duration: 0.8 });
            else window.scrollBy({ top: top - 90, behavior: reduce ? 'auto' : 'smooth' });
          }
        }, 580);
      });
      row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && wide.matches && canHover.matches && k !== sxCur) sxSet(k, true); });
    });
    sxList.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sxHover = true; sxRestart(); } });
    sxList.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { sxHover = false; sxRestart(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        sxVisible = en.isIntersecting;
        if (sxVisible && !sxSeen) { sxSeen = true; sxSet(sxCur); } else sxRestart();
      }, { threshold: 0.25 }).observe(sxList);
    } else { sxSeen = true; sxSet(0); }
    if (wide.addEventListener) wide.addEventListener('change', sxRestart);
  }

  /* ---------------- hidden bugs easter egg ---------------- */
  const hidden = $$('.hidden-bug');
  const countEl = $('#bugCount'), counterBtn = $('#bugCounter'), footBugs = $('#footBugs');
  $('#bugTotal').textContent = hidden.length;
  let found = 0;
  const QUIPS = ['Nice catch. That one was hiding in the hero.', 'Bug logged: severity low, embarrassment high.', 'Another one squashed. Steps to reproduce: scroll.', 'Good eye. Most people walk right past that one.', 'That was the last one. You think like a tester.'];
  hidden.forEach(b => {
    b.addEventListener('click', () => {
      if (b.classList.contains('caught')) return;
      b.classList.add('caught');
      found++;
      countEl.textContent = found;
      counterBtn.classList.remove('bump'); void counterBtn.offsetWidth; counterBtn.classList.add('bump');
      footBugs.textContent = (hidden.length - found) ? `${hidden.length - found} hiding on this page` : '0. You caught them all.';
      if (found === hidden.length) { counterBtn.classList.add('all'); toast('All 5 bugs caught. You think like a tester.', 4200); }
      else toast(`${QUIPS[Math.min(found - 1, QUIPS.length - 2)]} (${found}/${hidden.length})`);
    });
  });
  counterBtn.addEventListener('click', () => {
    if (found === hidden.length) toast('Zero known bugs left. Ship it.');
    else toast(`${hidden.length - found} bugs are still hiding on this page. Look closely.`);
  });

  /* ---------------- soft spotlight on cards ---------------- */
  if (finePointer) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.spot'); if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------- contact links: copy, shortcuts, quick actions ---------------- */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      try {
        const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
      } catch { return false; }
    }
  }
  const cLinks = $$(".link[data-copy]");
  async function copyLink(el, ev) {
    const ok = await copyText(el.dataset.copy);
    const txt = $('.link__copytxt', el);
    if (ev && !reduce) {
      const r = el.getBoundingClientRect(), dot = document.createElement('span');
      dot.className = 'ripple'; dot.style.left = ((ev.clientX || r.left + r.width / 2) - r.left) + 'px'; dot.style.top = ((ev.clientY || r.top + r.height / 2) - r.top) + 'px';
      el.appendChild(dot); setTimeout(() => dot.remove(), 950);
    }
    if (ok) {
      el.classList.add('copied'); if (txt) txt.textContent = 'Copied';
      toast(`${el.dataset.what[0].toUpperCase()}${el.dataset.what.slice(1)} copied`);
      clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('copied'); if (txt) txt.textContent = 'Copy'; }, 2000);
    } else toast(`Couldn't copy here. It's ${el.dataset.copy}`, 4200);
  }
  cLinks.forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('a')) return; // the Open / Write / Book button just follows its link
      copyLink(el, e);
    });
  });

  // quick actions palette
  const pal = $('#palette'), palInput = $('#paletteInput'), palList = $('#paletteList'), dock = $('#dock');
  const IC = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/></svg>',
  };
  const linkBy = k => cLinks.find(l => l.dataset.key === k);
  const goTo = id => { pal.hidden || closePal(); const t = $(id); if (!t) return; if (lenis) lenis.scrollTo(t, { offset: -20, duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4) }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const hireMail = $('.hire .btn');
  const ACTIONS = [
    { t: 'Copy email address', d: 'McEslam58@gmail.com', i: 'copy', k: 'E', run: () => copyLink(linkBy('e')) },
    { t: 'Copy LinkedIn link', d: 'linkedin.com/in/iezaky', i: 'copy', k: 'L', run: () => copyLink(linkBy('l')) },
    { t: 'Copy GitHub link', d: 'github.com/ieZaky', i: 'copy', k: 'G', run: () => copyLink(linkBy('g')) },
    { t: 'Copy Calendly link', d: '30-minute call', i: 'copy', k: 'B', run: () => copyLink(linkBy('b')) },
    { t: 'Write me an email', d: 'Opens your mail app', i: 'mail', run: () => { location.href = 'mailto:McEslam58@gmail.com'; } },
    { t: 'Start a freelance project', d: 'Email with a short brief to fill in', i: 'brief', run: () => { if (hireMail) location.href = hireMail.href; } },
    { t: 'Book a call', d: 'Pick a time on my calendar', i: 'cal', run: () => goTo('#book') },
    { t: 'See my services', d: 'What I can do for your team', i: 'go', run: () => goTo('#services') },
    { t: 'Play the bug hunt', d: 'Catch bugs, learn facts about me', i: 'play', run: () => goTo('#play') },
    { t: 'Back to the top', d: '', i: 'go', run: () => goTo('#top') },
  ];
  let shown = ACTIONS, sel = 0, lastFocus = null;
  function renderPal() {
    const q = palInput.value.trim().toLowerCase();
    shown = ACTIONS.filter(a => !q || (a.t + ' ' + a.d).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    palList.innerHTML = shown.length ? '<li class="palette__hl" role="presentation" aria-hidden="true"></li>' + shown.map((a, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}"><span class="pi">${IC[a.i]}</span><span>${a.t}${a.d ? `<small>${a.d}</small>` : ''}</span>${a.k ? `<kbd>${a.k}</kbd>` : '<span></span>'}</li>`).join('')
      : '<li class="palette__empty">Nothing matches. Try “email” or “call”.</li>';
    const hl = palList.querySelector('.palette__hl');
    if (hl) { hl.classList.add('is-instant'); moveHl(false); requestAnimationFrame(() => requestAnimationFrame(() => hl.classList.remove('is-instant'))); }
    palEdges();
  }
  // a soft highlight that glides between rows, and smooth wheel scrolling inside the list
  function moveHl(scroll) {
    const hl = palList.querySelector('.palette__hl'), li = palList.querySelector(`li[data-i="${sel}"]`);
    if (!hl || !li) return;
    hl.style.height = li.offsetHeight + 'px';
    hl.style.transform = `translate3d(0, ${li.offsetTop}px, 0)`;
    if (scroll) {
      const top = li.offsetTop - 8, bot = li.offsetTop + li.offsetHeight + 8 - palList.clientHeight;
      if (palList.scrollTop > top) palGlide(top); else if (palList.scrollTop < bot) palGlide(bot);
    }
  }
  function markSel(scroll) { $$('li[data-i]', palList).forEach((x, i) => x.setAttribute('aria-selected', String(i === sel))); moveHl(scroll); }
  let palTarget = 0, palRaf = 0;
  function palGlide(to) {
    const max = palList.scrollHeight - palList.clientHeight;
    palTarget = Math.max(0, Math.min(max, to));
    if (reduce) { palList.scrollTop = palTarget; return; }
    if (!palRaf) palRaf = requestAnimationFrame(palStep);
  }
  function palStep() {
    const cur = palList.scrollTop, nx = cur + (palTarget - cur) * 0.2;
    if (Math.abs(palTarget - nx) < 0.6) { palList.scrollTop = palTarget; palRaf = 0; return; }
    palList.scrollTop = nx; palRaf = requestAnimationFrame(palStep);
  }
  function palEdges() {
    const max = palList.scrollHeight - palList.clientHeight;
    palList.classList.toggle('is-scrolled', palList.scrollTop > 2);
    palList.classList.toggle('is-end', palList.scrollTop >= max - 2);
  }
  palList.addEventListener('scroll', palEdges, { passive: true });
  palList.addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const max = palList.scrollHeight - palList.clientHeight;
    if (max <= 0) { e.preventDefault(); return; }
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? palList.clientHeight : 1;
    palGlide((palRaf ? palTarget : palList.scrollTop) + e.deltaY * unit);
  }, { passive: false });
  function openPal() {
    lastFocus = document.activeElement; pal.hidden = false; palInput.value = ''; sel = 0; palList.scrollTop = 0; renderPal();
    if (lenis) lenis.stop(); setTimeout(() => palInput.focus(), 20);
  }
  function closePal() { pal.hidden = true; if (lenis) lenis.start(); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  function runSel(i = sel) { const a = shown[i]; if (!a) return; closePal(); setTimeout(a.run, 30); }
  $$('[data-open-palette]').forEach(b => b.addEventListener('click', openPal));
  pal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closePal(); const li = e.target.closest('li[data-i]'); if (li) runSel(+li.dataset.i); });
  pal.addEventListener('pointermove', e => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; markSel(false); } });
  palInput.addEventListener('input', () => { sel = 0; renderPal(); });
  palInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); markSel(true); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); markSel(true); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
    else if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    else if (e.key === 'Tab') e.preventDefault();
  });

  // single-key shortcuts, off while typing or while the game is being played
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (e.ctrlKey || e.metaKey) return;
    if (!pal.hidden) return;
    if (document.querySelector('#gField.is-playing')) return;
    if (k === '/') { e.preventDefault(); openPal(); return; }
    const el = linkBy(k); if (!el) return;
    copyLink(el); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  });

  // the dock shows once the visitor has scrolled past the hero, and hides over the contact section
  if (dock) {
    const contactSec = $('#contact');
    let pastHero = false, atContact = false;
    let shownDock = null, dockTick = false;
    const sync = () => { const v = pastHero && !atContact; if (v !== shownDock) { shownDock = v; dock.classList.toggle('show', v); } };
    window.addEventListener('scroll', () => { if (dockTick) return; dockTick = true; requestAnimationFrame(() => { dockTick = false; pastHero = window.scrollY > window.innerHeight * 0.8; sync(); }); }, { passive: true });
    if ('IntersectionObserver' in window && contactSec) new IntersectionObserver(([en]) => { atContact = en.isIntersecting; sync(); }, { threshold: 0.15 }).observe(contactSec);
  }

  /* after-hours showcase filter */
  const showChips = document.querySelectorAll('.show__chip');
  showChips.forEach(ch => ch.addEventListener('click', () => {
    const f = ch.dataset.filter;
    showChips.forEach(c => { const on = c === ch; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    document.querySelectorAll('.show__item').forEach(it => {
      const show = f === 'all' || it.dataset.kind === f;
      it.hidden = !show;
      if (show) it.classList.add('in');
    });
  }));

  /* expose for the game */
  window.__site = { toast, reduce, finePointer };
})();
