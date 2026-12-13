/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · modo páginas: en el teléfono todo se recorre deslizando de derecha a izquierda, sin bajar.
   El contenido se reparte en columnas del ancho de la pantalla (como las páginas de un libro).
   Preferencia 'soytejido-paginas': '0' = volver a bajar con el dedo. Solo cambia cómo se ve; no toca datos. */
(function () {
  const LL = window.L || (es => es);
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  const mq = matchMedia('(max-width:899px)');
  const on = () => mq.matches && get('soytejido-paginas') !== '0' && !document.body.classList.contains('night') && !document.body.classList.contains('soltar'); // la noche guiada ya va una pregunta a la vez
  let box, ind, lbl, sr, bar, prev, next, typing = false, page = 0, total = 1;

  function build() {
    const hero = document.getElementById('hero'), wrap = document.querySelector('.wrap');
    if (!hero || !wrap || box) return;
    box = document.createElement('div'); box.id = 'pgbox'; box.className = 'pgbox';
    hero.parentNode.insertBefore(box, hero); box.appendChild(hero); box.appendChild(wrap);
    ind = document.createElement('div'); ind.className = 'pgind'; ind.setAttribute('aria-hidden', 'false');
    ind.innerHTML = `<button type="button" class="pgp" aria-label="${LL('Página anterior', 'Previous page')}">‹</button><span class="pgbar"><i></i></span><span class="pgl" aria-hidden="true"></span><span class="sr pgsr" aria-live="polite"></span><button type="button" class="pgn" aria-label="${LL('Página siguiente', 'Next page')}">›</button>`;
    document.body.appendChild(ind);
    lbl = ind.querySelector('.pgl'); sr = ind.querySelector('.pgsr'); bar = ind.querySelector('.pgbar i'); prev = ind.querySelector('.pgp'); next = ind.querySelector('.pgn');
    prev.onclick = () => go(page - 1); next.onclick = () => go(page + 1);
    box.addEventListener('click', e => { if (e.target.closest('[data-pgnext]')) { e.preventDefault(); go(page + 1) } });
    let t = null;
    box.addEventListener('scroll', () => { upd(); clearTimeout(t); t = setTimeout(snap, 110) }, { passive: true });
    box.addEventListener('focusin', e => { if (e.target.matches('textarea,input[type=text],input[type=date],select,input:not([type])')) typing = true });
    box.addEventListener('focusout', () => { typing = false; setTimeout(() => { if (!typing) size() }, 250) });
    // si el contenido cambia (abrir un apartado, añadir una entrada), recalcular las páginas
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => upd()); ro.observe(document.getElementById('main')); const ix = document.getElementById('idx'); if (ix) ro.observe(ix) }
    addEventListener('keydown', e => { if (!document.body.classList.contains('paged') || typing || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') go(page + 1); else if (e.key === 'ArrowLeft') go(page - 1) });
  }
  const W = () => box.clientWidth || innerWidth;
  function size() {
    if (!box || typing) return;
    const top = document.querySelector('.top'), th = top ? top.getBoundingClientRect().height : 0;
    const tabs = document.getElementById('tabs'), pg = document.getElementById('pager');
    let bh = 0;
    if (tabs && !tabs.hidden && getComputedStyle(tabs).display !== 'none') bh = Math.max(bh, innerHeight - tabs.getBoundingClientRect().top + 6);
    if (pg && !pg.hidden) bh = Math.max(bh, pg.getBoundingClientRect().height);
    // con «tamaño de letra» la página usa zoom: las medidas de pantalla se pasan a la escala de la página
    const z = parseFloat(document.documentElement.style.zoom) || 1;
    const vh = (window.visualViewport ? visualViewport.height : innerHeight);
    document.documentElement.style.setProperty('--pgtop', th / z + 'px');
    document.documentElement.style.setProperty('--pgw', box.clientWidth + 'px');
    document.documentElement.style.setProperty('--pgbot', (bh + 34) / z + 'px');
    document.documentElement.style.setProperty('--pgh', Math.max(260, vh - th - bh - 34) / z + 'px');
    upd();
  }
  function upd() {
    if (!box) return;
    const w = W(); total = Math.max(1, Math.round(box.scrollWidth / w)); page = Math.min(total - 1, Math.round(box.scrollLeft / w));
    lbl.textContent = (page + 1) + ' / ' + total;
    const say = LL('Página', 'Page', 'Página') + ' ' + (page + 1) + ' ' + LL('de', 'of', 'de') + ' ' + total; if (sr.textContent !== say) sr.textContent = say;
    bar.style.width = (100 * (page + 1) / total) + '%';
    prev.disabled = page === 0; next.disabled = page >= total - 1;
    ind.hidden = total < 2;
  }
  function snap() { if (!box || typing) return; const w = W(), p = Math.round(box.scrollLeft / w); if (Math.abs(box.scrollLeft - p * w) > 2) box.scrollTo({ left: p * w, behavior: 'smooth' }) }
  function go(p) { if (!box) return; p = Math.max(0, Math.min(total - 1, p)); box.scrollTo({ left: p * W(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
  function apply() {
    const p = on();
    document.body.classList.toggle('paged', p);
    order(p);
    if (!p) { if (ind) ind.hidden = true; return }
    build(); requestAnimationFrame(() => { size(); box.scrollLeft = 0; upd() });
  }
  // Safari no reparte bien en páginas una caja flexible: en modo páginas, la lista va después del contenido en el orden normal
  function order(p) {
    const w = document.querySelector('.wrap'), ix = document.getElementById('idx'), m = document.getElementById('main'); if (!w || !ix || !m) return;
    if (p && ix.nextElementSibling !== null && ix.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING) w.appendChild(ix);
    else if (!p && m.compareDocumentPosition(ix) & Node.DOCUMENT_POSITION_FOLLOWING) w.insertBefore(ix, m);
  }
  window.SoyPaginas = { apply, go, size, set: v => { set('soytejido-paginas', v ? '1' : '0'); apply() }, on };

  document.addEventListener('st:ready', apply);
  document.addEventListener('st:view', () => { document.body.classList.toggle('paged', on()); order(on()); if (!on()) { if (ind) ind.hidden = true; return } build(); requestAnimationFrame(() => { size(); box.scrollLeft = 0; upd(); setTimeout(() => { size() }, 350) }) });
  addEventListener('resize', () => { if (on()) size() });
  mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (on()) size() });

  /* Ajustes (hoja): también en páginas de lado */
  function sheetPager() {
    const sh = document.getElementById('sheet'); if (!sh) return;
    const pn = sh.firstElementChild; let lab = sh.querySelector('.shpg');
    if (!lab) { lab = document.createElement('p'); lab.className = 'shpg'; sh.appendChild(lab) }
    const u = () => { const w = pn.clientWidth || 1, n = Math.max(1, Math.round(pn.scrollWidth / w)), k = Math.min(n - 1, Math.round(pn.scrollLeft / w)); lab.textContent = n > 1 ? `${k + 1} / ${n}  ·  ${LL('desliza', 'swipe')} ←` : ''; lab.hidden = n < 2 };
    let t = null, ty = false;
    pn.addEventListener('scroll', () => { u(); clearTimeout(t); t = setTimeout(() => { if (ty || !document.body.classList.contains('paged')) return; const w = pn.clientWidth, k = Math.round(pn.scrollLeft / w); if (Math.abs(pn.scrollLeft - k * w) > 2) pn.scrollTo({ left: k * w, behavior: 'smooth' }) }, 110) }, { passive: true });
    pn.addEventListener('focusin', e => { if (e.target.matches('input,textarea,select')) ty = true });
    pn.addEventListener('focusout', () => { ty = false });
    new MutationObserver(() => { if (!sh.hidden) { pn.scrollLeft = 0; requestAnimationFrame(u) } }).observe(sh, { attributes: true, attributeFilter: ['hidden'] });
    if (window.ResizeObserver) new ResizeObserver(u).observe(pn);
  }
  document.addEventListener('st:ready', sheetPager);

  /* Ajustes: opción para volver a bajar con el dedo */
  document.addEventListener('st:ready', () => {
    const slot = document.getElementById('slotMore'); if (!slot || document.getElementById('pgopt')) return;
    const d = document.createElement('div'); d.id = 'pgopt';
    d.innerHTML = `<h4>${LL('Cómo pasar las páginas', 'How to turn pages')}</h4><p class="note">${LL('En el teléfono, la app se recorre deslizando de derecha a izquierda, sin bajar.', 'On the phone, the app is browsed by swiping right to left, without scrolling down.')}</p><div class="row"><label class="b" style="display:flex;align-items:center;gap:10px;cursor:pointer"><input type="checkbox" id="pgchk" ${get('soytejido-paginas') !== '0' ? 'checked' : ''}>${LL('Deslizar de lado', 'Swipe sideways')}</label></div>`;
    slot.parentNode.insertBefore(d, slot);
    d.querySelector('#pgchk').addEventListener('change', e => window.SoyPaginas.set(e.target.checked));
    // Versión instalada y botón para traer la última (no borra lo escrito: solo la copia de la app)
    const u = document.createElement('div'); u.id = 'updopt';
    u.innerHTML = `<h4>${LL('Versión de la app', 'App version')}</h4><p class="note" id="appver">…</p><div class="row"><button class="b" type="button" id="appupd">${LL('Buscar la versión más nueva', 'Get the newest version')}</button></div>`;
    slot.parentNode.insertBefore(u, slot);
    const ver = u.querySelector('#appver');
    (window.caches ? caches.keys() : Promise.resolve([])).then(k => { const v = (k.find(x => /^soy-tejido-v/.test(x)) || '').replace('soy-tejido-', ''); ver.textContent = (v || '—') + ' · ' + (window.isStandalone ? LL('instalada', 'installed') : LL('en el navegador', 'in the browser')) });
    u.querySelector('#appupd').addEventListener('click', async () => {
      ver.textContent = LL('Actualizando…', 'Updating…');
      try { if (navigator.serviceWorker) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())) } } catch (e) {}
      try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) } } catch (e) {}
      location.replace(location.pathname + '?v=' + Date.now() + location.hash);
    });
  });
})();
