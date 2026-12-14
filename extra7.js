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

  /* Deslizar firme: una página por gesto, sin seguir de largo por inercia.
     El navegador solo deja bajar/subir (touch-action: pan-y); el paso de lado lo lleva este código. */
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function glide(el, x, ms) {
    cancelAnimationFrame(el._pgA); el._pgBusy = true;
    const x0 = el.scrollLeft, d = x - x0, t0 = performance.now();
    if (calm() || Math.abs(d) < 1) { el.scrollLeft = x; el._pgBusy = false; el.dispatchEvent(new Event('pgsettle')); return }
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.scrollLeft = x0 + d * e; if (k < 1) el._pgA = requestAnimationFrame(step); else { el._pgBusy = false; el.dispatchEvent(new Event('pgsettle')) } };
    el._pgA = requestAnimationFrame(step);
  }
  function swiper(el, active, block) {
    let sx = 0, sy = 0, sl = 0, t0 = 0, p0 = 0, axis = null, on = false, lx = 0, lt = 0, vx = 0;
    const w = () => el.clientWidth || innerWidth;
    const last = () => Math.max(0, Math.round(el.scrollWidth / w()) - 1);
    // un elemento de dentro que se desplaza de lado por sí mismo conserva su gesto
    const ownX = t => { for (let n = t; n && n !== el; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 2) { const o = getComputedStyle(n).overflowX; if (o === 'auto' || o === 'scroll') return true } } return false };
    el.addEventListener('touchstart', e => {
      on = false; if (!active() || e.touches.length > 1) return;
      const t = e.target; if ((block && t.closest(block)) || ownX(t)) return;
      if (t.matches('textarea,input,select') && document.activeElement === t) return;
      on = true; axis = null; sx = lx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = lt = performance.now(); vx = 0;
      cancelAnimationFrame(el._pgA); el._pgBusy = true; sl = el.scrollLeft; p0 = Math.round(sl / w());
    }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (!on) return;
      const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = x - sx, dy = y - sy;
      if (axis === null) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (axis === 'y') { on = false; el._pgBusy = false; glide(el, p0 * w(), 160); return } }
      if (e.cancelable) e.preventDefault();
      const now = performance.now(); if (now > lt) { vx = .7 * vx + .3 * ((x - lx) / (now - lt)); lx = x; lt = now }
      const ww = w(), f = dx / (innerWidth || ww) * ww; let tx = sl - f;
      // como mucho una página hacia cada lado; en los extremos, un poco de resistencia
      const lo = Math.max(0, (p0 - 1) * ww), hi = Math.min(last() * ww, (p0 + 1) * ww);
      if (tx < lo) tx = lo - (lo - tx) * .25; if (tx > hi) tx = hi + (tx - hi) * .25;
      el.scrollLeft = Math.max(0, Math.min(last() * ww, tx));
    }, { passive: false });
    const end = cancel => {
      if (!on) return; on = false;
      const ww = w(); let p = p0;
      if (!cancel && axis === 'x') { const dx = lx - sx, frac = dx / (innerWidth || ww), va = dx / Math.max(1, lt - t0); if (Math.abs(va) > Math.abs(vx)) vx = va; if (frac < -.18 || (vx < -.35 && dx < -24)) p = p0 + 1; else if (frac > .18 || (vx > .35 && dx > 24)) p = p0 - 1 }
      p = Math.max(0, Math.min(last(), p));
      glide(el, p * ww, 240);
    };
    el.addEventListener('touchend', () => end(false), { passive: true });
    el.addEventListener('touchcancel', () => end(true), { passive: true });
  }

  /* Sin cortes: si una tarjeta, botón o casilla queda partida entre dos páginas o se sale por abajo,
     se pasa entera a la página siguiente. Se mide en el propio teléfono, con su letra y su tamaño. */
  const BOXY = 'p,div,section,article,aside,details,ul,ol,form,fieldset';
  const boxy = n => { const cs = getComputedStyle(n); return cs.borderTopWidth !== '0px' || cs.borderLeftWidth !== '0px' || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(cs.backgroundColor) };
  const ATOM = 'button,a,input,select,textarea,label,li,img,svg,canvas,details>summary,blockquote,.stat,.orb,.breath,.et,.it,.aprow,.q,.ql,.row,h3,h4,figure,table,tr,.card';
  const BLOCKY = /^(block|flex|grid|list-item|table|flow-root)$/;
  function cuts(el) {
    if (!el || !el.isConnected) return;
    el.querySelectorAll('[data-pgbrk]').forEach(n => { n.style.breakBefore = n.style.webkitColumnBreakBefore = n.style.maxHeight = n.style.overflowY = ''; n.removeAttribute('data-pgbrk') });
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
    // la portada (bienvenida) en teléfonos bajos o con letra grande: se compacta por pasos hasta que cabe entera
    const hero = el.querySelector('#hero');
    if (hero && !hero.hidden) { hero.classList.remove('hfit1', 'hfit2', 'hfit3', 'hfit4', 'hfit5'); for (let k = 1; k <= 5 && hero.scrollHeight > H + 1; k++) hero.classList.add('hfit' + k) }
    const tried = new Set(), skip = new Set();
    for (let pass = 0; pass < 40; pass++) {
      const br = el.getBoundingClientRect(), sc = br.width / W || 1, sl = el.scrollLeft, cw = W * sc, top = br.top, bot = br.bottom;
      const col = r => Math.floor((r.left - br.left + sl * sc + 1) / cw);
      let hit = null;
      for (const n of el.querySelectorAll(ATOM + ',' + BOXY)) {
        if (skip.has(n) || n.matches('.apg,.apl')) continue;
        if (n.closest('details:not([open]) > :not(summary)') || (n.checkVisibility && !n.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }))) continue;
        const rs = [...n.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!rs.length) continue;
        const atom = n.matches(ATOM), many = rs.length > 1 && new Set(rs.map(col)).size > 1;
        let bad = false;
        if (atom) {
          // se sale por abajo o por arriba, o queda a caballo entre dos páginas
          bad = rs.some(r => r.bottom > bot + 1 || r.top < top - 1 || (r.width < cw && col(r) !== Math.floor((r.right - br.left + sl * sc - 1) / cw)));
          // partido en dos páginas (los textos largos sí pueden seguir en la siguiente, línea por línea)
          if (!bad && many) bad = /^(BLOCKQUOTE|LI)$/.test(n.tagName) ? boxy(n) : (!/^(A|LABEL|H3|H4)$/.test(n.tagName) || getComputedStyle(n).display !== 'inline');
        } else if (many) bad = boxy(n);
        if (bad) { hit = n; break }
      }
      if (!hit) return;
      // subir hasta la caja de bloque más grande que todavía cabe entera en una página
      let pick = null;
      for (let n = hit; n && n !== el; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (!BLOCKY.test(cs.display) || cs.position === 'absolute' || cs.position === 'fixed') continue;
        if (n.scrollHeight > H - 4) break;
        if (n.parentElement && n.parentElement !== el && /flex|grid/.test(getComputedStyle(n.parentElement).display)) continue;
        pick = n;
      }
      if (!pick || tried.has(pick)) {
        // más alto que una página: el texto pasa línea por línea; si es de una sola pieza, se le pone tope y se desplaza por dentro
        if (hit.matches('img,svg,canvas,textarea,table,figure,.orb,.breath') && hit.getBoundingClientRect().height / sc > H) { hit.style.maxHeight = (H - 8) + 'px'; hit.style.overflowY = 'auto'; hit.setAttribute('data-pgbrk', '') }
        skip.add(hit); continue;
      }
      // un título no se queda solo al final de la página: pasa junto con lo que encabeza
      for (let pv = pick.previousElementSibling; pv && pv.matches('h2,h3,h4,.idxh,.et') && pick.getBoundingClientRect().bottom - pv.getBoundingClientRect().top <= (H - 4) * sc; pv = pick.previousElementSibling) pick = pv;
      tried.add(pick); pick.style.breakBefore = 'column'; pick.style.webkitColumnBreakBefore = 'always'; pick.setAttribute('data-pgbrk', '');
    }
  }
  let ct = null, fixedAt = 0;
  const fixCuts = () => { clearTimeout(ct); ct = setTimeout(() => { fixedAt = performance.now(); if (box && document.body.classList.contains('paged') && !typing) { const x = box.scrollLeft, p = Math.round(x / W()); cuts(box); box.scrollLeft = p * W(); upd(); fixedAt = performance.now() } }, 60) };


  /* Color y formas: detrás de cada página, un fondo suave del color de una emoción (--e0..--e7)
     y un hilo que la cruza, como en el icono. Es una capa fija que se mueve junto con las páginas;
     no toca el contenido ni el gesto de deslizar. */
  const ORD = [4, 1, 0, 2, 3, 6, 5, 7];
  const SHAPES = [
    // hilo ondulado arriba a la derecha y abajo un nudo
    `<svg class="pgt pgtr" viewBox="0 0 160 120" aria-hidden="true"><path d="M2 30 C40 4 60 64 96 36 S140 8 158 46"/><path class="pg2" d="M20 58 C56 36 80 92 118 64 S150 44 160 70"/><circle cx="96" cy="36" r="5"/></svg><svg class="pgt pgbl" viewBox="0 0 160 120" aria-hidden="true"><path d="M0 96 C30 60 54 118 84 88 C104 68 92 46 76 54 C60 62 70 92 100 96 S150 80 160 98"/></svg>`,
    // tela redonda arriba a la izquierda y un hilo abajo
    `<svg class="pgt pgtl" viewBox="0 0 160 120" aria-hidden="true"><circle class="pgf" cx="44" cy="34" r="30"/><path d="M14 34 H74 M44 4 V64 M23 13 L65 55 M65 13 L23 55"/></svg><svg class="pgt pgbr" viewBox="0 0 160 120" aria-hidden="true"><path d="M0 70 C40 110 70 40 110 80 S150 100 160 84"/><path class="pg2" d="M10 104 C50 80 90 120 160 100"/></svg>`,
    // dos hilos que se cruzan arriba (tejido) y puntos abajo
    `<svg class="pgt pgtr" viewBox="0 0 160 120" aria-hidden="true"><path d="M0 14 C50 70 100 0 160 54"/><path class="pg2" d="M0 60 C60 4 104 74 160 18"/></svg><svg class="pgt pgbl" viewBox="0 0 160 120" aria-hidden="true"><circle class="pgf" cx="30" cy="88" r="22"/><circle cx="72" cy="98" r="6"/><circle cx="96" cy="86" r="4"/><circle cx="116" cy="96" r="3"/></svg>`,
    // espiral (ovillo) arriba y onda abajo
    `<svg class="pgt pgtr" viewBox="0 0 160 120" aria-hidden="true"><path d="M112 40 m0 0 a6 6 0 1 1 12 0 a12 12 0 1 1 -24 0 a18 18 0 1 1 36 0 a24 24 0 1 1 -48 0 C76 70 40 74 0 60"/></svg><svg class="pgt pgbr" viewBox="0 0 160 120" aria-hidden="true"><path d="M0 92 Q20 72 40 92 T80 92 T120 92 T160 92"/><path class="pg2" d="M0 108 Q20 88 40 108 T80 108 T120 108 T160 108"/></svg>`
  ];
  let deco = null, decoN = 0, decoK = '', off = 0;
  function decoBuild() {
    if (!deco) { deco = document.createElement('div'); deco.className = 'pgdeco'; deco.setAttribute('aria-hidden', 'true'); document.body.insertBefore(deco, document.body.firstChild) }
    const k = total + '|' + off; if (k === decoK) return; decoK = k; decoN = total;
    let h = '';
    for (let i = 0; i < total; i++) { const e = ORD[(i + off) % 8]; h += `<div class="pgpane" style="--pc:var(--e${e})"><i></i>${SHAPES[(i + off) % SHAPES.length]}</div>` }
    deco.innerHTML = h;
  }
  function decoMove() { if (deco && box) deco.style.transform = `translate3d(${-box.scrollLeft}px,0,0)` }
  const pageColor = i => `var(--e${ORD[(i + off) % 8]})`;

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
    box.addEventListener('scroll', () => { decoMove(); upd(); clearTimeout(t); if (!box._pgBusy) t = setTimeout(snap, 140) }, { passive: true });
    swiper(box, () => document.body.classList.contains('paged'), 'input[type=range],.pgind');
    box.addEventListener('toggle', fixCuts, true); box.addEventListener('load', fixCuts, true);
    box.addEventListener('focusin', e => { if (e.target.matches('textarea,input[type=text],input[type=date],select,input:not([type])')) typing = true });
    box.addEventListener('focusout', () => { typing = false; setTimeout(() => { if (!typing) size() }, 250) });
    // si el contenido cambia (abrir un apartado, añadir una entrada), recalcular las páginas
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { upd(); if (performance.now() - fixedAt > 400) fixCuts() }); ro.observe(document.getElementById('main')); const ix = document.getElementById('idx'); if (ix) ro.observe(ix) }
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
    upd(); fixCuts();
  }
  function upd() {
    if (!box) return;
    const w = W(); total = Math.max(1, Math.round(box.scrollWidth / w)); page = Math.min(total - 1, Math.round(box.scrollLeft / w));
    lbl.textContent = (page + 1) + ' / ' + total;
    const say = LL('Página', 'Page', 'Página') + ' ' + (page + 1) + ' ' + LL('de', 'of', 'de') + ' ' + total; if (sr.textContent !== say) sr.textContent = say;
    bar.style.width = (100 * (page + 1) / total) + '%';
    prev.disabled = page === 0; next.disabled = page >= total - 1;
    ind.hidden = total < 2;
    if (document.body.classList.contains('paged')) { decoBuild(); decoMove(); bar.style.background = pageColor(page) }
  }
  function snap() { if (!box || typing || box._pgBusy) return; const w = W(), p = Math.round(box.scrollLeft / w); if (Math.abs(box.scrollLeft - p * w) > 2) glide(box, p * w, 200) }
  function go(p) { if (!box) return; p = Math.max(0, Math.min(total - 1, p)); glide(box, p * W(), 280) }
  const setOff = () => { const h = (location.hash || '#inicio').replace(/^#/, '').split('/')[0]; let n = 0; for (const c of h) n = (n * 31 + c.charCodeAt(0)) >>> 0; off = n % 8 };
  function apply() {
    setOff();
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
  document.addEventListener('st:view', () => { setOff(); document.body.classList.toggle('paged', on()); order(on()); if (!on()) { if (ind) ind.hidden = true; return } build(); requestAnimationFrame(() => { size(); box.scrollLeft = 0; upd(); setTimeout(() => { size() }, 350) }) });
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
    pn.addEventListener('scroll', () => { u(); clearTimeout(t); t = setTimeout(() => { if (ty || pn._pgBusy || !document.body.classList.contains('paged')) return; const w = pn.clientWidth, k = Math.round(pn.scrollLeft / w); if (Math.abs(pn.scrollLeft - k * w) > 2) glide(pn, k * w, 200) }, 140) }, { passive: true });
    swiper(pn, () => document.body.classList.contains('paged') && !sh.hidden, 'input[type=range]');
    pn.addEventListener('toggle', () => setTimeout(() => { sfix() }, 0), true);
    // alto de la hoja medido en pantalla (con «tamaño de letra» el vh de CSS crece con el zoom y la hoja se salía por arriba)
    const sh86 = () => { if (!document.body.classList.contains('paged')) { pn.style.height = ''; return } const z = parseFloat(document.documentElement.style.zoom) || 1, vh = window.visualViewport ? visualViewport.height : innerHeight; pn.style.height = Math.round(vh * .86 / z) + 'px' };
    let sct = null; const sfix = () => { sh86(); clearTimeout(sct); sct = setTimeout(() => { if (!sh.hidden && document.body.classList.contains('paged')) { sh86(); cuts(pn); u() } }, 80) };
    addEventListener('resize', () => { if (!sh.hidden) sfix() });
    pn.addEventListener('focusin', e => { if (e.target.matches('input,textarea,select')) ty = true });
    pn.addEventListener('focusout', () => { ty = false });
    new MutationObserver(() => { if (!sh.hidden) { pn.scrollLeft = 0; requestAnimationFrame(u); sfix() } }).observe(sh, { attributes: true, attributeFilter: ['hidden'] });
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
