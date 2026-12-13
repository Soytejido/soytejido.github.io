/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · exportar en PDF (#exportar). Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const $ = id => document.getElementById(id);

  // #semana (Tus patrones) vive ahora en extra9.js

  /* ---------- 8. Exportar en PDF ---------- */
  const PARTS = [['emociones', 'Registro de emociones (rueda)'], ['noches', 'Examen de conciencia nocturno'], ['claridad', 'Momentos de claridad'], ['ap1', 'Apartado 1 · Día a Día'], ['ap2', 'Apartado 2 · Sentir'], ['ap3', 'Apartado 3 · Biografía Emocional y línea de vida']];
  XV.exportar = () => S().head('Para llevar a terapia o guardar', 'Exportar en PDF', '<span class="chip">Tú eliges qué incluir</span>', 'var(--d3)', '#f0c24a', 61) +
    `<div class="body" style="--col:var(--c3)"><div class="card"><h4>¿Qué quieres incluir?</h4><div class="chips" id="xpParts" style="flex-direction:column;align-items:flex-start">${PARTS.map(([k, l]) => `<label><input type="checkbox" value="${k}" checked>${l}</label>`).join('')}</div>
    <label class="q" for="xpName">Nombre en la portada (opcional)</label><input type="text" id="xpName" autocomplete="name">
    <div class="row"><button class="btn fill" type="button" id="xpGo">Crear PDF</button></div>
    <p class="note">En la ventana que se abre, elige <b>Guardar como PDF</b> en el destino de la impresora. El archivo tiene todo lo que escribiste en esas partes: guárdalo en un lugar seguro y compártelo solo con quien tú decidas.</p></div></div>`;

  function vtext(v) { return Array.isArray(v) ? v.filter(Boolean).join(', ') : String(v ?? '').trim() }
  const P = (esc, s) => esc(s).replace(/\n/g, '<br>');
  function activityHTML(a, esc, fmt, DD) {
    const o = (DD || S().D)[a.id] || {}; let h = '';
    a.b.forEach(b => {
      if ((b.t === 'q' || b.t === 'pick') && vtext(o[b.k])) h += `<p class="pq">${b.l}</p><p>${P(esc, vtext(o[b.k]))}</p>`;
      if (b.t === 'rep') (o[b.k] || []).forEach((e, j) => {
        const rows = b.fields.filter(f => vtext(e[f.k])).map(f => `<p class="pq">${f.l}</p><p>${P(esc, vtext(e[f.k]))}</p>`).join('');
        if (rows) h += `<div class="pe"><p class="pd">${b.date && e.d ? esc(fmt(e.d)) : esc(b.l) + ' ' + (j + 1)}</p>${rows}</div>`;
      });
      if (b.t === 'bin' && (o.frases || []).length) h += `<p class="pq">Frases por soltar</p><p>${(o.frases || []).map(esc).join(' · ')}</p>`;
    });
    if (a.id === 'examen') return '';
    return h ? `<section><h2>${esc(a.title)}</h2><p class="pk">${esc(a.et)}</p>${h}</section>` : '';
  }
  function buildPrint(parts, name, src) {
    const st = S(), esc = st.esc, fmt = st.fmt, DD = (src && src.D) || st.D; let h = '';
    if (parts.includes('emociones')) { const L = (DD.checkin || {}).list || []; if (L.length) h += `<section><h2>Registro de emociones</h2>${L.map(c => `<div class="pe"><p class="pd">${esc(fmt(c.t.slice(0, 10)))}, ${esc(c.t.slice(11))} · <b style="color:${st.ECOL[c.e] || '#333'}">${esc(c.e)}</b>${(c.w || []).length ? ' · ' + esc(c.w.join(', ')) : ''} · ${esc(st.INT[(c.i || 3) - 1])}</p>${(c.b || []).length ? `<p class="pq">En el cuerpo: ${esc(c.b.join(', '))}</p>` : ''}${c.n ? `<p>${P(esc, c.n)}</p>` : ''}</div>`).join('')}</section>` }
    if (parts.includes('noches')) { const N = (DD.examen || {}).noches || []; if (N.length) h += `<section><h2>Examen de conciencia nocturno</h2>${N.map(n => `<div class="pe"><p class="pd">${esc(fmt(n.d))}</p>${st.NIGHT.filter(q => q.k && vtext(n[q.k])).map(q => `<p class="pq">${q.x}</p><p>${P(esc, n[q.k])}</p>`).join('')}</div>`).join('')}</section>` }
    if (parts.includes('claridad') && window.XCLAR) h += XCLAR.html(DD, esc, fmt);
    [1, 2, 3].forEach(ap => { if (parts.includes('ap' + ap)) st.A.filter(a => a.ap === ap).forEach(a => h += activityHTML(a, esc, fmt, DD)) });
    if (parts.includes('ap3')) { const hu = (DD.linea || {}).huellas || []; if (hu.length) h += `<section><h2>Mi línea de vida · huellas</h2>${hu.map(x => `<p>${esc(x.cuando || 's. f.')} · <b>${esc(x.que)}</b> · ${esc(x.int || '')}</p>`).join('')}</section>` }
    const d = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<header><svg width="40" height="40" viewBox="0 0 26 26"><path d="M13 1l12 12-12 12L1 13z" fill="#3346a8"/><path d="M13 7l6 6-6 6-6-6z" fill="#c4234f"/><circle cx="13" cy="13" r="2.4" fill="#b07800"/></svg><h1>Soy Tejido · Mi bitácora emocional</h1><p>${name ? esc(name) + ' · ' : ''}${esc(d)}</p><p class="conf">Documento personal y confidencial.</p></header>` + (h || '<p>No hay nada escrito todavía en las partes elegidas.</p>');
  }
  document.addEventListener('click', e => {
    if (e.target.id !== 'xpGo') return;
    const parts = [...document.querySelectorAll('#xpParts input:checked')].map(i => i.value);
    if (!parts.length) { S().toast('Elige al menos una parte'); return }
    let doc = $('printdoc'); if (!doc) { doc = document.createElement('div'); doc.id = 'printdoc'; document.body.appendChild(doc) }
    doc.innerHTML = buildPrint(parts, ($('xpName').value || '').trim().slice(0, 80));
    document.body.classList.add('printing');
    window.XT && XT.gc('exportar-pdf', 'Exportó en PDF');
    const done = () => document.body.classList.remove('printing');
    addEventListener('afterprint', done, { once: true });
    try { window.print() } catch (err) { done(); S().toast('Este teléfono no permite imprimir desde aquí', '#ff7a9c') }
  });

  window.XP = { buildPrint, PARTS };
  window.XHOME.push(['exportar', 'Exportar en PDF', 'var(--c3)']);
})();
