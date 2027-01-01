/* Ascend Now 2.0 prototype: small, dependency-free motion layer. */
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const moving = () => root.classList.contains('motion');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  /* Numbers count up once, and always land on the exact text in the HTML. */
  const counters = new Map($$('[data-count]').map(el => [el, { text: el.textContent, raf: 0 }]));
  function count(el) {
    const c = counters.get(el), end = +el.dataset.count, dec = +el.dataset.dec, t0 = performance.now();
    cancelAnimationFrame(c.raf);
    const tick = now => {
      const p = clamp((now - t0) / 1200, 0, 1), v = end * (1 - Math.pow(1 - p, 4));
      if (p === 1 || !moving()) { el.textContent = c.text; return; }
      el.textContent = ('plain' in el.dataset ? String(Math.round(v)) :
        v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })) + el.dataset.suffix;
      c.raf = requestAnimationFrame(tick);
    };
    c.raf = requestAnimationFrame(tick);
  }

  /* One observer: each block plays when enough of it is on screen. */
  const blocks = $$('[data-in]');
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('in');
    if (moving()) $$('[data-count]', e.target).forEach(count);
  }), { threshold: 0.35, rootMargin: '0px 0px -6% 0px' });
  /* The university section is tall, so it waits for its cards rather than its heading. */
  const arm = () => blocks.forEach(b => {
    b.classList.remove('in');
    if (!b.classList.contains('unis')) io.observe(b);
    $$('[data-count]', b).forEach(el => { el.textContent = '0' + el.dataset.suffix; });
  });
  const track = $('.track'), unis = $('.unis');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) unis.classList.add('in');
  }, { threshold: 0.5 }).observe(track);

  /* How We Work: a path measured from the cards themselves, so it fits any layout. */
  const path = $('.path'), svg = $('svg', path), base = $('.base', svg), draw = $('.draw', svg), steps = $$('.step', path);
  let total = 0, stops = [], drawn = 0;
  function layout() {
    const c = steps.map(s => ({ x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight / 2, t: s.offsetTop, l: s.offsetLeft, b: s.offsetTop + s.offsetHeight }));
    const pts = [[c[0].x, c[0].y]], at = [0];
    for (let i = 1; i < c.length; i++) {
      const a = c[i - 1], b = c[i];
      if (a.t !== b.t) { const m = (a.b + b.t) / 2; pts.push([a.x, m], [b.x, m]); }
      pts.push([b.x, b.y]); at.push(pts.length - 1);
    }
    let len = 0; const acc = [0];
    for (let i = 1; i < pts.length; i++) { len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]); acc.push(len); }
    const d = 'M' + pts.map(p => p.join(' ')).join('L');
    base.setAttribute('d', d); draw.setAttribute('d', d);
    total = len; draw.style.strokeDasharray = len;
    if (!moving()) drawn = total;
    /* A step lights up when the line reaches its edge, not its centre. */
    stops = at.map((k, i) => i === 0 ? 1 : acc[k] - (c[i].t === c[i - 1].t ? steps[i].offsetWidth : steps[i].offsetHeight) / 2);
  }
  function paintPath() {
    draw.style.strokeDashoffset = total - drawn;
    let now = -1;
    steps.forEach((s, i) => { const on = drawn >= stops[i]; s.classList.toggle('done', on); if (on) now = i; });
    steps.forEach((s, i) => s.classList.toggle('now', moving() && i === now && !s.classList.contains('cta')));
  }

  /* Scroll-linked pieces share one frame loop that sleeps when nothing changes. */
  const climbers = $$('.climb'), hero = $('.hero'), adv = $('.advisor'), advArrow = $('.adv-arrow'), top = $('.top');
  let raf = 0;
  function frame() {
    raf = 0;
    const vh = innerHeight, y = scrollY;
    top.classList.toggle('slim', y > 40);
    if (!moving()) return;
    const h = clamp(y / (hero.offsetHeight || 1), 0, 1);
    if (h < 1) climbers.forEach(g => { g.style.transform = `translateY(${-g.dataset.climb * h}px)`; });
    const a = adv.getBoundingClientRect();
    if (a.top < vh && a.bottom > 0) advArrow.style.transform = `translate(${(a.bottom - vh) * -0.05}px, ${clamp(a.bottom - vh, -400, 1200) * 0.14}px)`;
    const r = path.getBoundingClientRect();
    const goal = clamp((vh * 0.78 - r.top) / (r.height + vh * 0.16), 0, 1) * total;
    drawn += (goal - drawn) * 0.16;
    if (Math.abs(goal - drawn) < 0.5) drawn = goal; else wake();
    paintPath();
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { layout(); paintPath(); wake(); }).observe(path);

  /* University picker and rail. */
  const cards = $$('.uni'), chips = $$('.chip'), say = $('#uni-say');
  const ease = () => (moving() ? 'smooth' : 'auto');
  const slide = x => track.scrollTo({ left: x, behavior: ease() });
  chips.forEach((chip, i) => chip.addEventListener('click', () => {
    const card = cards[i];
    chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
    cards.forEach(c => c.classList.toggle('pick', c === card));
    slide(card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2);
    const strip = chip.closest('ul');
    strip.scrollTo({ left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2, behavior: ease() });
    const [n, o] = $$('.rate b', card).map(b => b.textContent);
    say.textContent = `${$('h3', card).textContent}: acceptance rate ${n} nationally, ${o} for Ascend Now students.`;
    if (moving()) { unis.classList.add('in'); card.classList.add('reset'); card.style.setProperty('--d', '.2s'); void card.offsetWidth; card.classList.remove('reset'); }
  }));
  $('.prev').addEventListener('click', () => slide(track.scrollLeft - 640));
  $('.next').addEventListener('click', () => slide(track.scrollLeft + 640));
  const ends = () => { $('.prev').style.visibility = track.scrollLeft < 8 ? 'hidden' : ''; $('.next').style.visibility = track.scrollLeft > track.scrollWidth - track.clientWidth - 8 ? 'hidden' : ''; };
  track.addEventListener('scroll', ends, { passive: true }); ends();

  /* Menus. */
  const menus = $$('.menu'), nav = $('#nav'), burger = $('.burger'), wide = matchMedia('(min-width:1081px) and (hover:hover)');
  const set = (m, on) => { m.classList.toggle('open', on); $('button', m).setAttribute('aria-expanded', on); };
  const shut = but => menus.forEach(m => m !== but && set(m, false));
  const drawer = on => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; };
  menus.forEach(m => {
    let byHover = false;
    $('button', m).addEventListener('click', () => { const on = byHover || !m.classList.contains('open'); byHover = false; shut(m); set(m, on); });
    m.addEventListener('pointerenter', e => { if (wide.matches && e.pointerType === 'mouse') { byHover = !m.classList.contains('open'); shut(m); set(m, true); } });
    m.addEventListener('pointerleave', e => { if (wide.matches && e.pointerType === 'mouse') { byHover = false; set(m, false); } });
    m.addEventListener('focusout', e => { if (wide.matches && e.relatedTarget && !m.contains(e.relatedTarget)) set(m, false); });
  });
  burger.addEventListener('click', () => drawer(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = $('.menu.open');
    if (open) { const inside = open.contains(document.activeElement); set(open, false); if (inside) $('button', open).focus(); }
    else if (nav.classList.contains('open')) { drawer(false); burger.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) shut(); });

  /* Partner logos. */
  const belt = $('.belt'), pause = $('.pause');
  let held = false;
  const still = on => belt.classList.toggle('still', on);
  pause.addEventListener('click', () => { held = !held; still(held); pause.setAttribute('aria-pressed', held); });
  $('.logos').addEventListener('pointerenter', () => still(true));
  $('.logos').addEventListener('pointerleave', () => still(held));

  /* Form: checks the fields, sends nothing anywhere. */
  const form = $('#form'), note = $('.form-say');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('input,select,textarea', form).filter(f => { const no = !f.checkValidity(); f.setAttribute('aria-invalid', no); return no; });
    note.classList.toggle('bad', !!bad.length);
    note.textContent = bad.length ? 'Please complete the highlighted fields, and check that the email address is correct.' : 'This is a prototype, so nothing was sent.';
    if (bad.length) bad[0].focus();
  });
  form.addEventListener('input', e => e.target.checkValidity() && $$(`[name="${e.target.name}"]`, form).forEach(f => f.removeAttribute('aria-invalid')));

  /* Prototype review controls. */
  const toggle = $('#motion');
  function show(on) {
    root.classList.toggle('motion', on);
    toggle.setAttribute('aria-pressed', on);
    toggle.textContent = on ? 'Motion on' : 'Motion off';
    if (on) { drawn = 0; arm(); unis.classList.toggle('in', false); inView(); }
    else {
      io.disconnect();
      climbers.forEach(g => { g.style.transform = ''; }); advArrow.style.transform = '';
      counters.forEach((c, el) => { cancelAnimationFrame(c.raf); el.textContent = c.text; });
      drawn = total; paintPath();
    }
    wake();
  }
  const inView = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    const r = track.getBoundingClientRect();
    if (r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3) unis.classList.add('in');
  }));
  toggle.addEventListener('click', () => show(!moving()));
  $('#replay').addEventListener('click', () => { io.disconnect(); show(true); });

  layout();
  show(moving());
})();
