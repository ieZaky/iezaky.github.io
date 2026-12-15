/* Playwright-style locator picker for Inspect mode.
   Follows Playwright's recommended order: test id, role + accessible name, label,
   placeholder, alt text, title, text, then a scoped or CSS fallback.
   Every locator it returns is checked to match exactly one visible element. */
(function () {
  'use strict';

  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  const lower = s => norm(s).toLowerCase();

  /* ---------- visibility, as Playwright sees it ---------- */
  function isHiddenForA11y(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (n.getAttribute('aria-hidden') === 'true' || n.hidden || n.inert) return true;
      const cs = getComputedStyle(n);
      if (cs.display === 'none') return true;
      if (n === el && cs.visibility === 'hidden') return true;
    }
    return false;
  }
  function isVisible(el) {
    if (el.checkVisibility) { if (!el.checkVisibility({ visibilityProperty: true })) return false; }
    const r = el.getBoundingClientRect();
    return r.width > 0 || r.height > 0;
  }

  // a name given by the author (region and form only get a role when they have one)
  function authorName(el) {
    const lb = el.getAttribute('aria-labelledby');
    if (lb) { const t = norm(lb.split(/\s+/).map(id => { const n = document.getElementById(id); return n ? n.textContent : ''; }).join(' ')); if (t) return t; }
    return norm(el.getAttribute('aria-label') || el.getAttribute('title'));
  }

  /* ---------- implicit ARIA roles ---------- */
  const LANDMARK_SECTIONING = 'article, aside, main, nav, section';
  function roleOf(el) {
    const explicit = norm(el.getAttribute('role')).split(' ')[0];
    if (explicit && explicit !== 'none' && explicit !== 'presentation') return explicit;
    const tag = el.tagName.toLowerCase();
    switch (tag) {
      case 'a': case 'area': return el.hasAttribute('href') ? 'link' : null;
      case 'button': return 'button';
      case 'summary': return 'button';
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return 'heading';
      case 'img': return el.getAttribute('alt') === '' ? null : 'img';
      case 'svg': return el.getAttribute('aria-label') || el.querySelector(':scope > title') ? 'img' : null;
      case 'nav': return 'navigation';
      case 'main': return 'main';
      case 'aside': return 'complementary';
      case 'article': return 'article';
      case 'dialog': return 'dialog';
      case 'form': return authorName(el) ? 'form' : null;
      case 'section': return authorName(el) ? 'region' : null;
      case 'header': return el.closest(LANDMARK_SECTIONING) ? null : 'banner';
      case 'footer': return el.closest(LANDMARK_SECTIONING) ? null : 'contentinfo';
      case 'ul': case 'ol': case 'menu': return 'list';
      case 'li': return 'listitem';
      case 'table': return 'table';
      case 'tr': return 'row';
      case 'td': return 'cell';
      case 'th': return 'columnheader';
      case 'select': return el.multiple || el.size > 1 ? 'listbox' : 'combobox';
      case 'option': return 'option';
      case 'textarea': return 'textbox';
      case 'progress': return 'progressbar';
      case 'meter': return 'meter';
      case 'hr': return 'separator';
      case 'iframe': return null;
      case 'input': {
        const t = (el.getAttribute('type') || 'text').toLowerCase();
        if (['button', 'submit', 'reset', 'image'].includes(t)) return 'button';
        if (t === 'checkbox') return 'checkbox';
        if (t === 'radio') return 'radio';
        if (t === 'range') return 'slider';
        if (t === 'number') return 'spinbutton';
        if (t === 'search') return 'searchbox';
        if (t === 'hidden') return null;
        return 'textbox';
      }
    }
    return null;
  }
  const NAME_FROM_CONTENT = new Set(['button', 'cell', 'checkbox', 'columnheader', 'gridcell', 'heading', 'link', 'menuitem',
    'menuitemcheckbox', 'menuitemradio', 'option', 'radio', 'row', 'rowheader', 'switch', 'tab', 'tooltip', 'treeitem']);

  /* ---------- accessible name (the parts this site uses) ---------- */
  function textOf(node) {
    let out = '';
    node.childNodes.forEach(c => {
      if (c.nodeType === 3) out += c.textContent;
      else if (c.nodeType === 1) {
        if (c.getAttribute('aria-hidden') === 'true') return;
        const cs = getComputedStyle(c);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        if (c.tagName === 'IMG') out += ' ' + (c.getAttribute('alt') || '') + ' ';
        else if (c.getAttribute('aria-label')) out += ' ' + c.getAttribute('aria-label') + ' ';
        else { const block = cs.display !== 'inline'; out += (block ? ' ' : '') + textOf(c) + (block ? ' ' : ''); }
      }
    });
    return out;
  }
  function labelText(el) {
    const parts = [];
    if (el.id) document.querySelectorAll('label[for="' + CSS.escape(el.id) + '"]').forEach(l => parts.push(textOf(l)));
    const wrap = el.closest('label'); if (wrap) parts.push(textOf(wrap));
    return norm(parts.join(' '));
  }
  function nameOf(el, role) {
    const lb = el.getAttribute('aria-labelledby');
    if (lb) {
      const t = norm(lb.split(/\s+/).map(id => { const n = document.getElementById(id); return n ? textOf(n) : ''; }).join(' '));
      if (t) return t;
    }
    const al = norm(el.getAttribute('aria-label')); if (al) return al;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      const t = (el.getAttribute('type') || '').toLowerCase();
      if (['button', 'submit', 'reset'].includes(t)) return norm(el.value);
      const l = labelText(el); if (l) return l;
      return norm(el.getAttribute('title') || el.getAttribute('placeholder'));
    }
    if (tag === 'IMG') return norm(el.getAttribute('alt') || el.getAttribute('title'));
    if (tag === 'svg' || tag === 'SVG') { const t = el.querySelector(':scope > title'); if (t) return norm(t.textContent); }
    if (role === undefined) role = roleOf(el);
    if (role && NAME_FROM_CONTENT.has(role)) { const t = norm(textOf(el)); if (t) return t; }
    return norm(el.getAttribute('title'));
  }

  /* ---------- matching, to prove a locator is unique ---------- */
  const ROLE_SEL = {
    link: 'a[href], area[href]', button: 'button, summary, input[type=button], input[type=submit], input[type=reset], input[type=image]',
    heading: 'h1, h2, h3, h4, h5, h6', img: 'img, svg', navigation: 'nav', main: 'main', complementary: 'aside', article: 'article',
    region: 'section', form: 'form', banner: 'header', contentinfo: 'footer', list: 'ul, ol, menu', listitem: 'li',
    textbox: 'input, textarea', checkbox: 'input[type=checkbox]', radio: 'input[type=radio]', combobox: 'select', listbox: 'select',
    option: 'option', table: 'table', row: 'tr', cell: 'td', columnheader: 'th', slider: 'input[type=range]', searchbox: 'input[type=search]',
    spinbutton: 'input[type=number]', progressbar: 'progress', dialog: 'dialog', separator: 'hr'
  };
  function candidates(scope, sel) { return Array.from((scope || document).querySelectorAll(sel || '*')).filter(n => !n.closest('.inspector, .cursor')); }
  function nameMatches(actual, want, exact) { return exact ? norm(actual) === want : lower(actual).includes(lower(want)); }
  function byRole(scope, role, name, exact, level) {
    const sel = '[role="' + role + '"]' + (ROLE_SEL[role] ? ', ' + ROLE_SEL[role] : '');
    return candidates(scope, sel).filter(n => {
      if (roleOf(n) !== role) return false;
      if (level && n.tagName !== 'H' + level && n.getAttribute('aria-level') !== String(level)) return false;
      if (isHiddenForA11y(n)) return false;
      return name == null || nameMatches(nameOf(n, role), name, exact);
    });
  }
  function byAttr(scope, attr, val, exact) {
    return candidates(scope, '[' + attr + ']').filter(n => isVisible(n) && nameMatches(n.getAttribute(attr), val, exact));
  }
  function byLabel(scope, val, exact) {
    return candidates(scope, 'input, textarea, select').filter(n => isVisible(n) &&
      (nameMatches(labelText(n), val, exact) || nameMatches(n.getAttribute('aria-label') || '', val, exact)));
  }
  // getByText matches the element's text content, whitespace normalised
  function ownText(n) { return norm(n.textContent); }
  function byText(scope, val, exact) {
    // the innermost elements whose text contains the string, as Playwright resolves getByText
    const lw = lower(val);
    const hits = candidates(scope).filter(n => (n.textContent || '').toLowerCase().replace(/\s+/g, ' ').includes(lw) && !/^(SCRIPT|STYLE|HTML|BODY|HEAD|svg|SVG)$/.test(n.tagName) && isVisible(n) && nameMatches(ownText(n), val, exact));
    return hits.filter(n => !hits.some(m => m !== n && n.contains(m)));
  }

  /* ---------- building the locator ---------- */
  function shortName(name) {
    if (name.length <= 48) return name;
    const words = name.split(' '); let s = '';
    for (const w of words) { if ((s + ' ' + w).trim().length > 40) break; s = (s + ' ' + w).trim(); }
    return s || name.slice(0, 40);
  }
  function opts(o) {
    const parts = [];
    if (o.name != null) parts.push('name: ' + q(o.name));
    if (o.exact) parts.push('exact: true');
    if (o.level) parts.push('level: ' + o.level);
    return parts.length ? ', { ' + parts.join(', ') + ' }' : '';
  }
  function headingLevel(el) {
    const m = /^H([1-6])$/.exec(el.tagName); if (m) return +m[1];
    const a = el.getAttribute('aria-level'); return a ? +a : null;
  }

  // every strategy returns { code, find(scope) } or null
  function strategies(el) {
    const out = [];
    const tid = el.getAttribute('data-testid');
    if (tid) out.push({ code: 'getByTestId(' + q(tid) + ')', find: s => candidates(s, '[data-testid]').filter(n => n.getAttribute('data-testid') === tid) });

    const role = roleOf(el);
    if (role && !isHiddenForA11y(el)) {
      const full = nameOf(el, role);
      if (full) {
        const name = shortName(full);
        out.push({ code: 'getByRole(' + q(role) + opts({ name }) + ')', find: s => byRole(s, role, name, false) });
        if (name === full) out.push({ code: 'getByRole(' + q(role) + opts({ name, exact: true }) + ')', find: s => byRole(s, role, name, true) });
      } else if (role === 'heading') {
        const level = headingLevel(el);
        out.push({ code: 'getByRole(' + q(role) + opts({ level }) + ')', find: s => byRole(s, role, null, false, level) });
      } else {
        out.push({ code: 'getByRole(' + q(role) + ')', find: s => byRole(s, role, null, false) });
      }
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
      const l = labelText(el);
      if (l) out.push({ code: 'getByLabel(' + q(l) + ')', find: s => byLabel(s, l, false) });
      const ph = norm(el.getAttribute('placeholder'));
      if (ph) out.push({ code: 'getByPlaceholder(' + q(ph) + ')', find: s => byAttr(s, 'placeholder', ph, false) });
    }
    const alt = norm(el.getAttribute('alt'));
    if (alt) out.push({ code: 'getByAltText(' + q(alt) + ')', find: s => byAttr(s, 'alt', alt, false) });
    const title = norm(el.getAttribute('title'));
    if (title) out.push({ code: 'getByTitle(' + q(title) + ')', find: s => byAttr(s, 'title', title, false) });

    const txt = ownText(el);
    if (txt && !/^(SECTION|MAIN|BODY|ARTICLE|HEADER|FOOTER|NAV|UL|OL)$/.test(el.tagName)) {
      const t = shortName(txt);
      out.push({ code: 'getByText(' + q(t) + ')', find: s => byText(s, t, false) });
      if (t === txt) out.push({ code: 'getByText(' + q(t) + opts({ exact: true }) + ')', find: s => byText(s, t, true) });
    }
    return out;
  }

  function cssFor(el) {
    if (el.id && document.querySelectorAll('#' + CSS.escape(el.id)).length === 1) return '#' + CSS.escape(el.id);
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      if (n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) { parts.unshift('#' + CSS.escape(n.id)); break; }
      let s = n.tagName.toLowerCase();
      const cls = Array.from(n.classList).filter(c => /^[a-z][\w-]*$/i.test(c) && !/^(is-|on$|active|reveal|in$|hover)/.test(c))[0];
      if (cls) s += '.' + CSS.escape(cls);
      const p = n.parentElement;
      if (p) {
        const same = Array.from(p.children).filter(c => c.matches(s));
        if (same.length > 1) s += ':nth-of-type(' + (Array.from(p.children).filter(c => c.tagName === n.tagName).indexOf(n) + 1) + ')';
      }
      parts.unshift(s);
      if (document.querySelectorAll(parts.join(' > ')).length === 1) break;
    }
    return parts.join(' > ');
  }

  // nearest ancestor that makes a stable, readable scope (a landmark or a section with an id)
  function scopes(el) {
    const out = [];
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const tid = n.getAttribute('data-testid');
      if (tid) { out.push({ code: 'getByTestId(' + q(tid) + ')', node: n }); continue; }
      const r = roleOf(n), nm = r ? nameOf(n, r) : '';
      if (r && nm && ['region', 'navigation', 'dialog', 'form', 'article', 'listitem', 'complementary', 'banner', 'contentinfo'].includes(r)) {
        const loc = 'getByRole(' + q(r) + opts({ name: shortName(nm) }) + ')';
        if (byRole(document, r, shortName(nm), false).length === 1) { out.push({ code: loc, node: n }); continue; }
      }
      if (n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) out.push({ code: "locator('#" + CSS.escape(n.id) + "')", node: n });
    }
    return out;
  }

  function locatorFor(el) {
    // a frame: give the frame itself, ready for locators inside it
    if (el.tagName === 'IFRAME') return locatorOf(el) + '.contentFrame()';
    return locatorOf(el);
  }
  function locatorOf(el) {
    const list = strategies(el);
    // 1. a locator that is unique on the whole page
    for (const s of list) { const m = s.find(document); if (m.length === 1 && m[0] === el) return 'page.' + s.code; }
    // 2. the same locator, unique inside a named landmark or a section
    for (const sc of scopes(el)) {
      for (const s of list) { const m = s.find(sc.node); if (m.length === 1 && m[0] === el) return 'page.' + sc.code + '.' + s.code; }
    }
    // 3. the most readable locator with its position among the matches
    for (const s of list) {
      const m = s.find(document), i = m.indexOf(el);
      if (i >= 0 && m.length <= 6) return 'page.' + s.code + (i === 0 ? '.first()' : i === m.length - 1 ? '.last()' : '.nth(' + i + ')');
    }
    // 4. CSS as the last resort
    return 'page.locator(' + q(cssFor(el)) + ')';
  }

  /* ---------- which element the pointer means ---------- */
  const MEANINGFUL = 'a[href], button, input, select, textarea, summary, label, [role], [tabindex]:not([tabindex="-1"]), [data-testid], ' +
    'h1, h2, h3, h4, h5, h6, img, svg, canvas, iframe, video, li, p, blockquote, figcaption, dt, dd, td, th, kbd, code, small, strong, em, span, section, article, nav, header, footer, aside, form';
  function pick(target) {
    if (!target || target.nodeType !== 1) return null;
    if (target.closest('.inspector')) return null;
    // inside a control, the control is what a test would use
    const control = target.closest('a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="option"], [role="menuitem"], [role="checkbox"], [role="switch"]');
    if (control) return control;
    // an icon is only worth a locator when it has a name; otherwise use what holds it
    let n = target.closest('svg') || target;
    while (n && n !== document.body && n !== document.documentElement) {
      if (n.matches('svg') && !roleOf(n)) { n = n.parentElement; continue; }
      if (n.matches(MEANINGFUL) && (ownText(n) || roleOf(n) || n.matches('img, svg, canvas, iframe, video, [data-testid]') || n.id)) return n;
      n = n.parentElement;
    }
    return null;
  }

  window.pwLocator = { pick, locatorFor };
})();
