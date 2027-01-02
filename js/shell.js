/* Top bar menus and the advisor form, used by every page. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* The cross-fade between pages is a nicety: when the browser skips it, that is not an error. */
  ['pageswap', 'pagereveal'].forEach(n => addEventListener(n, e => { const v = e.viewTransition; if (v) [v.ready, v.finished].forEach(x => x.catch(() => {})); }));

  /* Menus. */
  const menus = $$('.top .menu'), nav = $('#nav'), burger = $('.burger'), wide = matchMedia('(min-width:1081px) and (hover:hover)');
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

  /* Forms: they check the fields and send nothing anywhere. */
  $$('#form, .an-form').forEach(form => {
    const note = $('.form-say', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = $$('input,select,textarea', form).filter(f => { const no = !f.checkValidity(); f.setAttribute('aria-invalid', no); return no; });
      note.classList.toggle('bad', !!bad.length);
      note.textContent = bad.length ? 'Please complete the highlighted fields, and check that the email address is correct.' : 'This is a prototype, so nothing was sent.';
      if (bad.length) bad[0].focus();
    });
    form.addEventListener('input', e => e.target.checkValidity() && $$(`[name="${e.target.name}"]`, form).forEach(f => f.removeAttribute('aria-invalid')));
  });
})();
