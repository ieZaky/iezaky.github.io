/* Book a call: Calendly inline scheduler, loaded only when the section comes near */
(() => {
  'use strict';
  const card = document.getElementById('bookCard');
  if (!card) return;
  const url = (card.dataset.calendly || '').trim();
  const soon = card.querySelector('.book__soon');
  if (!/^https:\/\/calendly\.com\/[\w-]+/.test(url)) {
    if (soon) soon.textContent = 'scheduler coming soon';
    const b = document.getElementById('bookBtn'); if (b) b.hidden = true;
    return;
  }
  const params = 'hide_gdpr_banner=1&primary_color=2b3cff&text_color=111214&background_color=ffffff';
  const full = url + (url.includes('?') ? '&' : '?') + params;
  const open = document.getElementById('bookOpen');
  const btn = document.getElementById('bookBtn');
  if (btn) btn.href = url;
  if (open) { open.href = url; open.hidden = false; }
  let started = false;
  function load() {
    if (started) return; started = true;
    const box = document.createElement('div');
    box.className = 'calendly-inline-widget';
    card.appendChild(box);
    const s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onload = () => {
      try {
        window.Calendly.initInlineWidget({ url: full, parentElement: box });
        card.classList.add('loaded');
      } catch (e) { if (soon) soon.textContent = "the calendar can't load here, use the button"; }
    };
    s.onerror = () => { if (soon) soon.textContent = "the calendar can't load here, use the button"; box.remove(); };
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' });
    io.observe(card);
  } else load();
})();
