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
  }), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  const arm = () => blocks.forEach(b => {
    b.classList.remove('in');
    if (!b.classList.contains('unis')) io.observe(b); /* it has its own observer, on the cards */
    $$('[data-count]', b).forEach(el => { el.textContent = '0' + el.dataset.suffix; });
  });
  const marks = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { rootMargin: '0px 0px -22% 0px' });
  $$('mark').forEach(m => marks.observe(m));

  /* Inline styles written by motion are remembered, so switching motion off removes them all. */
  const touched = new Map();
  const put = (el, prop, val) => {
    let m = touched.get(el); if (!m) touched.set(el, m = {});
    if (m[prop] !== val) { m[prop] = val; el.style.setProperty(prop, val); }
  };
  const wipe = () => { touched.forEach((m, el) => Object.keys(m).forEach(k => el.style.removeProperty(k))); touched.clear(); };
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const soft = t => t * t * (3 - 2 * t);
  const out = t => 1 - Math.pow(1 - t, 3);
  const phone = matchMedia('(max-width:860px)');
  const pinned = () => root.classList.contains('pinned');

  const track = $('.track'), unis = $('.unis');

  /* How We Work: one line hops from step to step. CSS draws it when the section arrives. */
  const path = $('.path'), svg = $('svg', path), marksAt = $$('.step-h img', path);
  $('.draw', svg).setAttribute('pathLength', 1);
  function layoutPath() {
    const o = path.getBoundingClientRect(), c = marksAt.map(m => { const r = m.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; });
    const list = c[0].x === c[1].x;
    let d = `M${c[0].x} ${c[0].y}`;
    for (let i = 1; i < c.length; i++) d += list ? `L${c[i].x} ${c[i].y}` : `C${c[i - 1].x + 44} ${c[i - 1].y - 62} ${c[i].x - 84} ${c[i].y - 50} ${c[i].x} ${c[i].y}`;
    const e = c.at(-1);
    if (!list) { d += `C${e.x + 36} ${e.y - 54} ${e.x + 80} ${e.y - 50} ${e.x + 122} ${e.y - 92}`; $('.tip', svg).setAttribute('transform', `translate(${e.x + 122} ${e.y - 92}) rotate(45)`); }
    $('.base', svg).setAttribute('d', d); $('.draw', svg).setAttribute('d', d);
  }

  const open = $('.opening'), hero = $('.hero'), heroText = $('.hero-t'), art = $('.art'), climbers = $$('.climb'), portal = $('.portal'), pImg = $('image', portal), pNavy = $('path', portal);
  const stats = $('.stats'), stairs = $$('.stairs li');
  let stepTops = [];
  const adv = $('.advisor'), advArrow = $('.adv-arrow'), top = $('.top'), bar = $('.progress');
  let artBox = null, grow = 1;
  function layout() {
    if (pinned() && !phone.matches) {
      const s = $('.stage').getBoundingClientRect(), a = art.getBoundingClientRect();
      /* The drawing keeps its ratio inside the element, so measure the drawn area. */
      const k = Math.min(a.width / 710, a.height / 600), w = 710 * k, h = 600 * k;
      artBox = { x: a.left - s.left + (a.width - w) / 2, y: a.top - s.top + (a.height - h) / 2, w, h, k };
      Object.assign(portal.style, { left: artBox.x + 'px', top: artBox.y + 'px', width: w + 'px', height: h + 'px' });
      grow = Math.max(s.width / 2 / (122 * k), s.height / 2 / (205 * k)) * 1.12;
    }
    stepTops = stairs.map(li => li.offsetTop);
    layoutPath();
  }

  /* One frame loop for everything linked to scroll. Values ease towards the scroll
     position, and the loop stops as soon as nothing is moving. */
  const eased = {};
  let raf = 0, busy = false, mx = 0, my = 0;
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  const ease = (key, goal, k = 0.16) => {
    const was = eased[key] ?? goal, next = Math.abs(goal - was) < 0.0006 ? goal : was + (goal - was) * k;
    if (next !== goal) busy = true;
    return (eased[key] = next);
  };
  function frame() {
    raf = 0; busy = false;
    const vh = innerHeight, vw = innerWidth, y = scrollY;
    top.classList.toggle('slim', y > 40);
    if (!moving()) return;
    const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < vh + 200 ? r : null; };
    /* Read every position first, then write. */
    const R = { open: near(open), stats: near(stats), adv: near(adv) };
    const stageTop = R.open && hero.offsetHeight;
    const max = root.scrollHeight - vh;
    put(bar, 'transform', `scaleX(${(y / max).toFixed(4)})`);

    if (R.open && pinned()) {
      const wide = !phone.matches;
      const at = wide ? -R.open.top : -(R.open.top + stageTop);
      const z = wide ? ease('zoom', span(at, vh * 0.03, vh * 0.72), 0.2) : 1;
      if (wide && artBox) {
        const e = soft(z), s = Math.pow(grow, e), cx = artBox.x + artBox.w * 0.5254, cy = artBox.y + artBox.h * 0.5667;
        put(heroText, 'transform', `translate3d(${-170 * e}px,0,0)`); put(heroText, 'opacity', (1 - span(z, 0.08, 0.42)).toFixed(3));
        put(portal, 'visibility', z > 0.005 && z < 1 ? 'visible' : 'hidden');
        put(portal, 'transform', `translate3d(${(vw / 2 - cx) * out(z)}px,${(vh / 2 - cy) * out(z)}px,0) scale(${s})`);
        put(pNavy, 'opacity', span(z, 0.12, 0.5).toFixed(3)); put(pImg, 'visibility', z > 0.5 ? 'hidden' : 'visible');
        put(stats, 'visibility', z > 0.76 ? 'visible' : 'hidden');
        put(stats, 'background', z === 1 ? 'var(--ice)' : 'transparent');
        const px = ease('mx', mx, 0.08), py = ease('my', my, 0.08);
        climbers.forEach((g, i) => {
          const dir = i === 0 ? -1 : i === 2 ? 1 : 0;
          put(g, 'transform', `translate(${(px * g.dataset.depth + dir * 260 * e).toFixed(2)}px,${(py * g.dataset.depth * 0.6 + (i === 1 ? 0 : 320 * e)).toFixed(2)}px)`);
          put(g, 'opacity', i === 1 && z > 0.005 ? '0' : (1 - span(z, 0.15, 0.55)).toFixed(3));
        });
      }
      /* The steps rise one after another; on phones each row slides in as it arrives. */
      const rise = wide && ease('rise', span(at, vh * 0.56, vh * 1.25), 0.14);
      stairs.forEach((li, i) => {
        const t = wide ? span(rise, i * 0.15, i * 0.15 + 0.4) : ease('step' + i, R.stats ? span(vh - R.stats.top - stepTops[i], vh * 0.04, vh * 0.34) : 0, 0.2);
        put(li, 'transform', wide ? `translate3d(0,${(104 * (1 - out(t))).toFixed(2)}%,0)` : `translate3d(${(-104 * (1 - out(t))).toFixed(2)}%,0,0)`);
      });
    }

    if (R.adv) {
      const t = ease('adv', span(vh - R.adv.top, 0, vh * 1.1));
      put(advArrow, 'transform', `translate3d(${(520 * (1 - soft(t))).toFixed(1)}px,${(520 * (1 - soft(t))).toFixed(1)}px,0)`);
    }
    if (busy) wake();
  }
  addEventListener('scroll', wake, { passive: true });
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; wake(); } });
  /* University picker: plays by itself until someone takes over. */
  const cards = $$('.uni'), chips = $$('.chip'), say = $('#uni-say'), auto = $('.auto');
  const glide = () => (moving() ? 'smooth' : 'auto');
  let chosen = -1, userPaused = false;
  function choose(i, byUser) {
    const card = cards[i], chip = chips[i], strip = chip.closest('ul');
    chosen = i;
    chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
    cards.forEach(c => c.classList.toggle('pick', c === card));
    track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2, behavior: glide() });
    strip.scrollTo({ left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2, behavior: glide() });
    if (byUser) {
      const [n, o] = $$('.up b', card).map(b => b.textContent);
      say.textContent = `${$('h3', card).textContent}: acceptance rate ${n} nationally, ${o} for Ascend Now students.`;
      setAuto(false);
    }
    if (moving()) { card.classList.add('reset'); void card.offsetWidth; card.classList.remove('reset'); }
  }
  function setAuto(on) {
    userPaused = !on;
    unis.classList.toggle('playing', on);
    auto.textContent = on ? 'Pause' : 'Play';
    auto.setAttribute('aria-label', on ? 'Pause the university slideshow' : 'Play the university slideshow');
  }
  auto.removeAttribute('aria-pressed');
  auto.addEventListener('click', () => setAuto(userPaused));
  chips.forEach((c, i) => {
    c.addEventListener('click', () => choose(i, true));
    c.addEventListener('animationend', () => { if (!userPaused) choose((i + 1) % cards.length); });
  });
  $('.prev').addEventListener('click', () => choose(Math.max(0, chosen - 1), true));
  $('.next').addEventListener('click', () => choose(Math.min(cards.length - 1, chosen + 1), true));
  const rail = $('.rail');
  const hold = on => () => unis.classList.toggle('hold', on);
  rail.addEventListener('pointerenter', hold(true)); rail.addEventListener('pointerleave', hold(false));
  track.addEventListener('pointerdown', () => { if (!userPaused) setAuto(false); });
  track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) setAuto(false); }, { passive: true });
  let seen = false;
  new IntersectionObserver(([e]) => {
    unis.classList.toggle('in', e.isIntersecting || !moving());
    if (e.isIntersecting && !seen) { seen = true; choose(Math.max(2, chosen)); }
  }, { threshold: 0.35 }).observe(track);
  /* The centre card comes forward and its neighbours turn away. */
  function fan() {
    if (!moving()) return;
    const mid = track.scrollLeft + track.clientWidth / 2;
    cards.forEach(c => {
      const d = clamp((c.offsetLeft + c.offsetWidth / 2 - mid) / 320, -2.5, 2.5), n = Math.min(1, Math.abs(d));
      put(c, 'transform', `rotateY(${(clamp(d, -1, 1) * -24).toFixed(2)}deg) scale(${(1.08 - 0.2 * n).toFixed(3)})`);
      put(c, 'z-index', String(10 - Math.round(Math.abs(d) * 3)));
    });
  }
  track.addEventListener('scroll', fan, { passive: true });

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
  function fit() {
    /* Pinned scenes need room; very short windows get the normal page. */
    root.classList.toggle('pinned', moving() && innerHeight >= 600);
    layout(); fan(); wake();
  }
  function show(on) {
    root.classList.toggle('motion', on);
    toggle.setAttribute('aria-pressed', on);
    toggle.textContent = on ? 'Motion on' : 'Motion off';
    wipe();
    if (on) { arm(); setAuto(!userPaused); }
    else {
      io.disconnect(); unis.classList.add('in');
      cards.forEach(c => c.classList.remove('pick')); chips.forEach(c => c.setAttribute('aria-pressed', false)); seen = false;
      counters.forEach((c, el) => { cancelAnimationFrame(c.raf); el.textContent = c.text; });
    }
    fit();
    if (!on) requestAnimationFrame(() => track.scrollTo({ left: 0, behavior: 'instant' }));
  }
  toggle.addEventListener('click', () => {
    /* Scenes change the page height, so keep the section being viewed in place. */
    const secs = $$('main section, footer'), now = secs.filter(s => s.getBoundingClientRect().top < innerHeight / 2).pop();
    show(!moving());
    if (now && now !== hero) now.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  $('#replay').addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'instant' });
    for (const k in eased) delete eased[k];
    $$('mark').forEach(m => { m.classList.remove('in'); marks.unobserve(m); marks.observe(m); });
    root.classList.remove('motion'); void root.offsetWidth;
    show(true);
  });
  let w0 = innerWidth, h0 = innerHeight;
  addEventListener('resize', () => {
    /* Phone address bars change the height while scrolling; ignore that. */
    if (innerWidth === w0 && phone.matches && Math.abs(innerHeight - h0) < 160) return;
    w0 = innerWidth; h0 = innerHeight; wipe(); fit();
  });
  document.fonts?.ready.then(() => { layout(); wake(); });

  show(moving());
  if (moving()) layout();
})();
