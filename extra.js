/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · funciones extra (se carga antes del guion principal).
   Ayuda en crisis, bloqueo con PIN o huella, bienvenida. Usa window.ST, que el guion principal publica. */
window.XV = window.XV || {};
(function () {
  const LOCKK = 'soytejido-lock';          // fuera del prefijo de la copia de seguridad: el PIN no viaja en las copias
  const $ = id => document.getElementById(id);
  const S = () => window.ST;
  const lsGet = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
  const LL = window.L || (es => es);
  const PHONE = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z" fill="currentColor"/></svg>';
  const PA = () => window.PAIS;
  const sosSub = () => {
    const d = PA() && PA().data();
    if (!d) return LL('Líneas de ayuda y respiración guiada', 'Help lines and guided breathing', 'Linhas de ajuda e respiração guiada');
    const a = d.l[0].show.split(' · ')[0], b = d.e[0].show;
    return LL(`Línea ${a} y emergencias ${b}, y respiración guiada`, `Line ${a}, emergencies ${b}, and guided breathing`, `Linha ${a}, emergências ${b} e respiração guiada`);
  };
  const sosBtn = () => `<a class="sosbtn" href="#ayuda">${PHONE}<span>${LL('¿Necesitas ayuda ahora?', 'Do you need help now?')}<small data-user>${sosSub()}</small></span></a>`;
  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild };
  const gc = (path, title) => { try { window.goatcounter && goatcounter.count && goatcounter.count({ path, title, event: true }) } catch (e) {} };

  /* ---------- 1. Ayuda en crisis ---------- */
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const callA = (x, cls) => `<a class="call${cls || ''}" href="tel:${x.tel}"><b class="${x.show.length > 4 ? 'long' : ''}">${esc(x.show)}</b><span>${esc(PA().desc(x))}</span></a>`;
  // Selector del país: cambia las líneas sin internet; se guarda solo en este teléfono
  const paisSel = () => {
    const c = PA().chosen() ? PA().code() : 'auto';
    const opt = (v, t) => `<option value="${v}"${v === c ? ' selected' : ''}>${esc(t)}</option>`;
    return `<label class="paissel" data-user><span>${LL('Líneas para', 'Lines for', 'Linhas para')}</span><select data-pais aria-label="${LL('País para las líneas de ayuda', 'Country for the help lines', 'País para as linhas de ajuda')}">` +
      opt('auto', LL('Automático', 'Automatic', 'Automático') + ' · ' + PA().name(PA().detect())) + PA().list().map(([k, n]) => opt(k, n)).join('') + opt('XX', LL('Otro país', 'Another country', 'Outro país')) + '</select></label>';
  };
  const HELP = () => {
    const d = PA().data();
    const calls = d ? d.l.map(x => callA(x)).join('') + d.e.map(x => callA(x)).join('') : '';
    const none = d ? '' : `<p data-user>${LL('Llama al número de emergencias del país donde estás o ve a urgencias. En casi toda Europa es el 112 y en buena parte de América el 911. En <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> encuentras líneas gratuitas de casi todos los países.',
      'Call the emergency number of the country you are in or go to an emergency room. In most of Europe it is 112 and in much of the Americas 911. At <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> you can find free helplines for almost every country.',
      'Ligue para o número de emergência do país onde você está ou vá a um pronto-socorro. Em quase toda a Europa é o 112 e em boa parte das Américas o 911. Em <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> você encontra linhas gratuitas de quase todos os países.')}</p>`;
    return `${paisSel()}${none}
   <div class="callrow" data-user>${calls}
    <a class="call alt" href="#respirar-suspiro"><b aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg></b><span>${LL('Respirar conmigo 30 segundos', 'Breathe with me for 30 seconds', 'Respirar comigo 30 segundos')}<small>${LL('Suspiro fisiológico, para la ansiedad o la rabia', 'Physiological sigh, for anxiety or anger', 'Suspiro fisiológico, para ansiedade ou raiva')}</small></span></a>
   </div>
   <p class="note" data-user>${LL('Si estás en otro país, elígelo arriba. También puedes llamar a alguien de confianza y decirle: «no estoy bien, ¿puedes acompañarme?».', 'If you are in another country, choose it above. You can also call someone you trust and tell them: "I\'m not okay, can you stay with me?"', 'Se você está em outro país, escolha-o acima. Você também pode ligar para alguém de confiança e dizer: «não estou bem, você pode ficar comigo?».')}</p>`;
  };
  // Para el texto de ayuda de las lecturas (index.html, bloque 'help')
  window.XHELP = () => {
    const d = PA() && PA().data(), lead = LL('Si al leer esto sientes que estás en uno de esos días y te cuesta sostenerte, no lo cargues a solas: habla con alguien de confianza o con un profesional.',
      'If while reading this you feel you are in one of those days and it is hard to hold on, don\'t carry it alone: talk to someone you trust or to a professional.',
      'Se ao ler isto você sente que está em um desses dias e tem dificuldade de se sustentar, não carregue isso sozinho: fale com alguém de confiança ou com um profissional.');
    if (!d) return lead + ' ' + LL('Si lo necesitas, llama al número de emergencias de tu país.', 'If you need to, call your country\'s emergency number.', 'Se precisar, ligue para o número de emergência do seu país.');
    const a = d.l[0].show.split(' · ')[0], b = d.e[0].show, inN = PA().inName();
    return lead + ' ' + LL(`${inN[0].toUpperCase() + inN.slice(1)} puedes llamar gratis al ${a} o, en una emergencia, al ${b}.`, `${inN[0].toUpperCase() + inN.slice(1)} you can call ${a} for free or, in an emergency, ${b}.`, `${inN[0].toUpperCase() + inN.slice(1)}, você pode ligar gratuitamente para ${a} ou, em uma emergência, para ${b}.`);
  };
  document.addEventListener('change', e => {
    const t = e.target; if (!t || !t.matches || !t.matches('select[data-pais]')) return;
    PA().set(t.value);
    gc('pais-ayuda', 'Cambió el país de las líneas de ayuda');
    // repintar donde haya líneas: la vista de ayuda, la hoja de crisis y el botón de ajustes
    document.querySelectorAll('.helpbox').forEach(b => { b.innerHTML = HELP(); const s = b.querySelector('select[data-pais]'); s && s.focus() });
    document.querySelectorAll('.sosbtn small').forEach(x => { x.textContent = sosSub() });
    document.querySelectorAll('.paisset select[data-pais]').forEach(s => { s.value = PA().chosen() ? PA().code() : 'auto' });
  });
  XV.ayuda = () => S().head('Estamos contigo', 'Si estás en crisis', '<span class="chip">Pedir ayuda es un acto de cuidado</span>', 'var(--d2)', '#f2a0b6', 13) +
    `<div class="body" style="--col:var(--c2)"><div class="card"><p>Si piensas en hacerte daño o sientes que ya no puedes sostenerte, no tienes que pasar por esto a solas. Hay personas preparadas para escucharte ahora mismo.</p><div class="helpbox">${HELP()}</div></div>
    <div class="card"><h4>Mientras tanto</h4><ol class="steps"><li>Aléjate de cualquier cosa con la que puedas hacerte daño.</li><li>Busca un lugar donde haya otra persona.</li><li>Respira despacio: inhala por la nariz y suelta el aire más lento de lo que entró.</li><li>Recuerda: lo que sientes ahora es muy intenso, y también puede cambiar.</li></ol></div>
    <p class="note">Soy Tejido es una bitácora de acompañamiento. No reemplaza la atención de un profesional de la salud mental.</p></div>`;

  const RISK = ['no quiero vivir', 'no quiero seguir viviendo', 'quiero morir', 'quisiera morir', 'me quiero morir', 'quiero morirme', 'deseo morir', 'matarme', 'me voy a matar', 'suicid',
    'quitarme la vida', 'acabar con mi vida', 'terminar con mi vida', 'acabar con todo', 'no vale la pena vivir', 'mejor estar muert', 'mejor muert', 'ojala no despertar', 'no despertar nunca',
    'desaparecer para siempre', 'ya no quiero estar aqui', 'ya no quiero existir', 'si no existiera', 'hacerme dano', 'lastimarme', 'cortarme', 'autolesion', 'no le encuentro sentido a vivir', 'no aguanto mas la vida',
    'kill myself', 'suicide',
    'quero morrer', 'queria morrer', 'vou me matar', 'me matar', 'tirar minha vida', 'tirar a minha vida', 'acabar com minha vida', 'acabar com a minha vida', 'acabar com tudo',
    'nao quero mais viver', 'nao quero viver', 'melhor morto', 'melhor morta', 'nao quero mais existir', 'sumir para sempre', 'me machucar', 'me cortar', 'autolesao', 'nao aguento mais viver', 'want to die', 'end my life', 'hurt myself', 'dont want to live', "don't want to live", 'better off dead'];
  const risky = t => { const n = norm(t); return RISK.some(r => n.includes(r)) };
  let crisisT = null;
  function crisisSheet() {
    const last = +(sessionStorage.getItem('st-crisis') || 0);
    if (Date.now() - last < 20 * 60 * 1000 || $('crisis')) return;
    try { sessionStorage.setItem('st-crisis', Date.now()) } catch (e) {}
    const o = el(`<div class="ov" id="crisis" role="dialog" aria-modal="true" aria-labelledby="crT"><div class="pane">
      <h3 id="crT">Gracias por escribirlo</h3>
      <p>Lo que acabas de escribir importa. Si estás pensando en hacerte daño o en no seguir, mereces que alguien te escuche ahora, no solo esta página.</p><div class="helpbox">${HELP()}</div>
      <div class="xrow"><button class="xb pri" type="button" data-crclose>Seguir escribiendo</button></div></div></div>`);
    document.body.appendChild(o);
    o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-crclose]') || e.target.closest('a[href^="#"]')) o.remove() });
    o.querySelector('[data-crclose]').focus();
  }
  document.addEventListener('input', e => {
    const t = e.target; if (!t || !(t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type === 'text'))) return;
    clearTimeout(crisisT); crisisT = setTimeout(() => { if (risky(t.value)) crisisSheet() }, 1200);
  }, true);

  /* ---------- 3. Bloqueo con PIN o huella ---------- */
  const lockCfg = () => { try { return JSON.parse(lsGet(LOCKK) || 'null') } catch (e) { return null } };
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  async function hash(pin, salt) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)); return b64(d) }
  const bioOK = async () => { try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) } catch (e) { return false } };
  async function bioCreate() {
    const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'Soy Tejido' }, user: { id: rnd(16), name: 'soytejido', displayName: 'Soy Tejido' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
    return b64(c.rawId);
  }
  async function bioCheck(id) {
    const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: unb64(id) }], userVerification: 'required', timeout: 60000 } });
    return !!a;
  }
  let entry = '', mode = 'unlock', first = '', hiddenAt = 0;
  function lockUI() {
    if ($('lock')) return $('lock');
    const o = el(`<div id="lock" role="dialog" aria-modal="true" aria-labelledby="lkT" hidden>
      <svg width="44" height="44" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 1l12 12-12 12L1 13z" fill="#93a3ff"/><path d="M13 7l6 6-6 6-6-6z" fill="#f2a0b6"/><circle cx="13" cy="13" r="2.4" fill="#f0c24a"/></svg>
      <h3 id="lkT">Tu bitácora está protegida</h3><p id="lkP">Escribe tu PIN de 4 números</p>
      <div class="pins" id="pins" aria-live="polite"><i></i><i></i><i></i><i></i></div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" class="ghost" id="lkBio" aria-label="Usar huella o rostro">Huella</button><button type="button" data-k="0">0</button><button type="button" class="ghost" data-k="del" aria-label="Borrar">Borrar</button></div>
      <button type="button" class="lklink" id="lkForgot">Olvidé mi PIN</button><button type="button" class="lklink" id="lkCancel" hidden>Cancelar</button></div>`);
    document.body.appendChild(o);
    o.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) press(k.dataset.k) });
    $('lkBio').addEventListener('click', tryBio);
    $('lkForgot').addEventListener('click', forgot);
    $('lkCancel').addEventListener('click', () => { o.hidden = true; document.body.style.overflow = '' });
    addEventListener('keydown', e => { if (o.hidden) return; if (/^[0-9]$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('del') });
    return o;
  }
  const TRYK = 'soytejido-lockwait';           // también fuera de las copias
  const waitLeft = () => { const t = +lsGet(TRYK) || 0, l = Math.ceil((t - Date.now()) / 1000); return l > 0 && l <= 30 ? l : 0 };
  function dots() { $('pins').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i < entry.length)) }
  function bad(msg) { const p = $('pins'); p.classList.remove('bad'); void p.offsetWidth; p.classList.add('bad'); S() && S().buzz([30, 40, 30]); entry = ''; dots(); if (msg) $('lkP').textContent = msg }
  async function press(k) {
    if (k === 'del') { entry = entry.slice(0, -1); dots(); return }
    if (entry.length >= 4) return; entry += k; dots(); if (entry.length < 4) return;
    const pin = entry;
    if (mode === 'unlock') {
      // después de 5 intentos fallidos hay que esperar 30 segundos (sigue valiendo aunque se cierre la app)
      const w = waitLeft(); if (w) { bad('Demasiados intentos. Espera ' + w + ' segundos.'); return }
      const c = lockCfg(); if (c && await hash(pin, c.salt) === c.hash) { lsSet(TRYK, null); lsSet(TRYK + '-n', null); unlock(); return }
      const n = (+lsGet(TRYK + '-n') || 0) + 1; lsSet(TRYK + '-n', String(n));
      if (n >= 5) { lsSet(TRYK + '-n', null); lsSet(TRYK, String(Date.now() + 30000)); bad('Demasiados intentos. Espera 30 segundos.') } else bad('PIN incorrecto. Intenta de nuevo.');
      return
    }
    if (mode === 'set1') { first = pin; entry = ''; mode = 'set2'; setTimeout(() => { dots(); $('lkP').textContent = 'Escríbelo otra vez para confirmar' }, 150); return }
    if (mode === 'set2') {
      if (pin !== first) { mode = 'set1'; bad('No coinciden. Escribe un PIN nuevo de 4 números.'); return }
      const salt = b64(rnd(16)); lsSet(LOCKK, JSON.stringify({ salt, hash: await hash(pin, salt) }));
      unlock(); S().toast('Bloqueo activado', '#c6a2f2'); syncSettings();
      if (await bioOK()) setTimeout(() => offerBio(), 400);
    }
  }
  function unlock() { const o = $('lock'); o.hidden = true; entry = ''; document.body.style.overflow = ''; hiddenAt = 0 }
  function showLock(m) {
    const o = lockUI(); mode = m; entry = ''; dots(); o.hidden = false; document.body.style.overflow = 'hidden';
    const c = lockCfg();
    $('lkT').textContent = m === 'unlock' ? 'Tu bitácora está protegida' : 'Crea tu PIN';
    $('lkP').textContent = m === 'unlock' ? 'Escribe tu PIN de 4 números' : LL('Elige 4 números fáciles de recordar. Si lo olvidas, no se puede recuperar.', 'Choose 4 numbers that are easy to remember. If you forget it, it cannot be recovered.');
    $('lkBio').style.visibility = m === 'unlock' && c && c.bio ? 'visible' : 'hidden';
    $('lkForgot').hidden = m !== 'unlock'; $('lkCancel').hidden = m === 'unlock';
    if (m === 'unlock' && c && c.bio) setTimeout(tryBio, 300);
  }
  async function tryBio() { const c = lockCfg(); if (!c || !c.bio) return; try { if (await bioCheck(c.bio)) unlock() } catch (e) {} }
  async function offerBio() {
    const o = el(`<div class="ov" role="dialog" aria-modal="true"><div class="pane"><h3>¿Usar también tu huella o tu rostro?</h3><p>Así abres la bitácora sin escribir el PIN. El PIN sigue sirviendo si la huella falla.</p>
      <div class="xrow"><button class="xb pri" type="button" data-y>Sí, activar</button><button class="xb" type="button" data-n>Ahora no</button></div></div></div>`);
    document.body.appendChild(o);
    o.querySelector('[data-n]').onclick = () => o.remove();
    o.querySelector('[data-y]').onclick = async () => { try { const id = await bioCreate(); const c = lockCfg(); c.bio = id; lsSet(LOCKK, JSON.stringify(c)); S().toast('Huella activada', '#c6a2f2') } catch (e) { S().toast('No se pudo activar. Sigue con tu PIN.', '#f2a0b6') } o.remove(); syncSettings() };
  }
  function forgot() {
    const o = el(`<div class="ov" style="z-index:70" role="dialog" aria-modal="true"><div class="pane"><h3>¿Olvidaste tu PIN?</h3>
      <p>Por tu privacidad, nadie puede ver ni recuperar tu PIN, ni siquiera nosotros. La única salida es borrar la bitácora de este teléfono y empezar de nuevo. Si tienes una copia de seguridad, podrás restaurarla después.</p>
      <div class="xrow"><button class="xb" type="button" data-n>Volver a intentar</button><button class="xb" type="button" data-y style="color:#c4234f">Borrar todo y empezar</button></div></div></div>`);
    document.body.appendChild(o);
    o.querySelector('[data-n]').onclick = () => o.remove();
    const y = o.querySelector('[data-y]');
    y.onclick = () => {
      if (!y.dataset.sure) { y.dataset.sure = 1; y.textContent = 'Toca otra vez: se borrará todo'; return }
      try { Object.keys(localStorage).filter(k => k.startsWith('soytejido')).forEach(k => localStorage.removeItem(k)) } catch (e) {}
      location.hash = ''; location.reload();
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (!lockCfg()) return;
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > 60 * 1000 && (!$('lock') || $('lock').hidden)) showLock('unlock');
  });

  /* ---------- Ajustes en la hoja de la app ---------- */
  function syncSettings() {
    const c = lockCfg(), t = $('setLock'); if (!t) return;
    t.checked = !!c; $('setBioRow').hidden = !c || $('setBioRow').classList.contains('nobio'); $('setBio').checked = !!(c && c.bio);
  }
  async function addSettings() {
    const sh = $('sheet'); if (!sh || $('setLock')) return;
    const box = sh.firstElementChild, close = $('shClose').closest('.row');
    const put = (slot, node) => { const t = $(slot); t ? t.appendChild(node) : box.insertBefore(node, close) };
    const help = el(`<div>${sosBtn()}<div class="paisset">${paisSel()}</div></div>`); put('slotHelp', help);
    const sec = el(`<div><h4>${LL('Privacidad', 'Privacy')}</h4>
      <label class="sw" for="setLock"><span>${LL('Pedir un PIN al abrir', 'Ask for a PIN when opening')}<small>${LL('Así nadie más lee tu bitácora en este teléfono', 'So nobody else reads your journal on this phone')}</small></span><input type="checkbox" id="setLock" role="switch"></label>
      <label class="sw" for="setBio" id="setBioRow" hidden><span>${LL('Abrir también con huella o rostro', 'Also open with fingerprint or face')}</span><input type="checkbox" id="setBio" role="switch"></label></div>`);
    put('slotLock', sec);
    const more = el(`<div><h4>${LL('¿Primera vez aquí?', 'First time here?')}</h4><div class="xrow" style="margin-top:4px"><button class="xb" type="button" id="setOnb">${LL('Ver otra vez la bienvenida', 'See the welcome again')}</button></div></div>`);
    put('slotMore', more);
    $('setLock').addEventListener('change', e => {
      if (e.target.checked) { e.target.checked = false; sh.hidden = true; showLock('set1') }
      else { lsSet(LOCKK, null); S().toast('Bloqueo desactivado'); syncSettings() }
    });
    $('setBio').addEventListener('change', async e => {
      const c = lockCfg(); if (!c) return;
      if (e.target.checked) { try { c.bio = await bioCreate(); lsSet(LOCKK, JSON.stringify(c)) } catch (err) { S().toast('No se pudo activar la huella', '#f2a0b6') } }
      else { delete c.bio; lsSet(LOCKK, JSON.stringify(c)) }
      syncSettings();
    });
    $('setOnb').addEventListener('click', () => { sh.hidden = true; onboarding(true) });
    help.querySelector('a').addEventListener('click', () => { sh.hidden = true });
    if (!(await bioOK())) $('setBioRow').classList.add('nobio');
    syncSettings();
  }

  /* ---------- 5. Bienvenida de 3 pantallas ---------- */
  const MOT = [
    ['conocerme', 'Conocerme mejor', 'presentacion', 'Empieza por el principio: qué es esta bitácora'],
    ['ansiedad', 'Calmar la ansiedad o el estrés', 'respirar-suspiro', 'Respiración guiada de 30 segundos'],
    ['perdida', 'Atravesar una pérdida', 'hoy-te-recuerdo', 'Una lectura para quien extraña: Hoy te recuerdo'],
    ['relaciones', 'Entender cómo reacciono', 'comportamiento', 'Identifica tu comportamiento emocional'],
    ['historia', 'Sanar mi historia', 'de-donde-vengo', 'Biografía emocional: de dónde vengo yo'],
    ['terapia', 'Acompañar mi terapia', 'guia', 'Crea tu guía emocional para llevar a sesión']];
  const motives = () => { try { return JSON.parse(lsGet('soytejido:motivo') || '[]') } catch (e) { return [] } };
  const ART = [
    `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 30 + 6}" y="0" width="14" height="170" rx="7" fill="${['#93a3ff', '#f2a0b6', '#f0c24a', '#c6a2f2'][i % 4]}" opacity="${i % 3 ? .35 : .9}"/>`).join('')}<path d="M200 40l45 45-45 45-45-45z" fill="#93a3ff"/><path d="M200 62l23 23-23 23-23-23z" fill="#f2a0b6"/><circle cx="200" cy="85" r="8" fill="#f0c24a"/></svg>`,
    `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="110" cy="85" r="44" fill="#d9467c"/><circle cx="200" cy="85" r="44" fill="#1f9e8f"/><circle cx="290" cy="85" r="44" fill="#f0c24a"/><text x="110" y="92" text-anchor="middle" fill="#fff" font-size="22" font-family="Gelasio,serif">1</text><text x="200" y="92" text-anchor="middle" fill="#fff" font-size="22" font-family="Gelasio,serif">2</text><text x="290" y="92" text-anchor="middle" fill="#221a3d" font-size="22" font-family="Gelasio,serif">3</text></svg>`,
    `<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${20 + i * 17}C120 ${i * 17} 280 ${40 + i * 17} 400 ${20 + i * 17}" stroke="${['#93a3ff', '#f2a0b6', '#f0c24a'][i % 3]}" stroke-width="5" fill="none" opacity=".75"/>`).join('')}</svg>`];
  function onboarding(force) {
    if ($('onb')) return;
    let step = 0;
    const o = el(`<div class="ov" id="onb" role="dialog" aria-modal="true" aria-labelledby="onbT"><div class="pane"><div class="onbart" id="onbArt"></div><div class="onbtx" id="onbTx"></div></div></div>`);
    document.body.appendChild(o);
    const render = () => {
      $('onbArt').innerHTML = ART[step];
      const dots = `<div class="dots" aria-label="Paso ${step + 1} de 3">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
      const nav = (next, label) => `<div class="xrow">${step ? '<button class="xb" type="button" data-b>Atrás</button>' : ''}<button class="xb pri" type="button" ${next}>${label}</button></div>`;
      if (step === 0) $('onbTx').innerHTML = dots + `<h3 id="onbT">Te damos la bienvenida a Soy Tejido</h3><p>La bitácora emocional de Adrián Herrera para conocerte, sentir sin juzgarte y escribir tu propia historia.</p><p class="note">Cada ejercicio que haces es un hilo. Con el tiempo, tus hilos forman un tejido: el tuyo.</p>` + nav('data-n', 'Siguiente');
      if (step === 1) $('onbTx').innerHTML = dots + `<h3 id="onbT">Cómo se usa</h3><ol class="steps"><li><b>Día a Día:</b> hábitos y las cinco habilidades emocionales.</li><li><b>Sentir:</b> obstáculos y permiso para sentir.</li><li><b>Biografía Emocional:</b> tus orígenes, heridas y fortalezas.</li></ol><p class="note">Además: la rueda para registrar cómo te sientes, la respiración guiada y el examen nocturno. Lo que escribes se guarda solo en este teléfono.</p>` + nav('data-n', 'Siguiente');
      if (step === 2) $('onbTx').innerHTML = dots + `<h3 id="onbT">¿Qué te trae por aquí?</h3><p class="note">Elige lo que quieras. Solo sirve para sugerirte por dónde empezar y no sale de tu teléfono.</p>
        <div class="mot">${MOT.map(([k, l]) => `<label><input type="checkbox" value="${k}" ${motives().includes(k) ? 'checked' : ''}>${l}</label>`).join('')}</div>
        <p class="note" style="margin-top:12px">Soy Tejido acompaña, pero no reemplaza la ayuda de un profesional. Si estás en crisis, toca <a href="#ayuda" data-x>aquí</a>.</p>
        <div class="xrow">${lockCfg() ? '' : '<button class="xb" type="button" data-pin>Proteger con PIN</button>'}<button class="xb pri" type="button" data-go>Empezar</button></div>`;
      const f = o.querySelector('[data-n],[data-go]'); f && f.focus();
    };
    const save = () => { const v = [...o.querySelectorAll('.mot input:checked')].map(i => i.value); lsSet('soytejido:motivo', JSON.stringify(v)); lsSet('soytejido:bienvenida', '1'); return v };
    o.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-n]')) { step++; render() }
      else if (t.closest('[data-b]')) { step--; render() }
      else if (t.closest('[data-x]')) { save(); o.remove() }
      else if (t.closest('[data-pin]')) { save(); o.remove(); showLock('set1') }
      else if (t.closest('[data-go]')) { const v = save(); o.remove(); gc('bienvenida-completa', 'Completó la bienvenida'); const m = MOT.find(x => x[0] === v[0]); location.hash = m ? m[2] : 'inicio'; S().show() }
    });
    render();
  }

  /* «Más herramientas»: un apartado más, destacado, dentro del rectángulo de «Tu bitácora» (index.html lo dibuja) */
  window.XTOOLS = () => {
    const XH = window.XHOME || []; if (!XH.length) return null;
    const DESC = { dejarir: LL('Siente lo que hay y deja que se afloje', 'Feel what is there and let it loosen', 'Sinta o que há e deixe afrouxar'), semana: LL('Qué se repite en tu semana y tu mes, y qué te ayudó', 'What repeats in your week and month, and what helped you', 'O que se repete na sua semana e no seu mês, e o que te ajudou'), buscar: LL('Encuentra lo que escribiste por palabra o emoción', 'Find what you wrote by word or emotion', 'Encontre o que você escreveu por palavra ou emoção'), exportar: LL('Para imprimir o llevar a terapia', 'To print or take to therapy'), retos: LL('Un ejercicio corto cada día', 'One short exercise each day'),
      recordatorios: LL('Un aviso diario en tu calendario', 'A daily alert in your calendar'), compartir: LL('Envíale solo lo que tú elijas', 'Send only what you choose'), biografia: LL('Escríbela y descárgala en PDF', 'Write it and download it as a PDF', 'Escreva-a e baixe-a em PDF'), cuentanos: LL('Dinos cómo te va, sin dar tu nombre', 'Tell us how it is going, without your name', 'Diga como está indo, sem dar seu nome') };
    return { title: LL('Más herramientas', 'More tools'), sub: LL('Tus patrones, buscar, retos, PDF, terapeuta y más', 'Your patterns, search, challenges, PDF, therapist and more', 'Seus padrões, busca, desafios, PDF, terapeuta e mais'),
      html: XH.map(([href, label, c]) => `<a class="it" href="#${href}" style="--hc:${c}"><i aria-hidden="true"></i><span>${label}${DESC[href] ? `<small>${DESC[href]}</small>` : ''}</span></a>`).join('') };
  };

  /* ---------- Inicio: sugerencia y accesos ---------- */
  document.addEventListener('st:view', e => {
    if (e.detail !== 'inicio') return;
    const h = document.querySelector('#main .homeg'); if (!h || h.querySelector('.sosbtn')) return;
    // Capa 1: ayuda siempre a la vista, justo bajo las acciones principales
    h.querySelector('.hsec').insertAdjacentElement('afterend', el(sosBtn()));
    // "Para ti": mientras no haya empezado nada, la sugerencia según su motivo ocupa el lugar de "Empezar"
    const m = MOT.find(x => x[0] === motives()[0]), nx = h.querySelector('#hnext');
    if (m && nx && !nx.dataset.last) { nx.href = '#' + m[2]; nx.classList.add('foryou2'); nx.innerHTML = `<small>${LL('Para ti', 'For you')} · ${m[1].toLowerCase()}</small><b>${S().esc(m[3])}</b>` }
    // Instalar: vive en Ajustes (Instalar Soy Tejido en mi teléfono) para que el inicio quede limpio
  });

  document.addEventListener('st:ready', () => {
    addSettings();
    if (lockCfg()) showLock('unlock');
    const any = S().A.some(a => S().done(a)) || S().checks().length;
    if (!lsGet('soytejido:bienvenida') && !any && !location.hash.slice(1)) setTimeout(() => onboarding(), 300);
    else if (!lsGet('soytejido:bienvenida')) lsSet('soytejido:bienvenida', '1');
  });
  window.XT = { onboarding, showLock, lockCfg, MOT, motives, gc, el, norm };
})();
