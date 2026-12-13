/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · Recordatorio diario (#recordatorios) y Primeros 3 días guiados (tarjeta en el inicio).
   Recordatorio: en la app de Android (APK) el aviso lo programa el propio teléfono (soytejido://recordar, ver android/.../RecordatorioActivity.java);
   en iPhone y en el navegador se usa el calendario (.ics, el manejador [data-ics] está en extra4.js), porque sin servidor una app web no puede avisar con la app cerrada.
   Preferencia en localStorage 'soytejido-recordar' = {on, h:'HH:MM', via:'app'|'cal'}; 'soytejido-twa'='1' si se abrió desde el APK.
   Primeros días en 'soytejido-primeros' = {cur, at:{1:'AAAA-MM-DD'}, ok:{1:[...]}, fin, hide, base} (fuera de las copias: es solo una guía).
   Se carga antes del guion principal. */
window.XV = window.XV || {};
(function () {
  const S = () => window.ST;
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const $ = id => document.getElementById(id);
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => ymd(new Date());
  const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d } catch (e) { return d } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };

  /* ---------- Dónde corre la app ---------- */
  try { if (/^android-app:\/\/io\.github\.soytejido\.twa/.test(document.referrer)) localStorage.setItem('soytejido-twa', '1') } catch (e) {}
  const isApp = () => { try { return localStorage.getItem('soytejido-twa') === '1' } catch (e) { return false } };
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- 1. Recordatorio diario ---------- */
  const RK = 'soytejido-recordar';
  const rget = () => jget(RK, {});
  const rset = o => jset(RK, Object.assign(rget(), o));
  const hora = () => (/^\d\d:\d\d$/.test(rget().h || '') ? rget().h : '21:00');

  XV.recordatorios = () => {
    const st = S(), esc = st.esc, r = rget(), h = hora(), app = isApp();
    const chip = r.on ? LL('Activo · ' + h, 'On · ' + h, 'Ativo · ' + h) : LL('Sin activar', 'Not set', 'Não ativado');
    const tTit = LL('Registro del día', 'Daily check-in', 'Registro do dia'), tTx = LL('¿Cómo te sientes hoy? Nombra tu emoción en Soy Tejido.', 'How do you feel today? Name your emotion in Soy Tejido.', 'Como você se sente hoje? Nomeie sua emoção no Soy Tejido.');
    const nTit = LL('Examen nocturno', 'Nightly examination', 'Exame noturno'), nTx = LL('Es hora de tu examen de conciencia en Soy Tejido.', 'Time for your examination of conscience in Soy Tejido.', 'Hora do seu exame de consciência no Soy Tejido.');
    const how = app
      ? `<div class="row"><button class="btn fill" type="button" data-rn="on">${r.on && r.via === 'app' ? LL('Cambiar la hora', 'Change the time', 'Mudar o horário') : LL('Activar mi recordatorio', 'Turn on my reminder', 'Ativar meu lembrete')}</button>${r.on && r.via === 'app' ? `<button class="btn" type="button" data-rn="off">${LL('Quitar el aviso', 'Remove the alert', 'Remover o aviso')}</button>` : ''}</div>
        <p class="note">${LL('Soy Tejido te avisará cada día a esa hora, aunque la app esté cerrada y sin internet. La primera vez, Android te pedirá permiso para mostrar avisos: toca <b>Permitir</b>.', 'Soy Tejido will remind you every day at that time, even when the app is closed and offline. The first time, Android will ask permission to show notifications: tap <b>Allow</b>.', 'O Soy Tejido vai te lembrar todo dia nesse horário, mesmo com o app fechado e sem internet. Na primeira vez, o Android vai pedir permissão para mostrar avisos: toque em <b>Permitir</b>.')}
        ${LL('Si no aparece el mensaje «Recordatorio activado», descarga la versión más nueva de la app.', 'If the message “Reminder on” does not appear, download the newest version of the app.', 'Se a mensagem «Lembrete ativado» não aparecer, baixe a versão mais nova do app.')}</p>`
      : `<div class="row"><button class="btn fill" type="button" data-ics="dia" data-t="${esc(tTit)}" data-d="${esc(tTx)}" data-h="hoy">${LL('Añadir a mi calendario', 'Add to my calendar', 'Adicionar ao meu calendário')}</button></div>
        <p class="note">${LL('Tu teléfono te avisará cada día a esa hora, aunque Soy Tejido esté cerrada y sin internet.', 'Your phone will remind you every day at that time, even when Soy Tejido is closed and offline.', 'Seu celular vai te lembrar todo dia nesse horário, mesmo com o Soy Tejido fechado e sem internet.')}
        ${isIOS() ? LL('Se abre una ventana con el evento: toca <b>Añadir todo</b>.', 'A window opens with the event: tap <b>Add All</b>.', 'Abre uma janela com o evento: toque em <b>Adicionar tudo</b>.') : LL('Si pregunta con qué abrirlo, elige tu calendario y toca <b>Guardar</b>.', 'If asked what to open it with, choose your calendar and tap <b>Save</b>.', 'Se perguntar com o que abrir, escolha seu calendário e toque em <b>Salvar</b>.')}
        ${LL('Para cambiar la hora, borra el aviso anterior en el calendario.', 'To change the time, delete the previous alert in the calendar.', 'Para mudar o horário, apague o aviso anterior no calendário.')}</p>`;
    const why = isIOS()
      ? LL('En iPhone, una app instalada desde Safari solo puede mostrar avisos que le envíe un servidor por internet. Soy Tejido no tiene servidor y nada de lo tuyo sale de tu teléfono, por eso usa el calendario: avisa siempre, aunque no tengas señal.', 'On iPhone, an app installed from Safari can only show alerts sent to it by a server over the internet. Soy Tejido has no server and nothing of yours leaves your phone, so it uses the calendar: it always reminds you, even without signal.', 'No iPhone, um app instalado pelo Safari só pode mostrar avisos enviados por um servidor pela internet. O Soy Tejido não tem servidor e nada seu sai do seu celular, por isso usa o calendário: ele sempre avisa, mesmo sem sinal.')
      : app ? LL('La app de Android puede programar el aviso por sí misma, sin servidor y sin internet. Nada de lo que escribes sale de tu teléfono.', 'The Android app can schedule the alert by itself, with no server and no internet. Nothing you write leaves your phone.', 'O app de Android pode programar o aviso sozinho, sem servidor e sem internet. Nada do que você escreve sai do seu celular.')
        : LL('Desde el navegador, una página no puede avisarte con la app cerrada sin un servidor. Soy Tejido no tiene servidor, por eso usa el calendario. Si usas Android, la app que se descarga como APK sí puede avisarte por sí misma.', 'From the browser, a page cannot alert you while closed without a server. Soy Tejido has no server, so it uses the calendar. On Android, the app downloaded as an APK can alert you by itself.', 'Pelo navegador, uma página não consegue avisar com o app fechado sem um servidor. O Soy Tejido não tem servidor, por isso usa o calendário. No Android, o app baixado como APK consegue avisar sozinho.');
    return st.head(LL('Para crear el hábito', 'To build the habit', 'Para criar o hábito'), LL('Tu recordatorio diario', 'Your daily reminder', 'Seu lembrete diário'), `<span class="chip">${chip}</span>`, 'var(--d0)', '#c6a2f2', 33) +
      `<div class="body" style="--col:var(--c0)">
      <div class="card"><label class="q" for="rt-dia">${LL('¿A qué hora quieres que te recuerde?', 'What time should I remind you?', 'A que horas você quer que eu te lembre?')}</label>
        <p class="note">${LL('Un minuto al día basta para crear el hábito. Elige un momento tranquilo.', 'One minute a day is enough to build the habit. Pick a calm moment.', 'Um minuto por dia basta para criar o hábito. Escolha um momento tranquilo.')}</p>
        <input type="time" id="rt-dia" class="rtime" value="${h}"><div class="rhow">${how}</div></div>
      <details class="card rdet"><summary>${LL('También un aviso para el examen nocturno', 'Also an alert for the nightly examination', 'Também um aviso para o exame noturno')}</summary>
        <label class="q" for="rt-noche">${LL('Hora', 'Time', 'Horário')}</label><input type="time" id="rt-noche" class="rtime" value="21:30">
        <div class="row"><button class="btn" type="button" data-ics="noche" data-t="${esc(nTit)}" data-d="${esc(nTx)}" data-h="noche">${LL('Añadir a mi calendario', 'Add to my calendar', 'Adicionar ao meu calendário')}</button></div></details>
      <details class="card rdet"><summary>${LL('¿Por qué funciona así?', 'Why does it work this way?', 'Por que funciona assim?')}</summary><p class="note">${why}</p></details>
      </div>`;
  };

  document.addEventListener('click', e => {
    const c = e.target.closest('[data-ics="dia"]');
    if (c && $('rt-dia')) { rset({ on: true, h: $('rt-dia').value || '21:00', via: 'cal' }); setTimeout(() => { if (location.hash === '#recordatorios') S().show() }, 1500); return }
    const b = e.target.closest('[data-rn]'); if (!b) return;
    const enc = encodeURIComponent, pkg = '#Intent;scheme=soytejido;package=io.github.soytejido.twa;end';
    if (b.dataset.rn === 'off') {
      rset({ on: false });
      location.href = 'intent://quitar?ok=' + enc(LL('Aviso quitado', 'Alert removed', 'Aviso removido')) + pkg;
    } else {
      const h = ($('rt-dia') && $('rt-dia').value) || hora(), [hh, mm] = h.split(':');
      rset({ on: true, h, via: 'app' });
      location.href = 'intent://recordar?h=' + (+hh) + '&m=' + (+mm) +
        '&t=' + enc(LL('¿Cómo te sientes hoy?', 'How do you feel today?', 'Como você se sente hoje?')) +
        '&b=' + enc(LL('Tómate un minuto para nombrar tu emoción.', 'Take a minute to name your emotion.', 'Tire um minuto para nomear sua emoção.')) +
        '&c=' + enc(LL('Recordatorio diario', 'Daily reminder', 'Lembrete diário')) +
        '&ok=' + enc(LL('Recordatorio activado a las ', 'Reminder on at ', 'Lembrete ativado às ') + h) +
        '&no=' + enc(LL('Sin permiso para avisos. Puedes darlo en los ajustes del teléfono.', 'No permission for alerts. You can grant it in your phone settings.', 'Sem permissão para avisos. Você pode concedê-la nos ajustes do celular.')) + pkg;
    }
    try { window.XT.gc('recordatorio-app-' + b.dataset.rn, 'Recordatorio en la app') } catch (err) {}
    setTimeout(() => { if (location.hash === '#recordatorios') S().show() }, 1200);
  });

  /* ---------- 2. Primeros 3 días guiados ---------- */
  const PK = 'soytejido-primeros';
  const pget = () => jget(PK, null), pset = v => jset(PK, v);
  const T = {
    hoy: [LL('Registra cómo te sientes', 'Record how you feel', 'Registre como você se sente'), '#hoy', LL('nombraste tu emoción', 'you named your emotion', 'você nomeou sua emoção')],
    resp: [LL('Respira un minuto', 'Breathe for a minute', 'Respire um minuto'), '#respirar', LL('respiraste con calma', 'you breathed calmly', 'você respirou com calma')],
    rec: [LL('Elige tu recordatorio diario', 'Choose your daily reminder', 'Escolha seu lembrete diário'), '#recordatorios', LL('elegiste tu recordatorio', 'you chose your reminder', 'você escolheu seu lembrete')],
    clar: [LL('Anota un momento de claridad', 'Write down a moment of clarity', 'Anote um momento de clareza'), '#claridad', LL('anotaste un momento de claridad', 'you wrote down a moment of clarity', 'você anotou um momento de clareza')],
    noche: [LL('Haz el examen nocturno', 'Do the nightly examination', 'Faça o exame noturno'), '#noche', LL('hiciste tu examen nocturno', 'you did your nightly examination', 'você fez seu exame noturno')],
    ejer: [LL('Haz un ejercicio de la bitácora', 'Do an exercise from the journal', 'Faça um exercício da bitácora'), '', LL('hiciste un ejercicio', 'you did an exercise', 'você fez um exercício')],
    sem: [LL('Mira tu semana', 'Look at your week', 'Veja sua semana'), '#semana', LL('miraste tu semana', 'you looked at your week', 'você viu sua semana')]
  };
  const DAYS = [
    { k: ['hoy', 'resp', 'rec'], n: LL('Nombrar', 'Naming', 'Nomear'), d: LL('Hoy empiezas por lo más simple: ponerle nombre a lo que sientes.', 'Today you start with the simplest thing: putting a name to what you feel.', 'Hoje você começa pelo mais simples: dar nome ao que sente.') },
    { k: ['hoy', 'clar', 'noche'], n: LL('Mirar', 'Looking', 'Olhar'), d: LL('Hoy miras un poco más adentro.', 'Today you look a little further inside.', 'Hoje você olha um pouco mais para dentro.') },
    { k: ['hoy', 'ejer', 'sem'], n: LL('Tejer', 'Weaving', 'Tecer'), d: LL('Hoy das tu primer paso en la bitácora.', 'Today you take your first step in the journal.', 'Hoje você dá seu primeiro passo na bitácora.') }];
  let ev = jget('soytejido-primeros-ev', {}); // marcas de hoy que no quedan en los datos: respirar y ver la semana
  const mark = k => { ev[k] = today(); jset('soytejido-primeros-ev', ev) };
  const isDone = (k, day, p) => {
    const st = S(), D = st.D;
    if (k === 'hoy') return st.checks().some(c => (c.t || '').startsWith(day));
    if (k === 'resp' || k === 'sem') return ev[k] === day;
    if (k === 'rec') return !!rget().on;
    if (k === 'clar') return ((D.claridad || {}).list || []).some(m => (m.t || '').startsWith(day));
    if (k === 'noche') return ((D.examen || {}).noches || []).some(n => n.d === day);
    if (k === 'ejer') return st.doneN > (p.base || 0);
    return false;
  };
  let toastQ = null;
  // Avanza el día y anota los logros. Devuelve el estado o null si la guía no aplica.
  function step() {
    const st = S(); if (!st) return null;
    let p = pget(), t = today();
    if (!p) { // solo para quien empieza: con más de un día de uso ya conoce la app
      p = st.activeDays().size > 1 ? { skip: 1 } : { cur: 1, at: { 1: t }, ok: { 1: [] } };
      pset(p);
    }
    if (p.skip || p.fin) return null;
    if (p.at[p.cur] < t) { // nuevo día en el calendario
      if (!p.ok[p.cur].length) p.at[p.cur] = t; // si no hizo nada, el mismo día espera sin reproches
      else if (p.cur < 3) { p.cur++; p.at[p.cur] = t; p.ok[p.cur] = []; if (p.cur === 3) p.base = st.doneN }
      else { p.fin = 1; pset(p); return null }
    }
    const day = DAYS[p.cur - 1], got = [];
    day.k.forEach(k => { if (!p.ok[p.cur].includes(k) && isDone(k, p.at[p.cur], p)) { p.ok[p.cur].push(k); got.push(k) } });
    pset(p);
    if (got.length) {
      const all = p.ok[p.cur].length === day.k.length;
      const msg = all ? (p.cur === 3 ? LL('Tus primeros 3 días están tejidos', 'Your first 3 days are woven', 'Seus 3 primeiros dias estão tecidos') : LL('Día ' + p.cur + ' completo. Mañana sigue el día ' + (p.cur + 1), 'Day ' + p.cur + ' complete. Day ' + (p.cur + 1) + ' comes tomorrow', 'Dia ' + p.cur + ' completo. Amanhã vem o dia ' + (p.cur + 1)))
        : LL('Día ', 'Day ', 'Dia ') + p.cur + ': ' + T[got[0]][2];
      clearTimeout(toastQ); toastQ = setTimeout(() => { st.toast(msg, '#f0c24a'); st.buzz(all ? [20, 40, 20, 40, 60] : [15, 30, 15]) }, 2700); // después del «Guardado» de la app
      if (all) try { window.XT.gc('primeros-dia-' + p.cur, 'Completó el día ' + p.cur + ' de los primeros 3') } catch (e) {}
    }
    return p;
  }
  function card(p) {
    const st = S(), esc = st.esc, day = DAYS[p.cur - 1], ok = p.ok[p.cur], all = ok.length === day.k.length;
    const href = k => k === 'ejer' ? '#' + ((st.A.find(a => !st.done(a)) || st.A[0]).id) : T[k][1];
    const dots = [1, 2, 3].map(i => `<i class="${i < p.cur || (i === p.cur && all) ? 'on' : i === p.cur ? 'now' : ''}"></i>`).join('');
    const title = all ? (p.cur === 3 ? LL('Tus primeros 3 días están tejidos', 'Your first 3 days are woven', 'Seus 3 primeiros dias estão tecidos') : LL('Día ' + p.cur + ' completo', 'Day ' + p.cur + ' complete', 'Dia ' + p.cur + ' completo'))
      : LL('Día ' + p.cur + ' de 3', 'Day ' + p.cur + ' of 3', 'Dia ' + p.cur + ' de 3') + ' · ' + day.n;
    const sub = all ? (p.cur === 3 ? LL('El hábito ya empezó. Vuelve mañana a nombrar lo que sientes.', 'The habit has begun. Come back tomorrow to name what you feel.', 'O hábito já começou. Volte amanhã para nomear o que sente.') : LL('Mañana: ', 'Tomorrow: ', 'Amanhã: ') + DAYS[p.cur].n.toLowerCase() + '. ' + DAYS[p.cur].d) : day.d;
    return `<section class="p3${all ? ' all' : ''}" aria-label="${esc(LL('Tus primeros 3 días', 'Your first 3 days', 'Seus 3 primeiros dias'))}">
      <div class="p3h"><span class="p3d" aria-hidden="true">${dots}</span><b>${esc(title)}</b><button type="button" class="p3x" data-p3x aria-label="${esc(LL('Ocultar la guía de los primeros días', 'Hide the first days guide', 'Ocultar o guia dos primeiros dias'))}">×</button></div>
      <p>${esc(sub)}</p>
      <ul>${day.k.map(k => { const d = ok.includes(k); return `<li class="${d ? 'ok' : ''}"><a href="${href(k)}"><i aria-hidden="true"></i><span>${esc(T[k][0])}</span><span class="sr">${d ? LL(' (hecho)', ' (done)', ' (feito)') : ''}</span></a></li>` }).join('')}</ul></section>`;
  }

  document.addEventListener('st:breath', e => { if (e.detail && e.detail.done) { mark('resp'); step() } });
  document.addEventListener('st:view', e => {
    if (e.detail === 'semana') mark('sem');
    const p = step();
    if (e.detail !== 'inicio') return;
    const r = rget(), h = document.querySelector('#main .homeg');
    // Hora del recordatorio pasada y sin registro hoy: el botón principal lo dice con suavidad
    if (h && r.on && hora() <= new Date().toTimeString().slice(0, 5) && !S().checks().some(c => (c.t || '').startsWith(today()))) {
      const sm = h.querySelector('.hmain small'); if (sm) sm.textContent = LL('Ya es tu hora: nombra tu emoción', 'It\'s your time: name your emotion', 'Chegou sua hora: nomeie sua emoção');
    }
    if (!h || !p || p.hide || h.querySelector('.p3')) return;
    h.querySelector('.hmain').insertAdjacentHTML('afterend', card(p));
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-p3x]')) return;
    const p = pget(); if (p) { p.hide = 1; pset(p) }
    const s = e.target.closest('.p3'); if (s) s.remove();
    S().toast(LL('Listo. Puedes verla otra vez en Ajustes.', 'Done. You can see it again in Settings.', 'Pronto. Você pode vê-lo de novo nos Ajustes.'));
  });
  // Ajustes: volver a mostrar la guía si la ocultó
  document.addEventListener('st:ready', () => {
    const btn = $('setOnb'); if (!btn) return;
    const b = document.createElement('button'); b.className = 'xb'; b.type = 'button'; b.id = 'setP3';
    b.textContent = LL('Ver la guía de los primeros días', 'See the first days guide', 'Ver o guia dos primeiros dias');
    b.addEventListener('click', () => {
      const p = pget(); let t = today();
      pset(p && !p.skip && !p.fin ? Object.assign(p, { hide: 0 }) : { cur: 1, at: { 1: t }, ok: { 1: [] } });
      const sh = $('sheet'); if (sh) sh.hidden = true; location.hash = 'inicio'; S().show();
    });
    btn.insertAdjacentElement('afterend', b);
  });

  /* ---------- Estilos ---------- */
  const css = `.p3{background:var(--card);border-radius:18px;padding:14px 16px 10px;margin:12px 0;box-shadow:0 1px 0 rgba(0,0,0,.04),0 6px 18px -12px rgba(34,26,61,.35);border:1px solid color-mix(in srgb,var(--ink) 8%,transparent)}
.p3h{display:flex;align-items:center;gap:10px}.p3h b{flex:1;font:600 1.02rem Gelasio,serif;color:var(--ink)}
.p3d{display:inline-flex;gap:4px}.p3d i{width:9px;height:9px;border-radius:50%;background:color-mix(in srgb,var(--ink) 15%,transparent)}.p3d i.now{background:transparent;box-shadow:inset 0 0 0 2px #c6a2f2}.p3d i.on{background:#c6a2f2}
.p3x{background:none;border:0;color:var(--mut,#777);font-size:1.3rem;line-height:1;padding:4px 6px;cursor:pointer;border-radius:8px}
.p3>p{margin:6px 0 8px;font-size:.92rem;color:var(--mut,#666)}
.p3 ul{list-style:none;margin:0;padding:0}.p3 li a{display:flex;align-items:center;gap:10px;padding:8px 0;color:var(--ink);text-decoration:none;border-top:1px solid color-mix(in srgb,var(--ink) 7%,transparent);min-height:28px}
.p3 li a i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--ink) 25%,transparent)}
.p3 li.ok a{color:var(--mut,#777)}.p3 li.ok a span:first-of-type{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ink) 30%,transparent)}
.p3 li.ok a i{background:#c6a2f2;box-shadow:none;position:relative}.p3 li.ok a i::after{content:"";position:absolute;left:7px;top:3.5px;width:4px;height:9px;border:solid #221a3d;border-width:0 2px 2px 0;transform:rotate(45deg)}
.p3.all{border-color:#c6a2f2}.p3 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rtime{font:600 1.5rem 'Nunito Sans',system-ui,sans-serif;color:var(--ink);background:color-mix(in srgb,var(--ink) 5%,transparent);border:1px solid color-mix(in srgb,var(--ink) 15%,transparent);border-radius:12px;padding:8px 14px;margin:6px 0 4px;min-height:48px}
.rhow .row{margin-top:10px}.rhow .note{margin-top:10px}
.rdet summary{cursor:pointer;font-weight:600}.rdet[open] summary{margin-bottom:8px}`;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);

  window.XREC = { rget, isApp, step };
})();
