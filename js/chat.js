/* Uppy, the chat helper. Questions go to api/chat.js. If that cannot be reached, the
   prepared answers in js/guide.js are used, so the window is never a dead end. */
(() => {
  const guide = window.UppyGuide, root = document.documentElement;
  if (!guide) return;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  /* Uppy is the arrow from the Ascend Now logo with a face, arms and a graduation cap. */
  const pal = cls => `<svg class="up-pal ${cls || ''}" viewBox="0 0 120 140" aria-hidden="true" focusable="false"><g class="up-all">
    <path d="M47 116v13M73 116v13" stroke="#fa834c" stroke-width="9" stroke-linecap="round"/><path d="M42 132h9M72 132h9" stroke="#fa834c" stroke-width="10" stroke-linecap="round"/>
    <g class="up-arm-l"><path d="M33 91 17 102" stroke="#00b0e6" stroke-width="10" stroke-linecap="round"/></g>
    <g class="up-arm-r"><path d="M87 91 103 102" stroke="#00b0e6" stroke-width="10" stroke-linecap="round"/></g>
    <path d="M60 30 104 73H84v36H36V73H16Z" fill="#00b0e6" stroke="#00b0e6" stroke-width="16" stroke-linejoin="round"/>
    <g class="up-eyes"><circle cx="46" cy="70" r="11" fill="#fff"/><circle cx="74" cy="70" r="11" fill="#fff"/><g class="up-look"><circle cx="48" cy="71" r="6" fill="#24326b"/><circle cx="72" cy="71" r="6" fill="#24326b"/><circle cx="50" cy="68.5" r="2" fill="#fff"/><circle cx="74" cy="68.5" r="2" fill="#fff"/></g></g>
    <path d="M50 89q10 11 20 0" fill="none" stroke="#24326b" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="35" cy="86" r="5" fill="#ffab8c"/><circle cx="85" cy="86" r="5" fill="#ffab8c"/>
    <path d="M42 25v10q18 9 36 0V25" fill="#a9c63d"/><path d="M60 6 92 20 60 34 28 20Z" fill="#c9e265" stroke="#c9e265" stroke-width="4" stroke-linejoin="round"/><path d="M60 20 86 23v14" fill="none" stroke="#fa834c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="86" cy="40" r="4" fill="#fa834c"/>
  </g></svg>`;
  const ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* Opens a page of the website, like the arrows in the services cards. */
  const OUT = ARROW.replace('M3 8h10M9 4l4 4-4 4', 'M4 12 12 4M5.5 4H12v6.5');

  const open = el('button', 'up-open'); open.type = 'button';
  open.setAttribute('aria-haspopup', 'dialog'); open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', 'uppy');
  open.innerHTML = pal('up-wave') + '<span class="up-long">Find what you need</span><span class="up-short">Find it here</span>';
  const box = el('div', 'up-box'); box.id = 'uppy';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'uppy-name');
  box.innerHTML = `<div class="up-head">${pal()}<div><h2 id="uppy-name" tabindex="-1">Uppy</h2><p>Your guide</p></div>
      <button type="button" class="up-again" hidden>Start again</button>
      <button type="button" class="up-shut" aria-label="Close chat"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></div>
    <div class="up-log" role="log" aria-label="Chat with Uppy" tabindex="0"></div>
    <form class="up-form"><label class="sr" for="uppy-ask">Your question</label><div><textarea id="uppy-ask" rows="1" maxlength="500" placeholder="Or type your question" enterkeyhint="send" autocomplete="off"></textarea><button type="submit" aria-label="Send question"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 18V4M5 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      <p>Uppy is an AI helper and can make mistakes. Please don’t share personal details.</p></form>`;
  document.body.append(open, box);
  const log = box.querySelector('.up-log'), form = box.querySelector('form'), ask = box.querySelector('textarea'), again = box.querySelector('.up-again'), face = box.querySelector('.up-head .up-pal');
  const phone = matchMedia('(max-width:620px)');
  let talk = [], busy = null;

  /* Answers are added as text, never as HTML. Only **bold** and "- " lists are understood. */
  const inline = (to, s) => s.split(/(\*\*[^*]+\*\*)/).forEach(x => x && to.append(/^\*\*.+\*\*$/.test(x) ? el('strong', '', x.slice(2, -2)) : x.replace(/\*\*/g, '')));
  function prose(to, text) {
    let list = null;
    text.replace(/(\w)'(?=\w)/g, '$1’').split('\n').map(l => l.trim()).forEach(l => {
      if (!l) { list = null; return; }
      if (l.startsWith('- ')) { if (!list) to.append(list = el('ul')); const li = el('li'); inline(li, l.slice(2)); list.append(li); }
      else { list = null; const p = el('p'); inline(p, l); to.append(p); }
    });
  }
  const add = (node, to = log) => { node.classList.add('up-new'); to.append(node); return node; };
  /* A new answer is shown from its first line, so nobody has to scroll back up to read it. */
  const reveal = node => { log.scrollTop += node.getBoundingClientRect().top - log.getBoundingClientRect().top - 14; };
  const clearAsks = () => log.querySelectorAll('.up-asks,.up-map').forEach(n => n.remove());
  const button = (cls, text, act) => { const b = el('button', cls, text.replace(/'/g, '’')); b.type = 'button'; b.onclick = act; return b; };
  /* Pages that have a copy in site/ open there, so the visitor stays in the same design. */
  const here = url => { const m = /^https:\/\/ascendnow\.org\/([^?#]+?)\/?(#.*)?$/.exec(url); return m && /^http/.test(location.protocol) && window.AscendPages?.has(m[1]) ? `/site/${m[1]}/${m[2] || ''}` : url; };
  const pageLink = ([title, url]) => { const a = el('a'); a.href = here(url); a.append(title.replace(/'/g, '’')); return a; };

  /* The guide card. Tapping changes this one card in place, so the chat stays short. */
  const map = guide.map; let at = 'home', past = [];
  function card(id) {
    const n = map[id], m = el('div', 'up-map');
    at = id; m.setAttribute('role', 'group'); m.setAttribute('aria-label', n.title);
    if (id !== 'home') {
      const bar = el('div', 'up-way');
      const back = button('', 'Back', () => visit(past.pop() || n.up, -1)); back.insertAdjacentHTML('afterbegin', ARROW); bar.append(back);
      if (n.up !== 'home') bar.append(button('', 'All topics', () => { past = []; visit('home', -1); }));
      m.append(bar);
    }
    const main = el('div', 'up-main'), h = el('h3', '', n.title); h.tabIndex = -1; main.append(h);
    if (n.fact) { const p = el('p', 'up-fact'); inline(p, n.fact); main.append(p); }
    const on = k => () => { past.push(id); visit(k, 1); };
    if (n.go) { const ul = el('ul', 'up-go'); n.go.forEach(k => { const li = el('li'), b = button('', '', on(k)), t = el('span'); t.append(el('b', '', map[k].title), el('small', '', map[k].hint)); b.append(t); b.insertAdjacentHTML('beforeend', ARROW); li.append(b); ul.append(li); }); main.append(ul); }
    (n.groups || []).forEach(g => {
      main.append(el('h4', '', g.title));
      const ul = el('ul', g.small ? 'up-small' : 'up-pages');
      g.links.forEach(l => { const li = el('li'), a = pageLink(l); if (!g.small) a.insertAdjacentHTML('beforeend', OUT); li.append(a); ul.append(li); });
      main.append(ul);
    });
    m.append(main);
    const row = (label, list) => { const d = el('div', 'up-row'); d.append(el('p', '', label), ...list); m.append(d); };
    if (n.asks) row('Ask me', n.asks.map(guide.question).filter(q => !talk.some(t => t.text === q)).map(q => button('', q, () => send(q, true))));   /* asked from a card */
    if (n.also) row('Also explore', n.also.map(k => button('', map[k].name || map[k].title, on(k))));
    if (m.lastChild.children.length === 1 && m.lastChild !== main) m.lastChild.remove();
    m.append(button('up-adv', 'Talk to an advisor', toAdvisor));
    return m;
  }
  function visit(id, way) {
    const old = log.querySelector('.up-map'), now = card(id);
    now.classList.add(way < 0 ? 'up-from-l' : 'up-from-r');
    if (old) old.replaceWith(now); else { clearAsks(); log.append(now); }
    again.hidden = !talk.length;
    now.querySelector('h3').focus({ preventScroll: true });
    if (id === 'home' && !talk.length) log.scrollTop = 0; else reveal(now);
  }

  let more = [];
  function asks(list) {
    more = list;
    const g = el('div', 'up-asks'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Questions you can ask');
    list.forEach(q => g.append(button('', q, () => send(q))));
    /* The way back to the card the parent was looking at. */
    const here = at; g.append(button('up-back', here === 'home' ? 'See all topics' : 'Back to ' + (map[here].name || map[here].title), () => visit(here, -1)));
    g.append(button('up-adv', 'Talk to an advisor', toAdvisor));
    add(g);
  }
  function toAdvisor() {
    const form = document.querySelector('#advisor');
    if (!form) { location.href = here(guide.advisor.url); return; }
    show(false, true); form.scrollIntoView();
    const first = form.querySelector('input,select,textarea'); if (first) first.focus({ preventScroll: true });
  }
  function say(r) {
    const m = el('div', 'up-say'); prose(m, r.answer);
    const links = (r.links || []).filter(l => /^https:\/\/ascendnow\.org\//.test(l.url));
    if (links.length) {
      const s = el('div', 'up-see'); s.append(el('b', '', 'Read more'));
      links.forEach(l => { const a = el('a'); a.href = here(l.url); a.append(l.title); a.insertAdjacentHTML('beforeend', ARROW); s.append(a); });
      m.append(s);
    }
    return add(m);
  }
  function local(q) {
    const m = guide.match(q)[0];
    return m ? { answer: m.t.say, links: guide.links(m.t), next: guide.next(m.t) } : { answer: guide.MISS, links: [guide.advisor], next: [] };
  }
  async function answer(signal) {
    const q = talk[talk.length - 1].text;
    if (!/^http/.test(location.protocol)) return local(q);
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: talk.slice(-8).map(({ role, text }) => ({ role, text })) }), signal });
    if (r.status === 429) return { answer: 'That was a lot of questions at once. Please wait a minute, then ask me again.', links: [], next: [] };
    if (!r.ok) return local(q);
    const d = await r.json(); return d && typeof d.answer === 'string' && d.answer ? d : local(q);
  }
  async function send(q, from) {
    q = q.trim(); if (!q || busy) return;
    const ctl = busy = new AbortController(), timer = setTimeout(() => ctl.abort(), 28000);
    /* Pressing a suggestion removes it, so the keyboard is moved somewhere sensible first. */
    if (log.contains(document.activeElement)) log.focus({ preventScroll: true });
    clearAsks(); again.hidden = false;
    talk.push({ role: 'user', text: q });
    const mine = add(el('div', 'up-you', q));
    const wait = el('div', 'up-wait'); wait.innerHTML = pal('up-think') + '<span>Looking that up…</span>'; add(wait);
    face.classList.add('up-think'); log.scrollTop = log.scrollHeight;
    const t0 = Date.now(); let r;
    try { r = await answer(ctl.signal); } catch { r = local(q); }
    clearTimeout(timer);
    await new Promise(ok => setTimeout(ok, Math.max(0, 500 - (Date.now() - t0))));
    if (busy !== ctl) return;              /* Start again was pressed meanwhile. */
    busy = null; wait.remove(); face.classList.remove('up-think');
    /* A broad question such as "SAT" also opens its card; a narrow one gets the answer alone. */
    const best = guide.match(q)[0], place = best && best.sure && best.t.at, was = at;
    if (place && !from) {
      const c = card(place), inCard = new Set([...c.querySelectorAll('a')].map(a => a.getAttribute('href')));
      past = was === place || was === 'home' ? [] : [was];
      r = { ...r, links: (r.links || []).filter(l => !inCard.has(here(l.url))) };
      say(r); add(c);
    } else { say(r); asks((r.next || []).filter(n => !talk.some(m => m.text === n)).slice(0, 2)); }
    talk.push({ role: 'uppy', text: r.answer, links: r.links });
    face.classList.remove('up-hop'); void face.getBoundingClientRect(); face.classList.add('up-hop');
    reveal(mine);
  }
  const greet = () => say({ answer: "Hi, I'm Uppy! Pick a topic and I'll show you everything about it. You can also type a question." });
  function begin() {
    if (busy) busy.abort(); busy = null; talk = []; past = []; log.textContent = ''; again.hidden = true; face.classList.remove('up-think');
    greet(); add(card('home')); log.scrollTop = 0;
  }
  const others = [...document.body.children].filter(n => n !== box && n !== open && n.tagName !== 'SCRIPT');
  let opener = open;
  function show(on, quiet) {
    if (on) hideHello();
    root.classList.toggle('up-on', on); open.setAttribute('aria-expanded', on);
    if (on && !log.children.length) begin();
    cover();
    if (on) (phone.matches ? box.querySelector('h2') : ask).focus({ preventScroll: true }); else if (!quiet) opener.focus({ preventScroll: true });
  }
  /* On phones the window fills the screen, so the page behind it is switched off. */
  const cover = () => { const on = phone.matches && root.classList.contains('up-on'); others.forEach(n => { n.inert = on; }); box.setAttribute('aria-modal', on); };
  phone.addEventListener('change', cover);
  const grow = () => { ask.style.height = ''; if (ask.scrollHeight > 52) ask.style.height = Math.min(ask.scrollHeight + 4, 120) + 'px'; };
  open.onclick = () => { opener = open; show(true); };
  /* Any button marked data-uppy in the page opens the guide too. */
  document.querySelectorAll('[data-uppy]').forEach(b => {
    b.hidden = false;
    b.addEventListener('click', () => {
      const burger = document.querySelector('.burger');
      opener = b;
      if (burger && burger.getAttribute('aria-expanded') === 'true') { burger.click(); opener = burger; }
      show(true);
    });
  });
  box.querySelector('.up-shut').onclick = () => show(false);
  again.onclick = () => { begin(); (phone.matches ? box.querySelector('h2') : ask).focus({ preventScroll: true }); };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); show(false); } });
  ask.addEventListener('input', grow);
  ask.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', e => { e.preventDefault(); const q = ask.value; if (busy || !q.trim()) return; ask.value = ''; grow(); send(q); });

  /* Links open in the same tab. Uppy's place is kept for this tab only, so the browser's
     Back button returns to the same card with the chat still there. */
  const PLACE = 'uppy-place';
  function keep() {
    if (!log.children.length) return;
    const t = busy ? talk.slice(0, -1) : talk;      /* leave out a question still waiting for its answer */
    const place = { on: root.classList.contains('up-on'), at, past, talk: t, more: log.querySelector('.up-map') || busy ? null : more, top: log.scrollTop };
    try { sessionStorage.setItem(PLACE, JSON.stringify(place)); } catch { /* private window */ }
  }
  addEventListener('pagehide', keep);
  function restore() {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'back_forward') return;
    try {
      const p = JSON.parse(sessionStorage.getItem(PLACE)); if (!p || !map[p.at]) return;
      talk = p.talk; past = p.past.filter(k => map[k]); at = p.at; greet();
      talk.forEach(m => m.role === 'user' ? add(el('div', 'up-you', m.text)) : say({ answer: m.text, links: m.links }));
      if (p.more) asks(p.more); else add(card(at));
      log.querySelectorAll('.up-new').forEach(n => n.classList.remove('up-new'));
      again.hidden = !talk.length;
      if (p.on) show(true);
      log.scrollTop = p.top;
    } catch { begin(); }
  }

  /* One short hello, the first time someone visits. It goes away by itself. */
  const KEY = 'uppy-hello', hello = el('div', 'up-hello');
  const met = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  function hideHello() { clearTimeout(hello.timer); hello.remove(); try { localStorage.setItem(KEY, '1'); } catch { /* private window */ } }
  hello.append(button('', 'Looking for something? I can take you there.', () => { opener = open; show(true); }));
  const bye = button('up-bye', '', () => { const had = hello.contains(document.activeElement); hideHello(); if (had) open.focus({ preventScroll: true }); });
  bye.setAttribute('aria-label', 'Close message'); bye.innerHTML = '<svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
  hello.append(bye);
  const leave = () => { hello.timer = setTimeout(() => hello.matches(':hover,:focus-within') ? leave() : hideHello(), 9000); };
  restore();
  if (!met()) setTimeout(() => { if (!met() && !root.classList.contains('up-on')) { open.before(hello); leave(); } }, 5000);
})();
