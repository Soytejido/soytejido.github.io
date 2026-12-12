/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · resumen semanal (#semana) y exportar en PDF (#exportar). Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const $ = id => document.getElementById(id);
  const GOOD = ['Alegría', 'Calma', 'Amor'], HARD = ['Miedo', 'Tristeza', 'Rabia', 'Vergüenza'];
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const BANDS = [['mañana', 5, 12], ['tarde', 12, 19], ['noche', 19, 29]];
  const band = h => { const x = h < 5 ? h + 24 : h; return (BANDS.find(b => x >= b[1] && x < b[2]) || BANDS[2])[0] };
  const pd = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d) };
  const lc = s => String((window.LANG !== 'es' && window.T && T(s)) || s).toLowerCase();
  const LL = window.L || ((es) => es);
  let wk = 0; // 0 = esta semana, 1 = la anterior...

  function range(off) {
    const end = new Date(); end.setHours(0, 0, 0, 0); end.setDate(end.getDate() - off * 7);
    const start = new Date(end); start.setDate(start.getDate() - 6);
    return [start, end];
  }
  const inR = (t, [a, b]) => { const d = pd(t); return d >= a && d <= b };
  const top = obj => Object.entries(obj).sort((x, y) => y[1] - x[1]);
  const count = (arr, f) => arr.reduce((o, x) => { const k = f(x); if (k) o[k] = (o[k] || 0) + 1; return o }, {});
  const veces = n => n + LL(n === 1 ? ' vez' : ' veces', n === 1 ? ' time' : ' times', n === 1 ? ' vez' : ' vezes');
  const dLabel = d => d.toLocaleDateString('es', { day: 'numeric', month: 'short' });
  const BN = { 'mañana': 'morning', tarde: 'afternoon', noche: 'evening' };
  const BNP = { 'mañana': 'manhã', tarde: 'tarde', noche: 'noite' };
  const DNP = { domingo: 'O domingo', lunes: 'A segunda-feira', martes: 'A terça-feira', 'miércoles': 'A quarta-feira', jueves: 'A quinta-feira', viernes: 'A sexta-feira', 'sábado': 'O sábado' };
  const DN = { domingo: 'Sunday', lunes: 'Monday', martes: 'Tuesday', 'miércoles': 'Wednesday', jueves: 'Thursday', viernes: 'Friday', 'sábado': 'Saturday' };

  XV.semana = () => {
    const st = S(), esc = st.esc, R = range(wk), P = range(wk + 1);
    const L = st.checks().filter(c => c.t && inR(c.t, R)), Lp = st.checks().filter(c => c.t && inR(c.t, P));
    const nights = ((st.D.examen || {}).noches || []).filter(n => n.d && inR(n.d, R)).length;
    const fam = count(L, c => c.e), t = top(fam);
    const good = L.filter(c => GOOD.includes(c.e)).length, hard = L.filter(c => HARD.includes(c.e)).length;
    let lead;
    if (!L.length) lead = wk ? LL('Esa semana no hubo registros en la rueda de emociones.', 'There were no wheel entries that week.') : LL('Esta semana todavía no has registrado cómo te sientes.', "You haven't recorded how you feel this week yet.");
    else if (t.length > 1) lead = LL(`Esta semana sentiste más ${lc(t[0][0])} que ${lc(t[1][0])}.`, `This week you felt more ${lc(t[0][0])} than ${lc(t[1][0])}.`, `Esta semana você sentiu mais ${lc(t[0][0])} do que ${lc(t[1][0])}.`);
    else lead = LL(`Esta semana lo que registraste fue ${lc(t[0][0])}.`, `This week what you recorded was ${lc(t[0][0])}.`, `Esta semana o que você registrou foi ${lc(t[0][0])}.`);
    if (wk && L.length) lead = lead.replace('Esta semana', 'Esa semana').replace('This week', 'That week').replace(/^Esta semana você/, 'Naquela semana você').replace(/^Esta semana o que você/, 'Naquela semana o que você');
    const ins = [];
    if (L.length) {
      if (good || hard) ins.push(good >= hard ? LL(`Hubo ${good} momentos agradables y ${hard} difíciles.`, `There were ${good} pleasant moments and ${hard} difficult ones.`, `Houve ${good} momentos agradáveis e ${hard} difíceis.`) : LL(`Hubo más momentos difíciles (${hard}) que agradables (${good}). Mirarlo ya es un paso.`, `There were more difficult moments (${hard}) than pleasant ones (${good}). Looking at it is already a step.`, `Houve mais momentos difíceis (${hard}) do que agradáveis (${good}). Olhar para isso já é um passo.`));
      const byBand = {}; L.forEach(c => { const b = band(+c.t.slice(11, 13) || 12); (byBand[b] = byBand[b] || {})[c.e] = (byBand[b][c.e] || 0) + 1 });
      BANDS.forEach(([b]) => { if (byBand[b]) { const x = top(byBand[b])[0]; ins.push(LL(`En la ${b}, lo más frecuente fue ${lc(x[0])} (${veces(x[1])}).`, `In the ${BN[b]}, the most frequent was ${lc(x[0])} (${veces(x[1])}).`, `${b === 'mañana' ? 'Pela' : 'À'} ${BNP[b]}, o mais frequente foi ${lc(x[0])} (${veces(x[1])}).`)) } });
      const hardDay = top(count(L.filter(c => HARD.includes(c.e)), c => DAYS[pd(c.t).getDay()]));
      if (hardDay.length && hardDay[0][1] > 1) ins.push(LL(`El ${hardDay[0][0]} fue el día con más emociones difíciles.`, `${DN[hardDay[0][0]]} was the day with the most difficult emotions.`, `${DNP[hardDay[0][0]]} foi o dia com mais emoções difíceis.`));
      const body = top(count(L.flatMap(c => c.b || []), x => x));
      if (body.length) ins.push(LL(`Donde más lo sentiste en el cuerpo: ${lc(body[0][0])}.`, `Where you felt it most in your body: ${lc(body[0][0])}.`, `Onde você mais sentiu isso no corpo: ${lc(body[0][0])}.`));
      const avg = L.reduce((s, c) => s + (+c.i || 3), 0) / L.length;
      ins.push(LL(`Intensidad promedio: ${st.INT[Math.round(avg) - 1].toLowerCase()}.`, `Average intensity: ${lc(st.INT[Math.round(avg) - 1])}.`, `Intensidade média: ${lc(st.INT[Math.round(avg) - 1])}.`));
      if (Lp.length) { const dlt = L.length - Lp.length; ins.push(dlt > 0 ? LL(`Registraste ${dlt} más que la semana anterior.`, `You recorded ${dlt} more than the previous week.`, `Você registrou ${dlt} a mais que na semana anterior.`) : dlt < 0 ? LL(`Registraste ${-dlt} menos que la semana anterior.`, `You recorded ${-dlt} fewer than the previous week.`, `Você registrou ${-dlt} a menos que na semana anterior.`) : LL('Registraste lo mismo que la semana anterior.', 'You recorded the same as the previous week.')) }
    }
    if (nights) ins.push(LL(`Hiciste ${nights} ${nights === 1 ? 'examen nocturno' : 'exámenes nocturnos'}.`, `You did ${nights} nightly ${nights === 1 ? 'examination' : 'examinations'}.`, `Você fez ${nights} ${nights === 1 ? 'exame noturno' : 'exames noturnos'}.`));
    const words = top(count(L.flatMap(c => c.w || []), x => x)).slice(0, 6);
    const mx = Math.max(1, ...t.map(x => x[1]));
    const days = []; for (let i = 0; i < 7; i++) { const d = new Date(R[0]); d.setDate(d.getDate() + i); days.push(d) }
    const strip = days.map(d => { const k = st.dayKey(d), es = L.filter(x => x.t.startsWith(k)); return `<div><span>${'DLMXJVS'[d.getDay()]}</span>${es.slice(0, 6).map(x => `<i style="background:${st.ECOL[x.e] || '#999'}" title="${esc(x.e)}"></i>`).join('')}</div>` }).join('');
    return st.head('Tu semana', `${dLabel(R[0])} ${LL('al', 'to')} ${dLabel(R[1])}`, `<span class="chip">${L.length} ${L.length === 1 ? 'registro' : 'registros'}</span>`, 'var(--d1)', '#93a3ff', 52) +
      `<div class="body" style="--col:var(--c1)">
      <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" type="button" id="wkPrev">← Semana anterior</button>${wk ? '<button class="btn" type="button" id="wkNext">Siguiente →</button>' : ''}</div>
      <div class="card"><p style="font:600 22px/1.25 Gelasio,Georgia,serif;margin:0">${esc(lead)}</p>
      ${ins.length ? `<ul class="lst" style="margin-top:12px">${ins.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${L.length ? '' : `<p class="note">Cada vez que uses la rueda, aquí verás tus patrones: qué sientes más, a qué hora y dónde lo sientes en el cuerpo.</p><a class="btn fill" href="#hoy" style="display:inline-flex;align-items:center;text-decoration:none;margin-top:8px">Registrar cómo me siento</a>`}</div>
      <div class="card"><h4>Día a día</h4><div class="strip" style="grid-template-columns:repeat(7,1fr)">${strip}</div></div>
      ${t.length ? `<h3>Lo que más sentiste</h3><div class="card bars">${t.map(([e, v]) => `<div><span>${esc(e)}</span><i style="width:${v / mx * 100}%;background:${st.ECOL[e] || '#999'}"></i><em>${v}</em></div>`).join('')}</div>` : ''}
      ${words.length ? `<h3>Tus palabras</h3><div class="card"><div class="chips">${words.map(([w, n]) => `<span class="chip2">${esc(w)} · ${n}</span>`).join('')}</div></div>` : ''}
      <p class="note">Este resumen se calcula en tu teléfono con tus registros de la rueda y del examen nocturno.</p></div>`;
  };
  document.addEventListener('click', e => {
    if (e.target.id === 'wkPrev') { wk++; S().show() }
    if (e.target.id === 'wkNext') { wk = Math.max(0, wk - 1); S().show() }
  });
  addEventListener('hashchange', () => { if (location.hash !== '#semana') wk = 0 });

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
  window.XHOME.push(['semana', 'Tu semana', 'var(--c1)'], ['exportar', 'Exportar en PDF', 'var(--c3)']);
})();
