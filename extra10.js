/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · (extra10.js) Tus patrones (#semana, también #patrones) y Buscar en lo escrito (#buscar).
   Patrones: resumen de la semana o del mes con lo registrado en Sentir hoy (rueda) y en Claridad:
   qué se repite, en qué días y a qué hora, y qué te ayudó a pasar de algo difícil a algo más llevadero.
   Para "qué te ayudó" se anotan las respiraciones terminadas en D.respiro = {list:[{t:'AAAA-MM-DD HH:MM', r:'estilo'}]}
   ('soytejido:respiro', entra sola en las copias). Todo se calcula en el teléfono. Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const TT = s => (window.LANG && window.LANG !== 'es' && window.T && window.T(s)) || s;
  const lc = s => TT(s).toLowerCase();
  const GOOD = ['Alegría', 'Calma', 'Amor'], HARD = ['Miedo', 'Tristeza', 'Rabia', 'Vergüenza'];
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const stamp = () => { const d = new Date(); return ymd(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) };
  const pd = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d) };
  const ts = s => { const d = pd(s), hm = (s.slice(11, 16) || '12:00').split(':').map(Number); d.setHours(hm[0] || 0, hm[1] || 0); return +d };
  const top = obj => Object.entries(obj).sort((x, y) => y[1] - x[1]);
  const count = (arr, f) => arr.reduce((o, x) => { const k = f(x); if (k) o[k] = (o[k] || 0) + 1; return o }, {});
  const veces = n => n === 1 ? LL('1 vez', 'once', '1 vez') : LL(n + ' veces', n + ' times', n + ' vezes');
  const ecol = e => S().ECOL[e] || '#999';
  const evar = e => { const i = S().EMO.findIndex(x => x[0] === e); return i < 0 ? 'var(--ink)' : `var(--e${i})` };

  /* ---------- Respiraciones terminadas (para "qué te ayudó") ---------- */
  const breaths = () => { const D = S().D; if (!D.respiro) { try { D.respiro = JSON.parse(localStorage.getItem('soytejido:respiro') || 'null') } catch (e) {} } D.respiro = D.respiro || {}; D.respiro.list = D.respiro.list || []; return D.respiro.list };
  let lastStyle = 'diafragma';
  document.addEventListener('st:breath', e => {
    const d = e.detail || {}; if (d.r) lastStyle = d.r;
    if (d.done && window.ST) { breaths().unshift({ t: stamp(), r: lastStyle }); if (breaths().length > 400) breaths().length = 400; S().persist('respiro') }
  });
  const BR = { suspiro: ['Suspiro fisiológico', 'Physiological sigh', 'Suspiro fisiológico'], exhala: ['Exhalación prolongada', 'Long exhale', 'Expiração prolongada'], dormir: ['4-7-8', '4-7-8', '4-7-8'],
    cuadrada: ['Cuadrada', 'Box', 'Quadrada'], coherente: ['Coherente', 'Coherent', 'Coerente'], diafragma: ['Diafragmática', 'Diaphragmatic', 'Diafragmática'], veinte: ['De 1 a 20', 'From 1 to 20', 'De 1 a 20'] };
  const brName = r => LL(...(BR[r] || BR.diafragma));

  /* ---------- Periodo: semana (7 días) o mes (calendario) ---------- */
  let per = 'w', off = 0;
  try { per = sessionStorage.getItem('soytejido-per') === 'm' ? 'm' : 'w' } catch (e) {}
  function range(p, o) {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    if (p === 'm') { const a = new Date(t.getFullYear(), t.getMonth() - o, 1), b = new Date(t.getFullYear(), t.getMonth() - o + 1, 0); return [a, b > t ? t : b] }
    const b = new Date(t); b.setDate(b.getDate() - o * 7); const a = new Date(b); a.setDate(a.getDate() - 6); return [a, b];
  }
  const inR = (s, [a, b]) => { if (!s) return false; const d = pd(s); return d >= a && d <= b };
  const dL = (d, o) => d.toLocaleDateString('es', o || { day: 'numeric', month: 'short' });
  const WD = () => LL('DLMXJVS', 'SMTWTFS', 'DSTQQSS');
  const WDN = i => new Date(2026, 10, 1 + i).toLocaleDateString(window.LANG === 'en' ? 'en-US' : window.LANG === 'pt' ? 'pt-BR' : 'es', { weekday: 'long' }); // 1 nov 2026 = domingo
  const BANDS = [['m', 5, 12], ['t', 12, 19], ['n', 19, 29]];
  const band = h => { const x = h < 5 ? h + 24 : h; return (BANDS.find(b => x >= b[1] && x < b[2]) || BANDS[2])[0] };
  const BNAME = { m: ['En la mañana', 'In the morning', 'De manhã'], t: ['En la tarde', 'In the afternoon', 'À tarde'], n: ['En la noche', 'At night', 'À noite'] };

  function data(R) {
    const st = S(), C = st.checks().filter(c => c.t && inR(c.t, R));
    const K = (((st.D.claridad || {}).list) || []).filter(m => inR(m.d, R));
    const N = (((st.D.examen || {}).noches) || []).filter(n => inR(n.d, R));
    const B = breaths().filter(b => inR(b.t, R));
    const E = [...C.map(c => ({ e: c.e, d: c.t })), ...K.filter(m => m.e).map(m => ({ e: m.e, d: m.d }))];
    return { C, K, N, B, E };
  }

  // Qué te ayudó: de un registro difícil al siguiente más llevadero (en menos de 24 h), y qué hubo entre medio
  function helped(C) {
    const all = S().checks().filter(c => c.t).slice().sort((a, b) => ts(a.t) - ts(b.t));
    const inC = new Set(C), out = [];
    all.forEach((h, j) => {
      if (!inC.has(h) || !HARD.includes(h.e)) return;
      const nx = all[j + 1]; if (!nx || ts(nx.t) - ts(h.t) > 864e5) return;
      const better = GOOD.includes(nx.e) || (!HARD.includes(nx.e) && (+nx.i || 3) <= (+h.i || 3)) || (nx.e === h.e && (+nx.i || 3) < (+h.i || 3));
      if (!better) return;
      const a = ts(h.t), b = ts(nx.t);
      const br = breaths().filter(x => { const v = ts(x.t); return v >= a && v <= b });
      const cl = (((S().D.claridad || {}).list) || []).filter(m => m.t && ts(m.t) >= a && ts(m.t) <= b);
      out.push({ h, nx, br, cl });
    });
    return out;
  }

  XV.semana = () => {
    const st = S(), esc = st.esc, R = range(per, off), P = range(per, off + 1);
    const { C, K, N, B, E } = data(R), prev = data(P);
    const fam = top(count(E, x => x.e)), mx = Math.max(1, ...fam.map(x => x[1]));
    const good = E.filter(x => GOOD.includes(x.e)).length, hard = E.filter(x => HARD.includes(x.e)).length;
    const isW = per === 'w', now = off === 0;
    const thisP = isW ? (now ? LL('Esta semana', 'This week', 'Esta semana') : LL('Esa semana', 'That week', 'Naquela semana')) : (now ? LL('Este mes', 'This month', 'Este mês') : LL('Ese mes', 'That month', 'Naquele mês'));

    let lead;
    if (!E.length) lead = now ? (isW ? LL('Esta semana todavía no has registrado cómo te sientes.', "You haven't recorded how you feel this week yet.", 'Esta semana você ainda não registrou como se sente.') : LL('Este mes todavía no has registrado cómo te sientes.', "You haven't recorded how you feel this month yet.", 'Este mês você ainda não registrou como se sente.'))
      : LL('En ese tiempo no hubo registros de emociones.', 'There were no emotion entries in that time.', 'Nesse período não houve registros de emoções.');
    else if (fam.length > 1) lead = LL(`${thisP} sentiste más ${lc(fam[0][0])} que ${lc(fam[1][0])}.`, `${thisP} you felt more ${lc(fam[0][0])} than ${lc(fam[1][0])}.`, `${thisP} você sentiu mais ${lc(fam[0][0])} do que ${lc(fam[1][0])}.`);
    else lead = LL(`${thisP} lo que registraste fue ${lc(fam[0][0])}.`, `${thisP} what you recorded was ${lc(fam[0][0])}.`, `${thisP} o que você registrou foi ${lc(fam[0][0])}.`);

    // Lo que se repite
    const ins = [];
    if (E.length) {
      if (good || hard) ins.push(good >= hard ? LL(`Hubo ${good} momentos agradables y ${hard} difíciles.`, `There were ${good} pleasant moments and ${hard} difficult ones.`, `Houve ${good} momentos agradáveis e ${hard} difíceis.`) : LL(`Hubo más momentos difíciles (${hard}) que agradables (${good}). Mirarlo ya es un paso.`, `There were more difficult moments (${hard}) than pleasant ones (${good}). Looking at it is already a step.`, `Houve mais momentos difíceis (${hard}) do que agradáveis (${good}). Olhar para isso já é um passo.`));
      const byB = {}; C.forEach(c => { const b = band(+c.t.slice(11, 13) || 12); (byB[b] = byB[b] || {})[c.e] = (byB[b][c.e] || 0) + 1 });
      BANDS.forEach(([b]) => { if (byB[b]) { const x = top(byB[b])[0]; ins.push(LL(...BNAME[b]) + LL(`, lo más frecuente fue ${lc(x[0])} (${veces(x[1])}).`, `, the most frequent was ${lc(x[0])} (${veces(x[1])}).`, `, o mais frequente foi ${lc(x[0])} (${veces(x[1])}).`)) } });
      const hd = top(count(E.filter(x => HARD.includes(x.e)), x => String(pd(x.d).getDay())));
      if (hd.length && hd[0][1] > 1) ins.push(LL(`El día de la semana con más emociones difíciles fue el ${WDN(+hd[0][0])}.`, `The weekday with the most difficult emotions was ${cap(WDN(+hd[0][0]))}.`, `O dia da semana com mais emoções difíceis foi ${WDN(+hd[0][0])}.`));
      const gd = top(count(E.filter(x => GOOD.includes(x.e)), x => String(pd(x.d).getDay())));
      if (gd.length && gd[0][1] > 1) ins.push(LL(`El día de la semana más agradable fue el ${WDN(+gd[0][0])}.`, `Your most pleasant weekday was ${cap(WDN(+gd[0][0]))}.`, `O dia da semana mais agradável foi ${WDN(+gd[0][0])}.`));
      const body = top(count(C.flatMap(c => c.b || []), x => x));
      if (body.length) body[0][0] = TT(body[0][0]);
      if (body.length) ins.push(LL(`Donde más lo sentiste en el cuerpo: ${lc(body[0][0])}.`, `Where you felt it most in your body: ${lc(body[0][0])}.`, `Onde você mais sentiu no corpo: ${lc(body[0][0])}.`));
      if (C.length) { const avg = C.reduce((s, c) => s + (+c.i || 3), 0) / C.length; { const k = Math.round(avg) - 1; ins.push(LL('Intensidad promedio: ', 'Average intensity: ', 'Intensidade média: ') + LL(st.INT[k].toLowerCase(), ['very mild', 'mild', 'medium', 'strong', 'very strong'][k], ['muito leve', 'leve', 'média', 'forte', 'muito forte'][k]) + '.') } }
      if (prev.E.length) { const dl = E.length - prev.E.length, pw = isW ? LL('la semana anterior', 'the previous week', 'na semana anterior') : LL('el mes anterior', 'the previous month', 'no mês anterior'); ins.push(dl > 0 ? LL(`Registraste ${dl} más que ${pw}.`, `You recorded ${dl} more than ${pw}.`, `Você registrou ${dl} a mais que ${pw}.`) : dl < 0 ? LL(`Registraste ${-dl} menos que ${pw}.`, `You recorded ${-dl} fewer than ${pw}.`, `Você registrou ${-dl} a menos que ${pw}.`) : LL(`Registraste lo mismo que ${pw}.`, `You recorded the same as ${pw}.`, `Você registrou o mesmo que ${pw}.`)) }
    }
    const acts = [];
    if (K.length) acts.push(K.length === 1 ? LL('1 momento de claridad', '1 moment of clarity', '1 momento de clareza') : LL(`${K.length} momentos de claridad`, `${K.length} moments of clarity`, `${K.length} momentos de clareza`));
    if (N.length) acts.push(N.length === 1 ? LL('1 examen nocturno', '1 nightly examination', '1 exame noturno') : LL(`${N.length} exámenes nocturnos`, `${N.length} nightly examinations`, `${N.length} exames noturnos`));
    if (B.length) acts.push(B.length === 1 ? LL('1 respiración completa', '1 full breathing session', '1 respiração completa') : LL(`${B.length} respiraciones completas`, `${B.length} full breathing sessions`, `${B.length} respirações completas`));

    // Días: semana = un punto por registro; mes = calendario con la emoción que más se repitió cada día
    const days = []; for (let d = new Date(R[0]); d <= R[1]; d.setDate(d.getDate() + 1)) days.push(new Date(d));
    const byDay = k => E.filter(x => x.d.startsWith(k));
    let cal;
    if (isW) cal = `<div class="strip" style="grid-template-columns:repeat(7,minmax(0,1fr))">${days.map(d => { const es = byDay(ymd(d)); return `<div><span>${WD()[d.getDay()]}</span>${es.slice(0, 6).map(x => `<i style="background:${ecol(x.e)}" title="${esc(TT(x.e))}"></i>`).join('')}</div>` }).join('')}</div>`;
    else {
      const lead0 = (R[0].getDay() + 6) % 7, wd = LL('LMXJVSD', 'MTWTFSS', 'STQQSSD');
      const cells = [...wd].map(w => `<b>${w}</b>`).join('') + '<span></span>'.repeat(lead0) + days.map(d => { const es = byDay(ymd(d)), t = top(count(es, x => x.e)); return `<span${t.length ? ` style="--pc:${ecol(t[0][0])}" class="on" title="${esc(TT(t[0][0]))} · ${es.length}"` : ''}><em>${d.getDate()}</em>${es.length > 1 ? `<small>${es.length}</small>` : ''}</span>` }).join('');
      cal = `<div class="ptcal">${cells}</div>`;
      // en qué días de la semana se repite cada cosa
      const wk = [1, 2, 3, 4, 5, 6, 0].map(i => { const es = E.filter(x => pd(x.d).getDay() === i), t = top(count(es, x => x.e)); return [i, es.length, t[0]] });
      if (E.length) cal += `<h4 style="margin-top:16px">${LL('Por día de la semana', 'By day of the week', 'Por dia da semana')}</h4><ul class="ptwk">${wk.map(([i, n, t]) => `<li><span>${cap(WDN(i))}</span>${t ? `<i style="background:${ecol(t[0])}"></i><b>${esc(TT(t[0]))}</b><small>${n} ${n === 1 ? LL('registro', 'entry', 'registro') : LL('registros', 'entries', 'registros')}</small>` : `<small>${LL('sin registros', 'no entries', 'sem registros')}</small>`}</li>`).join('')}</ul>`;
    }

    // Qué te ayudó
    const H = helped(C), hb = H.filter(x => x.br.length), hc = H.filter(x => x.cl.length);
    const help = [];
    if (H.length) {
      help.push(H.length === 1 ? LL('Una vez pasaste de algo difícil a algo más llevadero.', 'Once you went from something difficult to something lighter.', 'Uma vez você passou de algo difícil para algo mais leve.') : LL(`${H.length} veces pasaste de algo difícil a algo más llevadero.`, `${H.length} times you went from something difficult to something lighter.`, `${H.length} vezes você passou de algo difícil para algo mais leve.`));
      if (hb.length) { const tb = top(count(hb.flatMap(x => x.br), x => x.r))[0][0]; help.push(LL(`En ${hb.length} de esas veces respiraste antes, sobre todo con «${brName(tb)}».`, `${hb.length} of those times you did a breathing exercise first, mostly «${brName(tb)}».`, `Em ${hb.length} dessas vezes você respirou antes, sobretudo com «${brName(tb)}».`)) }
      if (hc.length) help.push(LL(`En ${hc.length} anotaste un momento de claridad entre medio.`, `In ${hc.length} you wrote down a moment of clarity in between.`, `Em ${hc.length} você anotou um momento de clareza no meio.`));
    }
    const after = B.map(b => { const v = ts(b.t); return st.checks().filter(c => c.t && ts(c.t) >= v && ts(c.t) - v <= 3 * 36e5).sort((x, y) => ts(x.t) - ts(y.t))[0] }).filter(Boolean);
    if (after.length) { const g = after.filter(c => !HARD.includes(c.e)).length; help.push(LL(`Después de respirar, ${g} de ${after.length} registros fueron agradables o neutros.`, `After breathing, ${g} of ${after.length} entries were pleasant or neutral.`, `Depois de respirar, ${g} de ${after.length} registros foram agradáveis ou neutros.`)) }
    const notes = H.filter(x => x.nx.n || x.cl.length).slice(-3).reverse();
    const helpHTML = help.length ? `<ul class="lst">${help.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${notes.length ? `<p class="ql" style="margin-top:12px">${LL('Lo que escribiste en esos momentos', 'What you wrote in those moments', 'O que você escreveu nesses momentos')}</p><ul class="pthelp">${notes.map(x => `<li><small><b style="color:${evar(x.h.e)}">${esc(TT(x.h.e))}</b> → <b style="color:${evar(x.nx.e)}">${esc(TT(x.nx.e))}</b> · ${esc(dL(pd(x.nx.t), { weekday: 'short', day: 'numeric', month: 'short' }))}</small><p data-user>${esc(x.nx.n || x.cl[0].x)}</p></li>`).join('')}</ul>` : ''}`
      : `<p class="note" style="margin:0">${LL('Cuando registres una emoción difícil y después otra más llevadera, aquí verás qué hiciste entre medio: si respiraste, si anotaste un momento de claridad y lo que escribiste.', 'When you record a difficult emotion and later a lighter one, here you will see what you did in between: whether you breathed, wrote down a moment of clarity, and what you wrote.', 'Quando você registrar uma emoção difícil e depois outra mais leve, aqui verá o que fez no meio: se respirou, se anotou um momento de clareza e o que escreveu.')}</p>`;

    const words = top(count(C.flatMap(c => c.w || []), x => x)).slice(0, 8).map(([w, n]) => [TT(w), n]);
    const label = isW ? `${dL(R[0])} ${LL('al', 'to', 'a')} ${dL(R[1])}` : cap(dL(R[0], { month: 'long', year: 'numeric' }));
    const tab = (k, l) => `<label><input type="radio" name="ptper" value="${k}" ${per === k ? 'checked' : ''}>${l}</label>`;
    return st.head(LL('Lo que se repite en ti', 'What repeats in you', 'O que se repete em você'), LL('Tus patrones', 'Your patterns', 'Seus padrões'), `<span class="chip">${E.length} ${E.length === 1 ? LL('registro', 'entry', 'registro') : LL('registros', 'entries', 'registros')}</span>`, 'var(--d1)', '#93a3ff', 52) +
      `<div class="body" style="--col:var(--c1)">
      <div class="chips ptper" role="radiogroup" aria-label="${esc(LL('Periodo', 'Period', 'Período'))}">${tab('w', LL('Semana', 'Week', 'Semana'))}${tab('m', LL('Mes', 'Month', 'Mês'))}</div>
      <p class="ptnav"><button class="btn" type="button" id="ptPrev" aria-label="${esc(isW ? LL('Semana anterior', 'Previous week', 'Semana anterior') : LL('Mes anterior', 'Previous month', 'Mês anterior'))}">‹</button><b>${esc(label)}</b><button class="btn" type="button" id="ptNext" ${off ? '' : 'disabled'} aria-label="${esc(isW ? LL('Semana siguiente', 'Next week', 'Próxima semana') : LL('Mes siguiente', 'Next month', 'Próximo mês'))}">›</button></p>
      <div class="card"><p class="ptlead">${esc(lead)}</p>
      ${ins.length ? `<ul class="lst">${ins.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${acts.length ? `<p class="note">${LL('Además: ', 'Also: ', 'Além disso: ')}${esc(acts.join(' · '))}.</p>` : ''}
      ${E.length || !now ? '' : `<p class="note">${LL('Cada vez que uses la rueda de Sentir hoy o anotes un momento de claridad con su emoción, aquí verás qué se repite, en qué días y qué te ayuda.', 'Each time you use the Feel today wheel or note a moment of clarity with its emotion, here you will see what repeats, on which days and what helps you.', 'Cada vez que você usar a roda de Sentir hoje ou anotar um momento de clareza com sua emoção, aqui verá o que se repete, em que dias e o que te ajuda.')}</p><a class="btn fill" href="#hoy" style="display:inline-flex;align-items:center;text-decoration:none;margin-top:8px">${LL('Registrar cómo me siento', 'Record how I feel', 'Registrar como me sinto')}</a>`}</div>
      <h3>${isW ? LL('Día a día', 'Day by day', 'Dia a dia') : LL('Tu mes', 'Your month', 'Seu mês')}</h3><div class="card">${cal}</div>
      ${fam.length ? `<h3>${LL('Lo que más sentiste', 'What you felt most', 'O que você mais sentiu')}</h3><div class="card bars">${fam.map(([e, v]) => `<div><span>${esc(TT(e))}</span><i style="width:${v / mx * 100}%;background:${ecol(e)}"></i><em>${v}</em></div>`).join('')}${K.some(m => m.e) ? `<p class="note">${LL('Incluye las emociones de tus momentos de claridad.', 'Includes the emotions of your moments of clarity.', 'Inclui as emoções dos seus momentos de clareza.')}</p>` : ''}</div>` : ''}
      <h3>${LL('Qué te ayudó', 'What helped you', 'O que te ajudou')}</h3><div class="card">${helpHTML}</div>
      ${words.length ? `<h3>${LL('Tus palabras', 'Your words', 'Suas palavras')}</h3><div class="card"><div class="chips">${words.map(([w, n]) => `<span class="chip2">${esc(w)} · ${n}</span>`).join('')}</div></div>` : ''}
      <div class="card"><h4>${LL('¿Buscas algo que escribiste?', 'Looking for something you wrote?', 'Procurando algo que você escreveu?')}</h4><a class="btn" href="#buscar" style="display:inline-flex;align-items:center;text-decoration:none">${LL('Buscar en lo escrito', 'Search what I wrote', 'Buscar no que escrevi')}</a></div>
      <p class="note">${LL('Este resumen se calcula en tu teléfono con lo que registras en Sentir hoy, Claridad, Respirar y el examen nocturno. Nadie más lo ve.', 'This summary is calculated on your phone from what you record in Feel today, Clarity, Breathe and the nightly examination. No one else sees it.', 'Este resumo é calculado no seu telefone com o que você registra em Sentir hoje, Clareza, Respirar e o exame noturno. Ninguém mais vê.')}</p></div>`;
  };
  XV.patrones = XV.semana;
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const onPt = () => /^#(semana|patrones)$/.test(location.hash);
  document.addEventListener('click', e => {
    if (!onPt()) return;
    if (e.target.id === 'ptPrev') { off++; S().show() }
    if (e.target.id === 'ptNext' && off) { off--; S().show() }
  });
  document.addEventListener('change', e => {
    if (!onPt() || e.target.name !== 'ptper') return;
    per = e.target.value; off = 0; try { sessionStorage.setItem('soytejido-per', per) } catch (x) {} S().show();
  });
  addEventListener('hashchange', () => { if (!onPt()) off = 0 });

  /* ---------- Buscar en lo escrito (#buscar) ---------- */
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const vtext = v => Array.isArray(v) ? v.filter(x => typeof x === 'string').join(', ') : typeof v === 'string' ? v : '';
  // Reúne todo lo escrito: {src, tit, q, x, d (AAAA-MM-DD o ''), e (emoción o ''), href}
  function corpus() {
    const st = S(), D = st.D, out = [];
    st.checks().forEach(c => out.push({ src: 'hoy', tit: LL('Sentir hoy', 'Feel today', 'Sentir hoje'), x: [(c.w || []).map(TT).join(', '), (c.b || []).map(TT).join(', '), c.n || ''].filter(Boolean).join(' · '), d: (c.t || '').slice(0, 10), hm: (c.t || '').slice(11, 16), e: c.e || '', href: 'hoy' }));
    (((D.claridad || {}).list) || []).forEach(m => out.push({ src: 'claridad', tit: LL('Momento de claridad', 'Moment of clarity', 'Momento de clareza'), x: m.x || '', d: m.d || '', e: m.e || '', href: 'claridad' }));
    st.A.forEach(a => {
      const o = D[a.id]; if (!o || typeof o !== 'object') return;
      (a.b || []).forEach(b => {
        if ((b.t === 'q' || b.t === 'pick') && vtext(o[b.k]).trim()) out.push({ src: 'act', tit: a.title, q: b.l, x: vtext(o[b.k]), d: '', e: '', href: a.id });
        if (b.t === 'rep') (o[b.k] || []).forEach(en => { const x = (b.fields || []).map(f => vtext(en[f.k]).trim()).filter(Boolean).join(' · '); if (x) out.push({ src: 'act', tit: a.title, q: b.l, x, d: b.date && en.d ? en.d : '', e: '', href: a.id }) });
        if (b.t === 'bin' && (o.frases || []).length) out.push({ src: 'act', tit: a.title, q: LL('Frases por soltar', 'Phrases to let go', 'Frases para soltar'), x: o.frases.join(' · '), d: '', e: '', href: a.id });
      });
      if (a.close && o.cierre) out.push({ src: 'act', tit: a.title, q: LL('Cierre', 'Closing', 'Fechamento'), x: vtext(o.cierre), d: '', e: '', href: a.id });
    });
    ((D.linea || {}).huellas || []).forEach(h => out.push({ src: 'linea', tit: LL('Mi línea de vida', 'My lifeline', 'Minha linha da vida'), x: [h.que, h.cuando, h.int].filter(Boolean).join(' · '), d: '', e: '', href: 'linea' }));
    return out.filter(r => r.x || r.e);
  }
  let bq = '', be = '', bs = '';
  function snippet(x, q, esc) {
    const n = norm(x); let i = q ? n.indexOf(q) : -1;
    // la coincidencia se busca sin tildes; map[] lleva cada letra normalizada a su posición en el texto original
    if (i >= 0) { const map = []; let k = 0; for (let j = 0; j < x.length; j++) { const m = norm(x[j]); for (let r = 0; r < m.length; r++) map[k++] = j } map[k] = x.length; const a = map[i], b = map[i + q.length] ?? x.length; const s = Math.max(0, a - 60), t = Math.min(x.length, b + 90); return (s ? '…' : '') + esc(x.slice(s, a)) + '<mark>' + esc(x.slice(a, b)) + '</mark>' + esc(x.slice(b, t)) + (t < x.length ? '…' : '') }
    return esc(x.length > 150 ? x.slice(0, 150) + '…' : x);
  }
  function results() {
    const st = S(), esc = st.esc, q = norm(bq.trim()), en = be ? norm(be) : '', enT = be ? norm(TT(be)) : '';
    if (!q && !be && !bs) return `<p class="note">${LL('Escribe una palabra o elige una emoción para ver todo lo que escribiste sobre eso.', 'Type a word or choose an emotion to see everything you wrote about it.', 'Escreva uma palavra ou escolha uma emoção para ver tudo o que você escreveu sobre isso.')}</p>`;
    let R = corpus().filter(r => {
      if (bs && r.src !== bs && !(bs === 'act' && r.src === 'linea')) return false;
      const n = norm(r.x) + ' ' + norm(r.q) + ' ' + norm(r.tit);
      if (be && r.e !== be && !(n.includes(en) || n.includes(enT))) return false;
      if (q && !(n.includes(q) || norm(TT(r.e)).includes(q) || norm(r.e).includes(q))) return false;
      return true;
    });
    R.sort((a, b) => (b.d || '').localeCompare(a.d || '') || (b.hm || '').localeCompare(a.hm || ''));
    const total = R.length; R = R.slice(0, 60);
    if (!total) return `<p class="note">${LL('No encontré nada con eso. Prueba con otra palabra o quita un filtro.', "I didn't find anything with that. Try another word or remove a filter.", 'Não encontrei nada com isso. Tente outra palavra ou tire um filtro.')}</p>`;
    return `<p class="note" aria-live="polite">${total === 1 ? LL('1 resultado', '1 result', '1 resultado') : LL(`${total} resultados`, `${total} results`, `${total} resultados`)}${total > 60 ? LL(' (se muestran los 60 más recientes)', ' (showing the 60 most recent)', ' (mostrando os 60 mais recentes)') : ''}</p>
      <ul class="hist bqres">${R.map(r => `<li><i style="background:${r.e ? ecol(r.e) : 'var(--line)'}"></i><div><small>${esc(r.tit)}${r.d ? ' · ' + esc(dL(pd(r.d), { day: 'numeric', month: 'short', year: 'numeric' })) : ''}${r.e ? ` · <b style="color:${evar(r.e)}">${esc(TT(r.e))}</b>` : ''}</small>${r.q ? `<small class="bqq">${esc(r.q)}</small>` : ''}<p data-user>${r.x ? snippet(r.x, q, esc) : ''}</p><a href="#${esc(r.href)}">${LL('Abrir', 'Open', 'Abrir')} ›</a></div></li>`).join('')}</ul>`;
  }
  XV.buscar = () => {
    const st = S(), esc = st.esc;
    const SRC = [['', LL('Todo', 'Everything', 'Tudo')], ['hoy', LL('Sentir hoy', 'Feel today', 'Sentir hoje')], ['claridad', LL('Claridad', 'Clarity', 'Clareza')], ['act', LL('Ejercicios', 'Exercises', 'Exercícios')]];
    return st.head(LL('Tu bitácora', 'Your journal', 'Sua bitácora'), LL('Buscar en lo escrito', 'Search what I wrote', 'Buscar no que escrevi'), `<span class="chip">${LL('Solo en tu teléfono', 'Only on your phone', 'Só no seu telefone')}</span>`, 'var(--d1)', '#93a3ff', 71) +
      `<div class="body" style="--col:var(--c1)"><div class="card">
      <label class="q" for="bqx">${LL('¿Qué quieres encontrar?', 'What do you want to find?', 'O que você quer encontrar?')}</label>
      <input type="text" id="bqx" role="searchbox" enterkeyhint="search" autocomplete="off" placeholder="${esc(LL('Una palabra, un nombre, un lugar…', 'A word, a name, a place…', 'Uma palavra, um nome, um lugar…'))}" value="${esc(bq)}">
      <p class="ql">${LL('Por emoción', 'By emotion', 'Por emoção')}</p>
      <div class="chips clsm" id="bqe">${st.EMO.map((e, i) => `<label style="--col:var(--e${i})"><input type="checkbox" name="bqe" value="${esc(e[0])}" ${be === e[0] ? 'checked' : ''}><i style="background:${e[1]}"></i>${esc(TT(e[0]))}</label>`).join('')}</div>
      <p class="ql">${LL('Dónde', 'Where', 'Onde')}</p>
      <div class="chips clsm" role="radiogroup">${SRC.map(([k, l]) => `<label><input type="radio" name="bqs" value="${k}" ${bs === k ? 'checked' : ''}>${l}</label>`).join('')}</div>
      </div><div class="card" id="bqres">${results()}</div></div>`;
  };
  const onB = () => location.hash === '#buscar';
  const redraw = () => { const r = document.getElementById('bqres'); if (r) r.innerHTML = results() };
  let tm;
  document.addEventListener('input', e => { if (onB() && e.target.id === 'bqx') { bq = e.target.value; clearTimeout(tm); tm = setTimeout(redraw, 160) } });
  document.addEventListener('change', e => {
    if (!onB()) return; const t = e.target;
    if (t.name === 'bqe') { document.querySelectorAll('input[name=bqe]').forEach(i => { if (i !== t) i.checked = false }); be = t.checked ? t.value : ''; redraw() }
    if (t.name === 'bqs') { bs = t.value; redraw() }
  });
  document.addEventListener('keydown', e => { if (onB() && e.target.id === 'bqx' && e.key === 'Enter') { e.preventDefault(); e.target.blur() } });
  document.addEventListener('st:view', e => {
    if (e.detail === 'buscar') { const x = document.getElementById('bqx'); if (x && !bq && !matchMedia('(max-width:899px)').matches) x.focus() }
    // accesos a la búsqueda desde Sentir hoy y Claridad, junto a la lista de lo escrito
    if (e.detail === 'hoy' || e.detail === 'claridad') {
      const m = document.getElementById('main'); if (!m || m.querySelector('.bqlink')) return;
      const h = [...m.querySelectorAll('h3')].pop(); if (!h || !S().checks().length && e.detail === 'hoy') return;
      if (e.detail === 'claridad' && !(((S().D.claridad || {}).list) || []).length) return;
      const a = document.createElement('a'); a.className = 'bqlink'; a.href = '#buscar'; a.textContent = LL('Buscar', 'Search', 'Buscar');
      a.setAttribute('aria-label', LL('Buscar en lo escrito', 'Search what I wrote', 'Buscar no que escrevi'));
      h.appendChild(a);
    }
  });

  /* Estilos propios de esta parte */
  const css = document.createElement('style');
  css.textContent = `.ptper{margin-top:14px}
.ptnav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 0}
.ptnav b{font:600 17px/1.3 Gelasio,Georgia,serif;text-align:center}
.ptnav .btn{min-width:48px;font-size:22px;padding:0 12px}
.ptnav .btn[disabled]{opacity:.35}
.ptlead{font:600 21px/1.3 Gelasio,Georgia,serif;margin:0 0 4px}
.ptcal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;text-align:center}
.ptcal b{font-size:11px;color:var(--soft);font-weight:700}
.ptcal span{position:relative;display:block;aspect-ratio:1;border-radius:50%;font-size:13px;line-height:1;color:var(--soft)}
.ptcal span em{font-style:normal;position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.ptcal span.on{background:var(--pc);color:#fff;font-weight:700}
.ptcal span.on em{text-shadow:0 0 3px rgba(0,0,0,.45)}
.ptcal small{position:absolute;right:-2px;top:-3px;min-width:15px;height:15px;border-radius:8px;background:var(--card);color:var(--ink);font-size:10px;line-height:15px;box-shadow:0 0 0 1px var(--line)}
.ptwk{list-style:none;padding:0;margin:4px 0 0}
.ptwk li{display:block;padding:7px 0;border-top:1px solid var(--line);font-size:15px}
.ptwk li:first-child{border-top:0}
.ptwk span{display:inline-block;min-width:6.6em;color:var(--soft)}
.ptwk i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:0}
.ptwk small{color:var(--soft);margin-left:6px}
.pthelp{list-style:none;padding:0;margin:6px 0 0}
.pthelp li{display:block;padding:10px 0;border-top:1px solid var(--line)}
.pthelp li:first-child{border-top:0}
.pthelp p{margin:4px 0 0;font-style:italic}
.bqres li>div>small{display:block}
.bqres .bqq{margin-top:2px;font-style:italic}
.bqres p{margin:4px 0 2px;overflow-wrap:anywhere}
.bqres a{font-weight:700;color:var(--ink);display:inline-block;min-height:32px;line-height:32px}
.bqres mark{background:color-mix(in srgb,#f0c24a 55%,transparent);color:inherit;border-radius:3px;padding:0 1px}
#bqx{width:100%;margin-top:6px}
.bqlink{float:right;font:700 14px/1 'Nunito Sans',system-ui,sans-serif;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:16px;padding:8px 12px;margin-top:-4px}
body.paged .ptcal{break-inside:avoid}`;
  document.head.appendChild(css);

  // en Más herramientas: patrones primero, búsqueda después
  const XH = window.XHOME, i = XH.findIndex(x => x[0] === 'semana');
  if (i >= 0) XH.splice(i, 1);
  XH.unshift(['semana', LL('Tus patrones', 'Your patterns', 'Seus padrões'), 'var(--c1)'], ['buscar', LL('Buscar en lo escrito', 'Search what I wrote', 'Buscar no que escrevi'), 'var(--c1)']);
})();
