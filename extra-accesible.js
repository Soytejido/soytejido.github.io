/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · accesibilidad y «Cuéntanos».
   1) Lector de pantalla (VoiceOver / TalkBack) y teclado: al cambiar de pantalla el foco va al título y se anuncia;
      al volver a dibujar la pantalla (por ejemplo, al tocar una emoción) el foco vuelve al mismo botón;
      la pestaña activa se anuncia como actual; Ajustes atrapa el foco mientras está abierto y lo devuelve al cerrar.
   2) #cuentanos: opiniones sin rastrear a nadie. Un toque (Me ayuda / Más o menos / Todavía no) suma un contador
      anónimo (GoatCounter, el mismo de las visitas: sin cookies, sin nombre, sin lo escrito) y enlaces al formulario y al correo.
   Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const $ = id => document.getElementById(id);

  /* ---------- Configuración de «Cuéntanos» (el autor la completa) ---------- */
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScOh1o8t1a9izjulHpQS4xen5UFfTLTg3MHUKYKN4qHbbDo3g/viewform';  // enlace para compartir del formulario de Google (forms.gle/… o docs.google.com/forms/…)
  const MAIL = 'adriancamiloh@gmail.com';  // correo para mensajes libres (opcional)

  /* ---------- 1. Accesibilidad ---------- */
  let byHash = false, lastSel = null;
  addEventListener('hashchange', () => { byHash = true });

  // recordar qué control se tocó para devolverle el foco si la pantalla se vuelve a dibujar
  const selOf = el => {
    if (!el || el === document.body || !el.closest) return null;
    if (el.id) return '#' + CSS.escape(el.id);
    for (const a of el.attributes || []) if (a.name.startsWith('data-') && a.name !== 'data-user') return `[${a.name}="${CSS.escape(a.value)}"]`;
    return null;
  };
  const remember = e => { const t = e.target && e.target.closest && e.target.closest('button,a,input,select,textarea,[role=button],summary'); const s = selOf(t); if (s) lastSel = s };
  document.addEventListener('pointerdown', remember, true);
  document.addEventListener('keydown', remember, true);
  document.addEventListener('focusin', remember, true);

  function tidy(view) {
    const m = $('main'); if (!m) return;
    // pestaña actual
    document.querySelectorAll('#tabs a').forEach(t => { if (t.classList.contains('on')) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current') });
    // títulos de tarjeta: nivel 3 bajo el título de la pantalla (h2), sin cambiar cómo se ven
    m.querySelectorAll('h4').forEach(h => { if (!h.closest('button')) h.setAttribute('aria-level', '3') });
    // rueda de emociones: los nombres pintados no se leen dos veces
    m.querySelectorAll('svg.wheel').forEach(s => { s.setAttribute('role', 'group'); s.setAttribute('aria-label', LL('Rueda de emociones', 'Emotion wheel', 'Roda de emoções')); s.querySelectorAll('text').forEach(t => t.setAttribute('aria-hidden', 'true')) });
    // los días de la tira de dos semanas: el lector dice las emociones del día
    m.querySelectorAll('.strip>div').forEach(d => { const es = [...d.querySelectorAll('i[title]')].map(i => i.title); d.setAttribute('role', 'img'); d.setAttribute('aria-label', (d.querySelector('span') || {}).textContent + ': ' + (es.length ? es.join(', ') : LL('sin registro', 'no entry', 'sem registro'))) });
    // título de la pestaña del navegador = pantalla actual (lo anuncian los lectores al cambiar)
    const h = view === 'inicio' ? null : m.querySelector('h2');
    document.title = (h ? h.textContent.trim() + ' · ' : '') + 'Soy Tejido';

    const ae = document.activeElement;
    if (byHash) {
      byHash = false;
      const t = view === 'inicio' ? document.querySelector('#hero h2') : m.querySelector('h2');
      if (t && !(ae && ae.closest && ae.closest('#sheet,.lock,.onb'))) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }) } catch (e) {} }
    } else if ((!ae || ae === document.body) && lastSel) {
      const el = document.querySelector(lastSel); if (el && el.offsetParent !== null) try { el.focus({ preventScroll: true }) } catch (e) {}
    }
  }
  document.addEventListener('st:view', e => tidy(e.detail));

  // Ajustes: mientras está abierto, lo de atrás queda inactivo; al cerrar, el foco vuelve al botón que lo abrió
  function sheetWatch() {
    const sh = $('sheet'); if (!sh) return;
    let opener = null, outside = null;
    const mark = e => { const t = e.target; if (t && t.closest && !t.closest('#sheet') && t !== document.body) outside = t.closest('button,a,summary,[tabindex]') || outside };
    document.addEventListener('focusin', mark, true); document.addEventListener('pointerdown', mark, true);
    const back = () => [...document.body.children].filter(n => n !== sh && !n.classList.contains('toast2') && n.tagName !== 'SCRIPT');
    new MutationObserver(() => {
      if (!sh.hidden) { opener = outside && outside.isConnected ? outside : $('appBtn'); back().forEach(n => n.inert = true) }
      else { back().forEach(n => n.inert = false); if (opener && opener.isConnected) try { opener.focus({ preventScroll: true }) } catch (e) {} opener = null }
    }).observe(sh, { attributes: true, attributeFilter: ['hidden'] });
  }

  function fixStatic() {
    // logo de arriba: el nombre visible forma parte de lo que se lee
    const home = document.querySelector('.top .home');
    if (home) { home.removeAttribute('aria-label'); if (!home.querySelector('.sr')) home.insertAdjacentHTML('beforeend', `<span class="sr">, ${LL('ir al inicio', 'go to the start', 'ir ao início')}</span>`) }
    const pg = $('pager'); if (pg) pg.setAttribute('aria-label', LL('Actividad anterior y siguiente', 'Previous and next activity', 'Atividade anterior e seguinte'));
    sheetWatch();
  }
  document.addEventListener('st:ready', fixStatic);

  /* ---------- 2. Cuéntanos ---------- */
  const VOTES = [
    ['si', LL('Me está ayudando', 'It is helping me', 'Está me ajudando'), 'var(--e1)'],
    ['masomenos', LL('Más o menos', 'Sort of', 'Mais ou menos'), 'var(--e0)'],
    ['no', LL('Todavía no', 'Not yet', 'Ainda não'), 'var(--e2)']
  ];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  const voted = () => { try { const v = JSON.parse(localStorage.getItem('soytejido-opinion') || 'null'); return v && v.d === today() ? v.v : null } catch (e) { return null } };

  XV.cuentanos = () => {
    const st = S(), esc = st.esc, v = voted();
    const btns = VOTES.map(([k, l, c]) => `<button type="button" class="btn${v === k ? ' fill' : ''}" style="--col:${c}" data-vote="${k}" aria-pressed="${v === k}">${l}</button>`).join('');
    return st.head(LL('Tu opinión también teje', 'Your opinion weaves too', 'Sua opinião também tece'), LL('Cuéntanos', 'Tell us', 'Conte para nós'),
      `<span class="chip">${LL('Sin tu nombre y sin lo que escribes', 'Without your name or what you write', 'Sem seu nome e sem o que você escreve')}</span>`, 'var(--d1)', '#93a3ff', 83) +
      `<div class="body" style="--col:var(--c1)">
      <div class="card"><h4>${LL('¿Cómo te está sirviendo Soy Tejido?', 'How is Soy Tejido working for you?', 'Como o Soy Tejido está te servindo?')}</h4>
        <div class="row" role="group" aria-label="${esc(LL('Tu respuesta', 'Your answer', 'Sua resposta'))}">${btns}</div>
        <p class="note" id="votemsg" aria-live="polite">${v ? LL('Gracias. Ya nos lo contaste hoy; puedes cambiar tu respuesta.', 'Thank you. You already told us today; you can change your answer.', 'Obrigado. Você já nos contou hoje; pode mudar sua resposta.') : LL('Solo se suma un toque a un contador. No se envía tu nombre, ni lo que escribes en la app, ni nada que te identifique.', 'Only one tap is added to a counter. Your name, what you write in the app and anything that identifies you are never sent.', 'Só um toque é somado a um contador. Não se envia seu nome, nem o que você escreve no app, nem nada que identifique você.')}</p></div>
      ${FORM ? `<div class="card"><h4>${LL('¿Quieres contarnos más?', 'Want to tell us more?', 'Quer nos contar mais?')}</h4>
        <p class="note">${LL('Son unas preguntas cortas, unos 5 minutos. Es anónimo, a menos que quieras dejar tu nombre al final.', 'A few short questions, about 5 minutes. It is anonymous unless you choose to leave your name at the end.', 'São perguntas curtas, uns 5 minutos. É anônimo, a menos que você queira deixar seu nome no final.')}</p>
        <div class="row"><a class="btn fill" href="${esc(FORM)}" target="_blank" rel="noopener">${LL('Responder las preguntas', 'Answer the questions', 'Responder às perguntas')}<span class="sr"> ${LL('(se abre fuera de la app)', '(opens outside the app)', '(abre fora do app)')}</span></a></div></div>` : ''}
      ${MAIL ? `<div class="card"><h4>${LL('Escríbenos con tus palabras', 'Write to us in your own words', 'Escreva com suas palavras')}</h4>
        <p class="note">${LL('Una idea, algo que no funcionó o algo que te gustó. Se abre tu correo; tú decides qué enviar.', 'An idea, something that did not work or something you liked. Your email app opens; you decide what to send.', 'Uma ideia, algo que não funcionou ou algo de que gostou. Seu e-mail se abre; você decide o que enviar.')}</p>
        <div class="row"><a class="btn" href="mailto:${esc(MAIL)}?subject=${encodeURIComponent('Soy Tejido · ' + LL('opinión', 'feedback', 'opinião'))}">${LL('Escribir un correo', 'Write an email', 'Escrever um e-mail')}</a></div></div>` : ''}
      <div class="help">${LL('Si estás pasando por un momento difícil, este no es el camino más rápido para recibir apoyo.', 'If you are going through a hard moment, this is not the fastest way to get support.', 'Se você está passando por um momento difícil, este não é o caminho mais rápido para receber apoio.')} <a href="#ayuda">${LL('Ver líneas de ayuda', 'See helplines', 'Ver linhas de ajuda')}</a></div>
      </div>`;
  };

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-vote]'); if (!b || location.hash.slice(1) !== 'cuentanos') return;
    const k = b.dataset.vote, prev = voted();
    try { localStorage.setItem('soytejido-opinion', JSON.stringify({ d: today(), v: k })) } catch (er) {}
    // contador anónimo: solo el nombre del botón, como las visitas
    if (prev !== k) try { window.goatcounter && goatcounter.count && goatcounter.count({ path: 'opinion-' + k, title: 'Opinión: ' + k, event: true }) } catch (er) {}
    document.querySelectorAll('[data-vote]').forEach(x => { const on = x === b; x.classList.toggle('fill', on); x.setAttribute('aria-pressed', on) });
    const msg = $('votemsg'); if (msg) msg.textContent = LL('Gracias por contárnoslo. Con esto seguimos tejiendo la app.', 'Thank you for telling us. This helps us keep weaving the app.', 'Obrigado por nos contar. Com isso seguimos tecendo o app.');
    S().buzz && S().buzz(12);
  });

  window.XHOME.push(['cuentanos', LL('Cuéntanos', 'Tell us', 'Conte para nós'), 'var(--c1)']);

  // también desde Ajustes
  document.addEventListener('st:ready', () => {
    const slot = $('slotMore'); if (!slot || $('setTell')) return;
    const d = document.createElement('div');
    d.innerHTML = `<h4>${LL('Tu opinión', 'Your feedback', 'Sua opinião')}</h4><div class="xrow" style="margin-top:4px"><a class="xb" id="setTell" href="#cuentanos">${LL('Cuéntanos cómo te va', 'Tell us how it is going', 'Conte como está indo')}</a></div>`;
    slot.appendChild(d);
    $('setTell').addEventListener('click', () => { const sh = $('sheet'); if (sh) sh.hidden = true });
  });
})();
