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

  /* How We Work. Unpinned it is a grid joined by a line; pinned it is a climb. */
  const how = $('.how'), path = $('.path'), svg = $('svg', path), base = $('.base', svg), draw = $('.draw', svg), tip = $('.tip', svg), steps = $$('.step', path), drift = $$('.drift i'), howText = $('.how .wrap>p');
  let total = 0, nodes = [], acc = [];
  /* Pinned, each stretch is its own path, so a frame redraws one stretch and not the whole climb. */
  const legs = steps.map(() => { const l = draw.cloneNode(); svg.insertBefore(l, tip); return l; });
  function layoutPath() {
    nodes = steps.map(s => ({ x: s.offsetLeft + s.offsetWidth / 2, y: s.offsetTop + s.offsetHeight / 2, t: s.offsetTop, b: s.offsetTop + s.offsetHeight }));
    const c = nodes; let d;
    if (pinned()) {
      const lead = phone.matches ? 260 : 620;
      d = `M${c[0].x - lead} ${c[0].y + 130}C${c[0].x - lead / 2} ${c[0].y + 130} ${c[0].x - lead / 2} ${c[0].y} ${c[0].x} ${c[0].y}`;
      legs[0].setAttribute('d', d); acc = [legs[0].getTotalLength()];
      for (let i = 1; i < c.length; i++) {
        const m = (c[i].x - c[i - 1].x) * 0.62;
        const bend = `C${c[i - 1].x + m} ${c[i - 1].y} ${c[i].x - m} ${c[i].y} ${c[i].x} ${c[i].y}`;
        d += bend;
        legs[i].setAttribute('d', `M${c[i - 1].x} ${c[i - 1].y}${bend}`); acc.push(acc[i - 1] + legs[i].getTotalLength());
      }
      draw.removeAttribute('d');
    } else {
      legs.forEach(l => l.removeAttribute('d'));
      d = `M${c[0].x} ${c[0].y}`;
      for (let i = 1; i < c.length; i++) {
        const a = c[i - 1], b = c[i];
        if (a.t !== b.t) { const m = (a.b + b.t) / 2; d += `L${a.x} ${m}L${b.x} ${m}`; }
        d += `L${b.x} ${b.y}`;
      }
      draw.setAttribute('d', d);
    }
    base.setAttribute('d', d);
    total = acc.at(-1);
  }

  const open = $('.open'), hero = $('.hero'), heroText = $('.hero-t'), art = $('.art'), climbers = $$('.climb'), portal = $('.portal'), pImg = $('image', portal), pNavy = $('path', portal);
  const stats = $('.stats'), wins = $('.wins'), panes = $$('.wins>li').map(li => ({ li, win: $('.win', li), img: $('.win img', li), tint: $('.win i', li), tag: $('.win span', li), say: $('.say', li) }));
  let paneMax = 0, paneShut = 0, winMax = 0;
  /* The introduction is a copy of the service cards, so the frames always line up. */
  const svcs = $$('.svc'), svcStage = $('.svc-stage'), front = document.createElement('div');
  front.className = 'svc-front'; front.inert = true; front.setAttribute('aria-hidden', 'true');
  front.append($('.wide', svcStage).cloneNode(true)); $$('ul', front).forEach(u => u.remove()); svcStage.append(front);
  const fronts = $$('.svc', front);
  const quotes = $('.quotes'), quotesIn = $('.quotes-stage'), caseBox = $('.cases'), cases = $$('.case'), why = $('.why'), whyIn = $('.why-stage'), video = $('.video'), growBox = $('.grow'), growIn = $('.grow .wide');
  let from = null;
  const adv = $('.advisor'), advArrow = $('.adv-arrow'), form0 = $('#form'), top = $('.top'), bar = $('.progress'), pCard = $('.p-card'), pArrows = $('.p-arrows'), belt0 = $('.belt-v');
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
    fronts.forEach((f, i) => { f.style.height = svcs[i].offsetHeight + 'px'; });
    if (pinned() && !phone.matches) {
      const s = whyIn.getBoundingClientRect(), v = video.getBoundingClientRect();
      from = [v.top - s.top, s.right - v.right, s.bottom - v.bottom, v.left - s.left];
    }
    if (pinned()) {
      const size = phone.matches ? 'offsetHeight' : 'offsetWidth';
      paneMax = panes[0].li[size]; paneShut = (wins[size] - paneMax) / 4; winMax = panes[0].win[size];
    }
    layoutPath();
  }

  /* One frame loop for everything linked to scroll. Values ease towards the scroll
     position, and the loop stops as soon as nothing is moving. */
  const eased = {};
  let raf = 0, busy = false, mx = 0, my = 0, lastY = scrollY;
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
    const R = { open: near(open), stats: near(stats), svc: near(svcStage.parentNode), how: near(how), quotes: near(quotes), cases: near(caseBox), why: near(why), grow: near(growBox), adv: near(adv), card: near(pCard) };
    const stageTop = R.open && hero.offsetHeight;
    const max = root.scrollHeight - vh;
    put(bar, 'transform', `scaleX(${(y / max).toFixed(4)})`);

    if (R.open && pinned()) {
      const wide = !phone.matches;
      const at = wide ? -R.open.top : -(R.open.top + stageTop);
      const z = wide ? ease('zoom', span(at, vh * 0.04, vh * 0.95), 0.2) : 1;
      const raw = ease('roll', wide ? span(at, vh * 1.5, vh * 3.5) * 4 : span(at, vh * 0.1, vh * 2.1) * 4, 0.14);
      const rk = Math.min(3, Math.floor(raw)), pos = rk + soft(span(raw - rk, 0.22, 0.78));
      if (wide && artBox) {
        const e = soft(z), s = Math.pow(grow, e), cx = artBox.x + artBox.w * 0.5254, cy = artBox.y + artBox.h * 0.5667;
        put(heroText, 'transform', `translate3d(${-170 * e}px,0,0)`); put(heroText, 'opacity', (1 - span(z, 0.08, 0.42)).toFixed(3));
        put(portal, 'visibility', z > 0.005 && z < 1 ? 'visible' : 'hidden');
        put(portal, 'transform', `translate3d(${(vw / 2 - cx) * out(z)}px,${(vh / 2 - cy) * out(z)}px,0) scale(${s})`);
        put(pNavy, 'opacity', span(z, 0.12, 0.5).toFixed(3)); put(pImg, 'visibility', z > 0.5 ? 'hidden' : 'visible');
        put(stats, 'visibility', z > 0.76 ? 'visible' : 'hidden');
        put(stats, 'background', z === 1 ? 'var(--navy)' : 'transparent');
        const px = ease('mx', mx, 0.08), py = ease('my', my, 0.08);
        climbers.forEach((g, i) => {
          const dir = i === 0 ? -1 : i === 2 ? 1 : 0;
          put(g, 'transform', `translate(${(px * g.dataset.depth + dir * 260 * e).toFixed(2)}px,${(py * g.dataset.depth * 0.6 + (i === 1 ? 0 : 320 * e)).toFixed(2)}px)`);
          put(g, 'opacity', i === 1 && z > 0.005 ? '0' : (1 - span(z, 0.15, 0.55)).toFixed(3));
        });
      }
      /* The row opens from the middle, then one window opens as the one before it closes. */
      const door = ease('door', wide ? span(at, vh * 0.9, vh * 1.4) : span(vh - R.stats?.top, vh * 0.15, vh * 0.95), 0.2);
      put(wins, 'clip-path', `inset(0 ${(50 * (1 - soft(door))).toFixed(2)}%)`);
      const axis = wide ? v => `translate3d(${v.toFixed(1)}px,0,0)` : v => `translate3d(0,${v.toFixed(1)}px,0)`;
      let edge = 0;
      panes.forEach((o, i) => {
        const f = clamp(1 - Math.abs(i - pos), 0, 1);
        put(o.li, 'transform', axis(edge)); edge += paneShut + (paneMax - paneShut) * f;
        /* A closed window shows the middle of its photo. */
        const shift = axis(-(winMax - paneShut) / 2 * (1 - f)); put(o.img, 'transform', shift); put(o.tint, 'transform', shift);
        put(o.tint, 'opacity', (0.62 * (1 - f)).toFixed(3)); put(o.tag, 'opacity', (1 - span(f, 0, 0.35)).toFixed(3));
        put(o.say, 'opacity', span(f, 0.55, 0.95).toFixed(3));
      });
    }

    /* The navy introduction lifts away from the finished cards. */
    if (R.svc && pinned() && !phone.matches) put(front, 'clip-path', `inset(0 0 ${(100 * soft(ease('svc', span(-R.svc.top, vh * 0.3, vh * 1.1), 0.2))).toFixed(2)}% 0)`);

    if (R.how) {
      if (pinned()) {
        const q = ease('how', span(-R.how.top, vh * 0.05, R.how.height - vh * (phone.matches ? 1.12 : 2.32)) * 5, 0.13);
        const k = Math.min(4, Math.floor(q)), f = soft(span(q - k, 0.12, 0.88));
        const enter = span(vh - R.how.top, vh * 0.35, vh);
        const len = q === 0 ? acc[0] * enter : mix(acc[k], acc[k + 1], f);
        const cx = mix(nodes[k].x, nodes[k + 1].x, f), cy = mix(nodes[k].y, nodes[k + 1].y, f);
        const fx = vw * (phone.matches ? 0.5 : 0.56), fy = vh * (phone.matches ? 0.66 : 0.6);
        put(path, 'transform', `translate3d(${(fx - cx).toFixed(1)}px,${(fy - cy).toFixed(1)}px,0)`);
        legs.forEach((l, i) => {
          const from = i ? acc[i - 1] : 0, size = acc[i] - from, t = clamp(len - from, 0, size);
          put(l, 'visibility', t > 0 ? 'visible' : 'hidden'); put(l, 'stroke-dasharray', `${size} ${size}`); put(l, 'stroke-dashoffset', (size - t).toFixed(1));
        });
        const leg = Math.max(0, acc.findIndex(v => len <= v + 0.01)), at = len - (leg ? acc[leg - 1] : 0), ahead = at < 6;
        const a = legs[leg].getPointAtLength(at), c2 = legs[leg].getPointAtLength(ahead ? at + 6 : at - 6), b = ahead ? { x: 2 * a.x - c2.x, y: 2 * a.y - c2.y } : c2;
        tip.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 57.2958 + 90})`);
        if (phone.matches) put(howText, 'opacity', (1 - span(q, 0.1, 0.45)).toFixed(3));
        const on = Math.round(mix(k, k + 1, f));
        steps.forEach((s, i) => { s.classList.toggle('done', i < on); s.classList.toggle('now', i === on); });
        drift.forEach((g, i) => put(g, 'transform', `translate3d(0,${(-q * vh * [0.13, 0.26, 0.2][i]).toFixed(1)}px,0)`));
      }
    }

    if (R.quotes && pinned() && !phone.matches) put(quotesIn, 'clip-path', `inset(0 ${(50 * (1 - soft(ease('quotes', span(-R.quotes.top, 0, vh * 0.85), 0.2)))).toFixed(2)}%)`);

    if (R.cases && pinned()) {
      const on = -R.cases.top < vh * -0.4 ? -1 : clamp(Math.floor(-R.cases.top / vh), 0, 2);
      cases.forEach((c, i) => c.classList.toggle('on', i === on));
    }

    /* The video frame grows until it is the page, then its text arrives. */
    if (pinned() && phone.matches) { if (R.grow) put(growBox, 'clip-path', `inset(0 ${(5 * (1 - soft(ease('grow', span(vh - R.grow.top, vh * 0.1, vh * 0.7))))).toFixed(2)}% round ${R.grow.top < vh * 0.3 ? 0 : 10}px)`); }
    else if (R.why && pinned() && from) {
      const t = ease('grow', span(-R.why.top, vh * 0.3, vh * 1.15), 0.2), e = 1 - soft(t), say = span(t, 0.78, 1);
      put(growBox, 'visibility', t > 0 ? 'visible' : 'hidden'); put(growBox, 'opacity', span(t, 0, 0.1).toFixed(3));
      put(growBox, 'clip-path', `inset(${from.map(n => (n * e).toFixed(1) + 'px').join(' ')} round ${(10 * e).toFixed(1)}px)`);
      put(growIn, 'opacity', say.toFixed(3));
    }
    if (R.card) {
      const t = soft(ease('card', span(vh - R.card.top, 0, vh * 0.55)));
      put(pCard, 'transform', `translate3d(0,${(80 * (1 - t)).toFixed(1)}px,0) scale(${mix(0.86, 1, t).toFixed(3)})`);
      put(pArrows, 'transform', `translate3d(${(260 * (1 - t)).toFixed(1)}px,${(260 * (1 - t)).toFixed(1)}px,0) scale(${mix(1.5, 1, t).toFixed(3)})`);
      put(belt0, 'transform', `translate3d(${(ease('belt', clamp((y - lastY) * -1.4, -90, 90), 0.1)).toFixed(1)}px,0,0)`);
    }
    if (R.adv) {
      const t = ease('adv', span(vh - R.adv.top, 0, vh * 1.25)), f = out(span(t, 0.1, 0.62));
      put(advArrow, 'transform', `translate3d(${(520 * (1 - soft(t))).toFixed(1)}px,${(520 * (1 - soft(t))).toFixed(1)}px,0)`);
      put(form0, 'transform', `translate3d(0,${(150 * (1 - f)).toFixed(1)}px,0) rotate(${(3 * (1 - f)).toFixed(2)}deg)`);
    }
    lastY = y;
    if (busy) wake();
  }
  /* A closed window can also be clicked open. */
  panes.forEach((o, i) => o.win.addEventListener('click', () => {
    if (!pinned()) return;
    const vh = innerHeight, start = open.getBoundingClientRect().top + scrollY, f = i / 4;
    scrollTo({ top: phone.matches ? start + hero.offsetHeight + vh * mix(0.1, 2.1, f) : start + vh * mix(1.5, 3.5, f), behavior: 'smooth' });
  }));
  addEventListener('scroll', wake, { passive: true });
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; wake(); } });
  /* Links inside pinned scenes: keyboard focus moves the page to where each one shows. */
  const reveal = (el, to) => el.addEventListener('focus', () => { if (pinned() && el.matches(':focus-visible')) scrollTo({ top: to(), behavior: 'instant' }); });
  const topOf = el => el.getBoundingClientRect().top + scrollY;
  reveal($('.cta .btn'), () => topOf(how) + how.offsetHeight - innerHeight * (phone.matches ? 1.05 : 2.2));
  cases.forEach((c, i) => reveal($('.btn', c), () => topOf(caseBox) + innerHeight * (i + 0.3)));
  $$('.svc a').forEach(a => reveal(a, () => phone.matches ? topOf(a) - innerHeight / 2 : topOf(svcStage.parentNode) + innerHeight * 1.2));
  reveal(video, () => phone.matches ? topOf(video) - innerHeight / 3 : topOf(why) + innerHeight * 0.1);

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

  /* Partner logos. */
  const belt = $('.belt'), pause = $('.partners .pause');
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
  function fit() {
    /* Pinned scenes need room; very short windows get the normal page. */
    root.classList.toggle('pinned', moving() && innerHeight >= 600);
    layout(); fan(); wake();
  }
  function show(on) {
    root.classList.toggle('motion', on);
    toggle.setAttribute('aria-pressed', on);
    toggle.textContent = on ? 'Motion on' : 'Motion off';
    wipe(); tip.removeAttribute('transform');
    if (on) { arm(); setAuto(!userPaused); }
    else {
      io.disconnect(); unis.classList.add('in');
      steps.forEach(s => s.classList.remove('now', 'done'));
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
    if (now === quotes && pinned() && !phone.matches) scrollBy({ top: innerHeight, behavior: 'instant' });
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
