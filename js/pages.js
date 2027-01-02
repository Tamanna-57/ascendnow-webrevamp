/* Light motion for the pages in site/: blocks rise in once, photos open like windows,
   numbers count up, cards lift. It reads the layout, so no page needs its own code. */
(() => {
  const root = document.documentElement, main = document.querySelector('main');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const moving = () => root.classList.contains('motion');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const sv = '<svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (!main) return;

  /* Questions. The first answer is open, as on the live site. */
  $$('.fr-accordion').forEach((list, a) => $$(':scope>*', list).forEach((li, i) => {
    const head = $('.fr-accordion__header', li), body = $('.fr-accordion__body', li);
    if (!head || !body) return;
    const set = on => { li.classList.toggle('an-open', on); head.setAttribute('aria-expanded', on); };
    body.id ||= `answer-${a}-${i}`;
    head.setAttribute('role', 'button'); head.tabIndex = 0; head.setAttribute('aria-controls', body.id);
    set(i === 0);
    const flip = () => { const on = !li.classList.contains('an-open'); $$(':scope>.an-open', list).forEach(o => o !== li && o.an(false)); set(on); };
    li.an = set;
    head.addEventListener('click', flip);
    head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  }));

  /* Sliders become a row with two arrows. */
  $$('.splide').forEach(s => {
    const row = $('.splide__list', s); if (!row) return;
    let o = {}; try { o = JSON.parse(s.dataset.splide); } catch { /* keep the defaults */ }
    if (o.fixedWidth) s.style.setProperty('--an-w', typeof o.fixedWidth === 'number' ? o.fixedWidth + 'px' : o.fixedWidth);
    else if (o.perPage) s.style.setProperty('--an-w', `max(${o.perPage > 3 ? 150 : 250}px,calc((100% - ${(o.perPage - 1) * 24}px)/${o.perPage}))`);
    if (o.gap) s.style.setProperty('--an-gap', typeof o.gap === 'number' ? o.gap + 'px' : o.gap === '0px' ? '24px' : o.gap);
    row.tabIndex = 0; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Cards, scroll sideways');
    const nav = document.createElement('div'); nav.className = 'an-arrows';
    nav.innerHTML = `<button type="button" class="back" aria-label="Previous">${sv}</button><button type="button" aria-label="Next">${sv}</button>`;
    s.after(nav);
    const [b, n] = nav.children;
    const go = d => row.scrollBy({ left: d * Math.max(200, row.clientWidth * 0.8), behavior: moving() ? 'smooth' : 'auto' });
    const fit = () => { const max = row.scrollWidth - row.clientWidth; nav.hidden = max < 8; nav.style.display = max < 8 ? 'none' : ''; b.disabled = row.scrollLeft < 4; n.disabled = row.scrollLeft > max - 4; };
    b.onclick = () => go(-1); n.onclick = () => go(1);
    row.addEventListener('scroll', fit, { passive: true }); new ResizeObserver(fit).observe(row);
  });
  $$('.fr-slider-custom-navigation').forEach(n => n.remove());

  /* Tabs */
  $$('.fr-tabs').forEach((box, t) => {
    const tabs = $$('.fr-tabs__link', box), panels = $$('.fr-tabs__content-item,.fr-tabs-bravo__content-item-wrapper', box).filter((p, i, all) => !all.some(q => q !== p && q.contains(p)));
    if (!tabs.length || tabs.length !== panels.length) return;
    tabs[0].parentElement.setAttribute('role', 'tablist');
    const pick = (i, focus) => tabs.forEach((b, k) => {
      const on = k === i; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      panels[k].classList.toggle('an-off', !on); panels[k].classList.toggle('active', on); panels[k].classList.toggle('an-show', on && focus !== undefined);
      if (on && focus) b.focus();
    });
    tabs.forEach((b, i) => {
      panels[i].id ||= `tab-${t}-${i}`; panels[i].setAttribute('role', 'tabpanel');
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', panels[i].id);
      b.addEventListener('click', () => pick(i, true));
      b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } });
    });
    pick(0);
  });

  /* Buttons that ask for an email address. The prototype sends nothing. */
  let pop;
  $$('[data-ask]').forEach(b => {
    if (b.tagName !== 'A' && b.tagName !== 'BUTTON') { b.setAttribute('role', 'button'); b.tabIndex = 0; b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }); }
    if (b.tagName === 'A') b.href = '#advisor';
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', e => {
      e.preventDefault();
      if (!pop) {
        pop = document.createElement('dialog'); pop.className = 'an-pop'; pop.setAttribute('aria-labelledby', 'an-pop-t');
        pop.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><h2 id="an-pop-t"></h2><form class="an-form" novalidate><label>Email<input type="email" name="email" autocomplete="email" required></label><p class="form-say" role="status"></p><button class="btn" type="submit">Send</button></form>';
        document.body.append(pop);
        const f = $('form', pop), say = $('.form-say', pop), i = $('input', pop);
        f.addEventListener('submit', ev => { ev.preventDefault(); const no = !i.checkValidity(); i.setAttribute('aria-invalid', no); say.classList.toggle('bad', no); say.textContent = no ? 'Please enter a correct email address.' : 'This is a prototype, so nothing was sent.'; if (no) i.focus(); });
        $('.x', pop).onclick = () => pop.close();
        pop.addEventListener('click', ev => { if (ev.target === pop) pop.close(); });
      }
      $('h2', pop).textContent = b.dataset.ask; $('.form-say', pop).textContent = ''; $('input', pop).removeAttribute('aria-invalid'); pop.showModal(); $('input', pop).focus();
    });
  });

  /* Find the repeated cards, and the blocks between them. */
  const sig = el => el.tagName + '.' + [...el.classList].filter(c => !/^brxe-|^an-|^id-|^(active|block|div)$/.test(c)).slice(0, 2).join('.');
  const same = el => { const k = [...el.children].filter(c => c.offsetWidth); return k.length > 1 && !/^(P|H\d|TBODY|TR|TABLE|FORM)$/.test(el.tagName) && k.filter(c => sig(c) === sig(k[0])).length >= k.length * 0.6 && k.every(c => /^(DIV|LI|ARTICLE|A|FIGURE|SECTION)$/.test(c.tagName)) && k[0].offsetHeight > (/^[UO]L$/.test(el.tagName) ? 150 : 70) ? k : null; };
  const blocks = [], faces = [];
  const box = el => { const c = getComputedStyle(el); return el.offsetWidth > 130 && el.offsetHeight > 90 && ((c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0) && (parseFloat(c.borderTopLeftRadius) > 3 || c.boxShadow !== 'none')); };
  function dress(el) {
    const inner = box(el) ? el : el.children.length === 1 && box(el.firstElementChild) ? el.firstElementChild : null;
    if (inner) { inner.classList.add('an-card'); if (inner.matches('a[href]') || $$('a[href]', inner).length === 1) inner.classList.add('an-link'); }
    /* Photos grow a little inside their own frame. Logos and icons stay still. */
    $$('img', el).forEach(i => {
      if (i.offsetWidth < 90 || /\.svg/.test(i.currentSrc || i.src)) return;
      const f = i.closest('figure') || i.parentElement, r = getComputedStyle(i).borderTopLeftRadius;
      if (/team|tutor|coach|member|face|profile/i.test(el.className + f.className) || r.includes('50%')) el.classList.add('an-face');
      else if (i.offsetWidth > el.offsetWidth * 0.85 && getComputedStyle(i).objectFit === 'cover' && f !== el) { f.classList.add('an-clip'); el.classList.add('an-zoom'); }
    });
  }
  /* In an article the text stays still, so it is easy to read. Headings, pictures and tables come in. */
  const prose = el => /^(P|UL|OL)$/.test(el.tagName) && [...el.parentElement.children].filter(c => /^(P|UL|OL|H\d)$/.test(c.tagName)).length > 6;
  function walk(el, depth) {
    if (prose(el)) return;
    const kids = [...el.children].filter(c => c.offsetWidth && c.offsetHeight && getComputedStyle(c).position !== 'absolute');
    const set = same(el);
    if (set) {
      const top = set[0].offsetTop; let i = 0, row = top;
      set.forEach(c => { dress(c); if (Math.abs(c.offsetTop - row) > 20) { row = c.offsetTop; i = 0; } blocks.push([c, Math.min(i++, 6)]); });
      return;
    }
    if (!kids.length || depth > 7 || /^(P|H\d|UL|OL|TABLE|FORM|FIGURE|IMG|A|BUTTON|BLOCKQUOTE|IFRAME)$/.test(el.tagName) || el.matches('.an-ask,.fr-accordion,.splide,.fr-tabs')) { blocks.push([el, 0]); return; }
    if (!$('img,figure', el) && el.offsetHeight < 260 && !kids.some(same)) { blocks.push([el, 0]); return; }
    kids.forEach(c => walk(c, depth + 1));
  }
  $$('section', main).filter(s => !s.parentElement.closest('section,.fr-accordion')).forEach((s, i) => (i || s.offsetHeight > innerHeight * 1.3) && walk(s, 0));
  if (!$('section', main)) walk(main, 0);

  /* Numbers that count up: short figures in large type, never years. */
  const nums = [];
  $$('p,div,span,h2,h3,h4,b,strong', main).forEach(el => {
    if (el.children.length || el.closest('table,li p,.an-form')) return;
    const m = el.textContent.trim().match(/^([$£]?)(\d[\d,]*)(\.\d+)?(\s?[%+kKMx]*\+?)$/);
    if (!m || (!m[1] && !m[4].trim() && !m[2].includes(','))) return;
    if (parseFloat(getComputedStyle(el).fontSize) < 22) return;
    nums.push({ el, text: el.textContent, pre: m[1], end: parseFloat(m[2].replace(/,/g, '') + (m[3] || '')), dec: m[3] ? m[3].length - 1 : 0, comma: m[2].includes(','), suf: m[4] });
  });
  function count(n) {
    const t0 = performance.now(), w = n.el.offsetWidth;
    if (getComputedStyle(n.el).display !== 'inline') n.el.style.minWidth = w + 'px';
    n.el.classList.add('an-num');
    const tick = now => {
      const p = clamp((now - t0) / 1100, 0, 1), v = n.end * (1 - Math.pow(1 - p, 4));
      if (p === 1 || !moving()) { n.el.textContent = n.text; n.el.style.minWidth = ''; return; }
      n.el.textContent = n.pre + v.toLocaleString('en-US', { useGrouping: n.comma, minimumFractionDigits: n.dec, maximumFractionDigits: n.dec }) + n.suf;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const done = el => { el.classList.remove('an-go', 'an-photo', 'an-wait'); el.style.removeProperty('--an-i'); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    /* A block already passed, by a link or a fast scroll, simply shows. */
    if (e.boundingClientRect.bottom < 0) { done(e.target); return; }
    e.target.classList.remove('an-wait'); e.target.classList.add('an-go');
  }), { rootMargin: '99999px 0px -8% 0px' });
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cio.unobserve(e.target); if (moving()) count(nums.find(n => n.el === e.target)); } }), { rootMargin: '0px 0px -10% 0px' });
  main.addEventListener('animationend', e => { if (e.target.classList.contains('an-go')) done(e.target); });
  function arm() {
    const y = innerHeight * 0.92;
    /* Read every position first, then write. */
    blocks.map(([el, i]) => [el, i, el.getBoundingClientRect()]).forEach(([el, i, r]) => {
      if (r.top < y) return;
      const pic = el.matches('figure,img') || (el.children.length === 1 && el.firstElementChild.matches('img'));
      el.classList.add('an-wait'); if (pic && r.width > 220) el.classList.add('an-photo');
      if (i) el.style.setProperty('--an-i', i);
      io.observe(el);
    });
    nums.forEach(n => cio.observe(n.el));
  }
  function still() { io.disconnect(); cio.disconnect(); blocks.forEach(([el]) => done(el)); }

  /* Top bar: slimmer once the page moves, with a line for how far down the page you are. */
  const top = $('.top'), bar = $('.progress'), pic = $('.an-hero figure');
  let raf = 0, mx = 0, my = 0, x = 0, yy = 0;
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  function frame() {
    raf = 0; const y = scrollY, max = root.scrollHeight - innerHeight;
    top.classList.toggle('slim', y > 40);
    if (!moving()) return;
    bar.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
    /* The picture in the first section leans a little towards the pointer. */
    if (pic && y < innerHeight) {
      x += (mx - x) * 0.09; yy += (my - yy) * 0.09;
      pic.style.setProperty('--an-x', x.toFixed(2) + 'px'); pic.style.setProperty('--an-y', yy.toFixed(2) + 'px');
      if (Math.abs(mx - x) + Math.abs(my - yy) > 0.05) wake();
    }
  }
  addEventListener('scroll', wake, { passive: true });
  if (pic) pic.closest('section').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth - 0.5) * -18; my = (e.clientY / innerHeight - 0.5) * -14; wake(); } });

  const toggle = $('#motion');
  function show(on) {
    root.classList.toggle('motion', on); toggle.setAttribute('aria-pressed', on); toggle.textContent = on ? 'Motion on' : 'Motion off';
    on ? arm() : still(); wake();
  }
  toggle.addEventListener('click', () => { const on = !moving(); try { on ? sessionStorage.removeItem('still') : sessionStorage.setItem('still', 1); } catch { /* private window */ } show(on); });
  addEventListener('beforeprint', still);
  show(moving());
})();
