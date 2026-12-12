/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · Momentos de claridad (#claridad, cuarta pestaña de la barra de abajo).
   La persona anota el instante en que se dio cuenta de algo: qué, cuándo y, si quiere, qué sintió.
   Datos en D.claridad = {list:[{d:'AAAA-MM-DD', t:'AAAA-MM-DD HH:MM', x:'texto', e:'Emoción'|''}]}, guardados como 'soytejido:claridad'
   (entran solos en las copias, en el PDF y en lo que se comparte con el terapeuta). Se carga antes del guion principal. */
window.XV = window.XV || {};
(function () {
  const S = () => window.ST;
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const TT = s => (window.T && window.T(s)) || s; // nombre de la emoción en el idioma elegido
  const list = () => { const D = S().D; D.claridad = D.claridad || {}; D.claridad.list = D.claridad.list || []; return D.claridad.list };
  // lo que la persona va escribiendo se conserva si cambia de pestaña antes de guardar
  let draft = { x: '', w: 'hoy', d: '', e: '' };
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d) };

  XV.claridad = () => {
    const st = S(), esc = st.esc, L = list(), n = L.length;
    const when = [['hoy', LL('Hoy', 'Today', 'Hoje')], ['ayer', LL('Ayer', 'Yesterday', 'Ontem')], ['otro', LL('Otro día', 'Another day', 'Outro dia')]];
    const items = L.map((m, j) => {
      const c = m.e ? st.ECOL[m.e] : '#c6a2f2';
      return `<li><i style="background:${c}"></i><div class="clx"><small>${esc(st.fmt(m.d))}${m.e ? ' · <b>' + esc(TT(m.e)) + '</b>' : ''}</small><p data-user>${S().esc(m.x)}</p></div><button class="del" type="button" data-cldel="${j}">${LL('Borrar', 'Delete', 'Apagar')}</button></li>`;
    }).join('');
    return st.head(LL('Lo que voy descubriendo', 'What I keep discovering', 'O que vou descobrindo'), LL('Momentos de claridad', 'Moments of clarity', 'Momentos de clareza'),
      `<span class="chip">${n === 1 ? LL('1 momento', '1 moment', '1 momento') : LL(n + ' momentos', n + ' moments', n + ' momentos')}</span>`, 'var(--d0)', '#c6a2f2', 63) +
      `<div class="body" style="--col:var(--c0)">
      <div class="card clform"><label class="q" for="clx">${LL('¿De qué te diste cuenta?', 'What did you realize?', 'Do que você se deu conta?')}</label>
        <p class="note">${LL('Ese instante en que algo se acomoda por dentro y lo ves distinto. Escríbelo antes de que se vaya.', 'That instant when something settles inside and you see it differently. Write it down before it fades.', 'Aquele instante em que algo se acomoda por dentro e você vê de outro jeito. Escreva antes que vá embora.')}</p>
        <textarea id="clx" data-user placeholder="${esc(LL('Me di cuenta de que…', 'I realized that…', 'Percebi que…'))}">${esc(draft.x)}</textarea>
        <p class="ql">${LL('¿Cuándo pasó?', 'When did it happen?', 'Quando aconteceu?')}</p>
        <div class="chips clsm" role="radiogroup">${when.map(([k, l]) => `<label><input type="radio" name="clw" value="${k}" ${draft.w === k ? 'checked' : ''}>${l}</label>`).join('')}</div>
        <div id="cldBox" ${draft.w === 'otro' ? '' : 'hidden'} style="margin-top:8px"><input type="date" id="cld" aria-label="${esc(LL('Fecha', 'Date', 'Data'))}" max="${st.today()}" value="${esc(draft.d || st.today())}"></div>
        <details class="clemo" ${draft.e ? 'open' : ''}><summary>${LL('¿Qué sentiste?', 'What did you feel?', 'O que você sentiu?')} <small class="opt">${LL('(opcional)', '(optional)', '(opcional)')}</small></summary>
        <div class="chips clsm">${st.EMO.map((e, i) => `<label style="--col:var(--e${i})"><input type="checkbox" name="cle" value="${esc(e[0])}" ${draft.e === e[0] ? 'checked' : ''}><i style="background:${e[1]}"></i>${esc(TT(e[0]))}</label>`).join('')}</div></details>
        <div class="row"><button class="btn fill" type="button" id="clsave">${LL('Guardar mi claridad', 'Save my clarity', 'Guardar minha clareza')}</button></div></div>
      <h3>${LL('Tus momentos de claridad', 'Your moments of clarity', 'Seus momentos de clareza')}</h3>
      ${n ? `<div class="card"><ul class="hist cll">${items}</ul></div>` : `<div class="card"><p class="note" style="margin:0">${LL('Aquí irán quedando, del más reciente al más antiguo. Con el tiempo verás cuánto has ido comprendiendo de ti.', 'They will gather here, from newest to oldest. Over time you will see how much you have come to understand about yourself.', 'Eles vão ficando aqui, do mais recente ao mais antigo. Com o tempo você verá o quanto foi compreendendo de si.')}</p></div>`}
      </div>`;
  };

  const here = () => location.hash.slice(1) === 'claridad';
  document.addEventListener('input', e => { if (e.target.id === 'clx') draft.x = e.target.value; if (e.target.id === 'cld') draft.d = e.target.value });
  document.addEventListener('change', e => {
    const t = e.target; if (!here()) return;
    if (t.name === 'clw') { draft.w = t.value; const b = document.getElementById('cldBox'); if (b) b.hidden = t.value !== 'otro' }
    if (t.id === 'cld') draft.d = t.value;
    // una sola emoción, pero se puede quitar tocándola otra vez
    if (t.name === 'cle') { document.querySelectorAll('input[name=cle]').forEach(i => { if (i !== t) i.checked = false }); draft.e = t.checked ? t.value : '' }
  });
  document.addEventListener('click', e => {
    if (!here()) return;
    if (e.target.id === 'clsave') {
      const st = S(), x = (document.getElementById('clx').value || '').trim();
      if (!x) { st.toast(LL('Escribe primero de qué te diste cuenta', 'First write what you realized', 'Escreva primeiro do que você se deu conta'), '#f2a0b6'); document.getElementById('clx').focus(); return }
      const now = new Date(), hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      let d = draft.w === 'ayer' ? ayer() : draft.w === 'otro' ? (document.getElementById('cld').value || st.today()) : st.today();
      if (d > st.today()) d = st.today();
      const L = list(); L.unshift({ d, t: st.today() + ' ' + hm, x, e: draft.e || '' });
      L.sort((a, b) => b.d.localeCompare(a.d)); // del más reciente al más antiguo (el orden estable deja primero el último anotado del día)
      st.persist('claridad'); st.buzz(15);
      draft = { x: '', w: 'hoy', d: '', e: '' };
      st.toast(LL('Guardado. Un momento de claridad más.', 'Saved. One more moment of clarity.', 'Guardado. Mais um momento de clareza.'), '#c6a2f2');
      window.XT && XT.gc('claridad', 'Guardó un momento de claridad');
      st.show(); return;
    }
    const b = e.target.closest('[data-cldel]');
    if (b) { if (b.dataset.sure) { list().splice(+b.dataset.cldel, 1); S().persist('claridad'); S().show() } else { b.dataset.sure = 1; b.textContent = LL('¿Seguro?', 'Sure?', 'Certeza?') } }
  });

  // para el PDF y para compartir con el terapeuta (extra2.js / extra4.js)
  window.XCLAR = {
    html: (DD, esc, fmt) => { const L = ((DD || {}).claridad || {}).list || []; return L.length ? `<section><h2>${LL('Momentos de claridad', 'Moments of clarity', 'Momentos de clareza')}</h2>${L.map(m => `<div class="pe"><p class="pd">${esc(fmt(m.d))}${m.e ? ' · <b style="color:' + (S().ECOL[m.e] || '#333') + '">' + esc(TT(m.e)) + '</b>' : ''}</p><p>${esc(m.x).replace(/\n/g, '<br>')}</p></div>`).join('')}</section>` : '' }
  };
})();
