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

  const open = el('button', 'up-open'); open.type = 'button';
  open.setAttribute('aria-haspopup', 'dialog'); open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', 'uppy');
  open.innerHTML = pal('up-wave') + '<span>Ask Uppy</span>';
  const box = el('div', 'up-box'); box.id = 'uppy';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'uppy-name');
  box.innerHTML = `<div class="up-head">${pal()}<div><h2 id="uppy-name" tabindex="-1">Uppy</h2><p>Here to help</p></div>
      <button type="button" class="up-again" hidden>Start again</button>
      <button type="button" class="up-shut" aria-label="Close chat"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></div>
    <div class="up-log" role="log" aria-label="Chat with Uppy" tabindex="0"></div>
    <form class="up-form"><label class="sr" for="uppy-ask">Your question</label><div><textarea id="uppy-ask" rows="1" maxlength="500" placeholder="Type your question" enterkeyhint="send" autocomplete="off"></textarea><button type="submit" aria-label="Send question"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 18V4M5 10l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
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
  const clearAsks = () => log.querySelectorAll('.up-asks').forEach(n => n.remove());

  function asks(list, advisor) {
    const g = el('div', 'up-asks'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Questions you can ask');
    list.forEach(q => { const b = el('button', '', q.replace(/'/g, '’')); b.type = 'button'; b.onclick = () => send(q); g.append(b); });
    if (advisor) { const b = el('button', 'up-adv', 'Talk to an advisor'); b.type = 'button'; b.onclick = toAdvisor; g.append(b); }
    add(g);
  }
  function toAdvisor() {
    const form = document.querySelector('#advisor');
    if (!form) { location.href = guide.advisor.url; return; }
    show(false, true); form.scrollIntoView();
    const first = form.querySelector('input,select,textarea'); if (first) first.focus({ preventScroll: true });
  }
  function say(r) {
    const m = el('div', 'up-say'); prose(m, r.answer);
    const links = (r.links || []).filter(l => /^https:\/\/ascendnow\.org\//.test(l.url));
    if (links.length) {
      const s = el('div', 'up-see'); s.append(el('b', '', 'Read more'));
      links.forEach(l => { const a = el('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.append(l.title); a.insertAdjacentHTML('beforeend', ARROW); a.append(el('span', 'sr', ' (opens in a new tab)')); s.append(a); });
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
    const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: talk.slice(-8) }), signal });
    if (r.status === 429) return { answer: 'That was a lot of questions at once. Please wait a minute, then ask me again.', links: [], next: [] };
    if (!r.ok) return local(q);
    const d = await r.json(); return d && typeof d.answer === 'string' && d.answer ? d : local(q);
  }
  async function send(q) {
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
    talk.push({ role: 'uppy', text: r.answer });
    say(r); asks((r.next || []).filter(n => !talk.some(m => m.text === n)).slice(0, 2), true);
    face.classList.remove('up-hop'); void face.getBoundingClientRect(); face.classList.add('up-hop');
    reveal(mine);
  }
  function begin() {
    if (busy) busy.abort(); busy = null; talk = []; log.textContent = ''; again.hidden = true; face.classList.remove('up-think');
    say({ answer: "Hi, I'm Uppy! Ask me about a course, an exam, results or university applications. I'll find the answer, so you don't have to search the whole website." });
    asks(guide.START, false); log.scrollTop = 0;
  }
  const others = [...document.body.children].filter(n => n !== box && n !== open && n.tagName !== 'SCRIPT');
  function show(on, quiet) {
    root.classList.toggle('up-on', on); open.setAttribute('aria-expanded', on);
    if (on && !log.children.length) begin();
    cover();
    if (on) (phone.matches ? box.querySelector('h2') : ask).focus({ preventScroll: true }); else if (!quiet) open.focus({ preventScroll: true });
  }
  /* On phones the window fills the screen, so the page behind it is switched off. */
  const cover = () => { const on = phone.matches && root.classList.contains('up-on'); others.forEach(n => { n.inert = on; }); box.setAttribute('aria-modal', on); };
  phone.addEventListener('change', cover);
  const grow = () => { ask.style.height = ''; if (ask.scrollHeight > 52) ask.style.height = Math.min(ask.scrollHeight + 4, 120) + 'px'; };
  open.onclick = () => show(true);
  box.querySelector('.up-shut').onclick = () => show(false);
  again.onclick = () => { begin(); (phone.matches ? box.querySelector('h2') : ask).focus({ preventScroll: true }); };
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); show(false); } });
  ask.addEventListener('input', grow);
  ask.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', e => { e.preventDefault(); const q = ask.value; if (busy || !q.trim()) return; ask.value = ''; grow(); send(q); });
})();
