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
  const params = 'hide_event_type_details=1&hide_gdpr_banner=1&primary_color=2b3cff&text_color=111214&background_color=ffffff';
  const full = url + (url.includes('?') ? '&' : '?') + params;
  const open = document.getElementById('bookOpen');
  const btn = document.getElementById('bookBtn');
  if (btn) btn.href = url;
  if (open) { open.href = url; open.hidden = false; }
  // Calendly's booking page in a plain iframe: no third-party script, so blockers that stop widget.js don't break it
  const host = location.hostname || 'iezaky.github.io';
  const src = full + '&embed_type=Inline&embed_domain=' + encodeURIComponent(host);
  let started = false;
  function load() {
    if (started) return; started = true;
    const box = document.createElement('div');
    box.className = 'calendly-inline-widget';
    const f = document.createElement('iframe');
    f.src = src; f.title = 'Book a 30-minute call with Islam Zaky'; f.dataset.testid = 'calendly-frame';
    f.width = '100%'; f.height = '100%'; f.setAttribute('frameborder', '0');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    box.appendChild(f);
    card.appendChild(box);
    const fail = setTimeout(() => {
      if (card.classList.contains('loaded')) return;
      if (soon) soon.textContent = "the calendar is taking a while, use the button";
      box.remove();
    }, 15000);
    f.addEventListener('load', () => { clearTimeout(fail); card.classList.add('loaded'); });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' });
    io.observe(card);
  } else load();
})();
