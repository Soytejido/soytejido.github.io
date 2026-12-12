/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · copia cifrada (para guardar en tu nube), modo terapeuta (#compartir y #terapeuta),
   recordatorios en el calendario (#recordatorios) y voz del autor (audio/voces.json). Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST, $ = id => document.getElementById(id);
  const LL = window.L || (es => es);
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => { let s = ''; new Uint8Array(u).forEach(c => s += String.fromCharCode(c)); return btoa(s) };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function key(pass, salt) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(obj, pass, kind) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass, salt), enc.encode(JSON.stringify(obj)));
    return { app: 'soy-tejido', kind, v: 1, salt: b64(salt), iv: b64(iv), data: b64(ct) };
  }
  async function open(box, pass) {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await key(pass, unb64(box.salt)), unb64(box.data));
    return JSON.parse(dec.decode(pt));
  }
  async function giveFile(name, obj, title) {
    const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
    try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return true } } catch (e) { if (e && e.name === 'AbortError') return false }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000); return true;
  }
  const stampName = p => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${p}-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json` };
  const allData = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('soytejido:')) o[k] = localStorage.getItem(k) } } catch (e) {} return o };
  function ask(title, text, two) {
    return new Promise(res => {
      const o = window.XT.el(`<div class="ov" role="dialog" aria-modal="true"><div class="pane"><h3>${title}</h3><p class="note">${text}</p>
        <label class="q" for="pp1">${LL('Contraseña', 'Password')}</label><input type="password" id="pp1" autocomplete="new-password">
        ${two ? `<label class="q" for="pp2">${LL('Repítela', 'Repeat it')}</label><input type="password" id="pp2" autocomplete="new-password">` : ''}
        <p class="note" id="ppErr" style="color:var(--c2)"></p><div class="xrow"><button class="xb" type="button" data-n>${LL('Cancelar', 'Cancel')}</button><button class="xb pri" type="button" data-y>${LL('Continuar', 'Continue')}</button></div></div></div>`);
      document.body.appendChild(o); $('pp1').focus();
      o.querySelector('[data-n]').onclick = () => { o.remove(); res(null) };
      o.querySelector('[data-y]').onclick = () => {
        const a = $('pp1').value;
        if (a.length < 6) { $('ppErr').textContent = LL('Usa al menos 6 caracteres.', 'Use at least 6 characters.'); return }
        if (two && a !== $('pp2').value) { $('ppErr').textContent = LL('No coinciden.', "They don't match."); return }
        o.remove(); res(a);
      };
    });
  }

  // Guardar copia: contraseña opcional. Devuelve null (cancelar), '' (sin contraseña) o la contraseña.
  function saveDialog() {
    return new Promise(res => {
      const o = window.XT.el(`<div class="ov" role="dialog" aria-modal="true" aria-labelledby="sdT"><div class="pane"><h3 id="sdT">${LL('Guardar una copia', 'Save a copy')}</h3>
        <p class="note">${LL('Se crea un archivo con todo lo que has escrito. Guárdalo donde quieras: en el teléfono, en tu correo, en Google Drive o iCloud.', 'A file is created with everything you have written. Keep it wherever you like: on your phone, in your email, in Google Drive or iCloud.')}</p>
        <label class="q" for="pp1">${LL('Contraseña (opcional)', 'Password (optional)')}</label><input type="password" id="pp1" autocomplete="new-password">
        <p class="note" style="margin-top:6px">${LL('Recomendada si la guardas en internet: sin ella nadie podrá leerla. Si la olvidas, la copia no se podrá abrir.', 'Recommended if you keep it online: without it nobody can read it. If you forget it, the copy cannot be opened.')}</p>
        <div id="pp2box" hidden><label class="q" for="pp2">${LL('Repite la contraseña', 'Repeat the password')}</label><input type="password" id="pp2" autocomplete="new-password"></div>
        <p class="note" id="ppErr" style="color:var(--c2)"></p><div class="xrow"><button class="xb" type="button" data-n>${LL('Cancelar', 'Cancel')}</button><button class="xb pri" type="button" data-y>${LL('Guardar copia', 'Save copy')}</button></div></div></div>`);
      document.body.appendChild(o);
      const p1 = $('pp1'), p2 = $('pp2');
      p1.addEventListener('input', () => { $('pp2box').hidden = !p1.value });
      o.querySelector('[data-n]').onclick = () => { o.remove(); res(null) };
      o.querySelector('[data-y]').onclick = () => {
        const a = p1.value;
        if (a && a.length < 6) { $('ppErr').textContent = LL('Usa al menos 6 caracteres, o deja la contraseña en blanco.', 'Use at least 6 characters, or leave the password blank.'); return }
        if (a && a !== p2.value) { $('ppErr').textContent = LL('Las dos contraseñas no coinciden.', "The two passwords don't match."); return }
        o.remove(); res(a);
      };
    });
  }

  /* ---------- 2. Copia cifrada para tu nube ---------- */
  document.addEventListener('st:ready', () => {
    const imp = $('doImport'); if (!imp) return;
    // Un solo botón "Guardar una copia": la contraseña es opcional. Sin contraseña, copia simple; con contraseña, copia cifrada.
    const exp = $('doExport'); let plain = false;
    exp.addEventListener('click', async e => {
      if (plain) { plain = false; return }
      e.stopImmediatePropagation(); e.preventDefault();
      const r = await saveDialog(); if (r === null) return;
      if (!r) { plain = true; exp.click(); return }
      const box = await seal({ datos: allData(), fecha: new Date().toString() }, r, 'backup');
      if (await giveFile(stampName('soy-tejido-cifrada'), box, 'Soy Tejido')) { S().toast(LL('Copia con contraseña lista', 'Password-protected copy ready'), '#c6a2f2'); window.XT.gc('copia-cifrada', 'Guardó una copia cifrada') }
    }, true);
    // restaurar: también acepta copias cifradas (se intercepta antes del manejador original)
    imp.addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      let j; try { j = JSON.parse(await f.text()) } catch (err) { return }
      if (!j || j.app !== 'soy-tejido' || j.kind !== 'backup') return;
      e.stopImmediatePropagation(); e.target.value = '';
      const p = await ask(LL('Recuperar tu copia', 'Restore your copy'), LL('Esta copia tiene contraseña. Escríbela para abrirla.', 'This copy has a password. Enter it to open it.')); if (!p) return;
      try { const o = await open(j, p); Object.entries(o.datos || {}).forEach(([k, v]) => { if (k.startsWith('soytejido:') && typeof v === 'string') localStorage.setItem(k, v) }); S().toast(LL('Copia restaurada', 'Copy restored')); setTimeout(() => location.reload(), 900) }
      catch (err) { S().toast(LL('Contraseña incorrecta', 'Wrong password'), '#f2a0b6') }
    }, true);
  });

  /* ---------- 9. Modo terapeuta ---------- */
  const code = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(10)); let s = ''; r.forEach((x, i) => { s += a[x % a.length]; if (i === 4) s += '-' }); return s };
  XV.compartir = () => S().head(LL('Modo terapeuta', 'Therapist mode'), LL('Compartir con mi terapeuta', 'Share with my therapist'), `<span class="chip">${LL('Tú decides qué se comparte', 'You decide what is shared')}</span>`, 'var(--d1)', '#93a3ff', 71) +
    `<div class="body" style="--col:var(--c1)"><div class="card"><p>${LL('Así funciona:', 'How it works:')}</p><ol class="nsteps"><li>${LL('Marca lo que quieres mostrar.', 'Tick what you want to show.')}</li><li>${LL('Toca <b>Crear archivo</b> y envíaselo a tu terapeuta (por WhatsApp, correo…).', 'Tap <b>Create file</b> and send it to your therapist (WhatsApp, email…).')}</li><li>${LL('Dale el código que aparece aquí. Sin él, nadie puede abrir el archivo.', 'Give them the code shown here. Without it, nobody can open the file.')}</li></ol>
    <h4>${LL('¿Qué quieres compartir?', 'What do you want to share?')}</h4><div class="chips" id="shParts" style="flex-direction:column;align-items:flex-start">${(window.XP ? XP.PARTS : []).map(([k, l]) => `<label><input type="checkbox" value="${k}" ${k === 'emociones' ? 'checked' : ''}>${l}</label>`).join('')}</div>
    <label class="q" for="shName">${LL('Tu nombre (opcional)', 'Your name (optional)')}</label><input type="text" id="shName" autocomplete="name">
    <div class="row"><button class="btn fill" type="button" id="shGo">${LL('Crear archivo', 'Create file')}</button></div>
    <div id="shOut"></div><p class="note">${LL('El archivo no pasa por ningún servidor de Soy Tejido.', 'The file does not go through any Soy Tejido server.')}</p></div>
    <div class="card"><h4>${LL('¿Eres terapeuta?', 'Are you a therapist?')}</h4><p class="note">${LL('Abre aquí el archivo que te envió tu paciente.', 'Open the file your client sent you here.')}</p><a class="btn" href="#terapeuta" style="display:inline-flex;align-items:center;text-decoration:none">${LL('Abrir un archivo compartido', 'Open a shared file')}</a></div></div>`;
  XV.terapeuta = () => S().head(LL('Modo terapeuta', 'Therapist mode'), LL('Leer lo que me compartieron', 'Read what was shared with me'), `<span class="chip">${LL('Solo en este teléfono', 'Only on this phone')}</span>`, 'var(--d1)', '#93a3ff', 73) +
    `<div class="body" style="--col:var(--c1)"><div class="card"><ol class="nsteps"><li>${LL('Elige el archivo que te enviaron.', 'Choose the file you received.')}</li><li>${LL('Escribe el código que te dieron.', 'Type the code you were given.')}</li></ol><label class="q" for="thFile">${LL('Archivo recibido', 'File received')}</label><input type="file" id="thFile" accept=".json,application/json">
    <label class="q" for="thCode">${LL('Código', 'Code')}</label><input type="text" id="thCode" autocapitalize="characters" autocomplete="off" placeholder="ABCDE-FGHJK" maxlength="13" style="max-width:14em;text-transform:uppercase">
    <div class="row"><button class="btn fill" type="button" id="thGo">${LL('Abrir', 'Open')}</button></div><p class="note">${LL('Lo que abras aquí no se guarda: al salir de esta pantalla desaparece.', 'What you open here is not saved: it disappears when you leave this screen.')}</p></div>
    <div class="card" id="thOut" hidden></div></div>`;
  let lastShare = null;
  document.addEventListener('click', async e => {
    if (e.target.id === 'shGo') {
      const parts = [...document.querySelectorAll('#shParts input:checked')].map(i => i.value);
      if (!parts.length) { S().toast(LL('Elige al menos una parte', 'Choose at least one part')); return }
      const SD = S().D, D = {};
      if (parts.includes('emociones') && SD.checkin) D.checkin = SD.checkin;
      if (parts.includes('noches') && SD.examen) D.examen = SD.examen;
      if (parts.includes('claridad') && SD.claridad) D.claridad = SD.claridad;
      [1, 2, 3].forEach(ap => { if (parts.includes('ap' + ap)) S().A.filter(a => a.ap === ap && a.id !== 'examen').forEach(a => { if (SD[a.id]) D[a.id] = SD[a.id] }) });
      if (parts.includes('ap3') && SD.linea) D.linea = SD.linea;
      const c = code(), box = await seal({ parts, name: ($('shName').value || '').trim().slice(0, 80), D, fecha: new Date().toString() }, c, 'share');
      lastShare = { box, c };
      $('shOut').innerHTML = `<div class="codebox"><small>${LL('Código para tu terapeuta', 'Code for your therapist')}</small><p data-user>${c}</p><small>${LL('Cópialo o anótalo antes de salir de esta pantalla.', 'Copy it or write it down before leaving this screen.')}</small>
        <div class="row"><button class="btn" type="button" id="shCopy">${LL('Copiar código', 'Copy code')}</button><button class="btn" type="button" id="shSend">${LL('Enviar el archivo otra vez', 'Send the file again')}</button></div></div>`;
      $('shOut').scrollIntoView({ behavior: 'smooth', block: 'center' });
      await giveFile(stampName('soy-tejido-para-terapeuta'), box, 'Soy Tejido'); window.XT.gc('compartir-terapeuta', 'Compartió con su terapeuta');
    }
    if (e.target.id === 'shCopy' && lastShare) {
      try { await navigator.clipboard.writeText(lastShare.c); S().toast(LL('Código copiado', 'Code copied')) } catch (err) { S().toast(LL('No se pudo copiar. Anótalo.', "Couldn't copy. Write it down.")) }
    }
    if (e.target.id === 'shSend' && lastShare) { await giveFile(stampName('soy-tejido-para-terapeuta'), lastShare.box, 'Soy Tejido');
    }
    if (e.target.id === 'thGo') {
      const f = $('thFile').files[0], c = ($('thCode').value || '').trim().toUpperCase().replace(/\s/g, '');
      if (!f || !c) { S().toast(LL('Elige el archivo y escribe el código', 'Choose the file and enter the code')); return }
      try {
        const j = JSON.parse(await f.text()); if (j.kind !== 'share') throw 0;
        const o = await open(j, c.length === 10 ? c.slice(0, 5) + '-' + c.slice(5) : c);
        const out = $('thOut'); out.hidden = false; out.setAttribute('data-user', '');
        out.scrollIntoView({ behavior: 'smooth', block: 'start' });
        out.innerHTML = `<div class="shared">${window.XP.buildPrint(o.parts, o.name, { D: o.D })}</div><div class="row"><button class="btn" type="button" id="thPrint">${LL('Imprimir o guardar en PDF', 'Print or save as PDF')}</button></div>`;
      } catch (err) { S().toast(LL('El código no corresponde a este archivo', 'The code does not match this file'), '#f2a0b6') }
    }
    if (e.target.id === 'thPrint') {
      let doc = $('printdoc'); if (!doc) { doc = document.createElement('div'); doc.id = 'printdoc'; document.body.appendChild(doc) }
      doc.innerHTML = $('thOut').querySelector('.shared').innerHTML; document.body.classList.add('printing');
      addEventListener('afterprint', () => document.body.classList.remove('printing'), { once: true }); try { print() } catch (err) { document.body.classList.remove('printing') }
    }
  });

  /* ---------- 4. Recordatorios en el calendario ---------- */
  XV.recordatorios = () => S().head(LL('Para no olvidarlo', 'So you don\'t forget'), LL('Recordatorios', 'Reminders'), `<span class="chip">${LL('En el calendario de tu teléfono', "In your phone's calendar")}</span>`, 'var(--d0)', '#c6a2f2', 33) +
    `<div class="body" style="--col:var(--c0)"><div class="card"><p>${LL('Elige la hora y toca <b>Añadir a mi calendario</b>. Tu teléfono te avisará cada día, aunque la app esté cerrada.', 'Choose the time and tap <b>Add to my calendar</b>. Your phone will remind you every day, even when the app is closed.')}</p>
    ${[['dia', LL('Registro del día', 'Daily check-in'), '09:00', LL('¿Cómo te sientes hoy? Registra tu emoción en Soy Tejido.', 'How do you feel today? Record your emotion in Soy Tejido.'), 'hoy'], ['noche', LL('Examen nocturno', 'Nightly examination'), '21:30', LL('Es hora de tu examen de conciencia en Soy Tejido.', 'Time for your examination of conscience in Soy Tejido.'), 'noche']]
      .map(([k, t, h, d, hash]) => `<div class="card" style="margin:12px 0"><h4>${t}</h4><label class="q" for="rt-${k}">${LL('Hora', 'Time')}</label><input type="time" id="rt-${k}" value="${h}" style="max-width:9em"><div class="row"><button class="btn fill" type="button" data-ics="${k}" data-t="${S().esc(t)}" data-d="${S().esc(d)}" data-h="${hash}">${LL('Añadir a mi calendario', 'Add to my calendar')}</button></div></div>`).join('')}
    <p class="note">${LL('Si tu teléfono pregunta con qué abrirlo, elige tu calendario y toca <b>Guardar</b>. Para quitar el aviso, bórralo desde el calendario.', 'If your phone asks what to open it with, choose your calendar and tap <b>Save</b>. To remove the reminder, delete it from the calendar.')}</p></div></div>`;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-ics]'); if (!b) return;
    const [hh, mm] = ($('rt-' + b.dataset.ics).value || '09:00').split(':'), d = new Date(), z = n => String(n).padStart(2, '0');
    const dt = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${hh}${mm}00`, uid = 'soytejido-' + b.dataset.ics + '-' + Date.now() + '@soytejido.github.io';
    const esc = s => s.replace(/[,;\\]/g, m => '\\' + m);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Soy Tejido//ES', 'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + dt, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      'SUMMARY:' + esc('Soy Tejido · ' + b.dataset.t), 'DESCRIPTION:' + esc(b.dataset.d + ' https://soytejido.github.io/#' + b.dataset.h), 'URL:https://soytejido.github.io/#' + b.dataset.h,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(b.dataset.t), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' }), name = 'soy-tejido-' + b.dataset.ics + '.ics';
    try { const f = new File([blob], name, { type: 'text/calendar' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return } } catch (err) { if (err && err.name === 'AbortError') return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000);
    window.XT.gc('recordatorio-' + b.dataset.ics, 'Creó un recordatorio');
  });

  /* ---------- 7. Voz del autor en las lecturas ---------- */
  document.addEventListener('st:ready', () => {
    if (window.LANG !== 'es') return;
    fetch('audio/voces.json').then(r => r.ok ? r.json() : {}).then(m => { Object.entries(m || {}).forEach(([id, f]) => { if (/^[a-z0-9-]+$/.test(id) && /^[a-z0-9-]+\.mp3$/.test(f)) S().VOZ[id] = 'audio/' + f }) }).catch(() => {});
  });

  window.XHOME.push(['recordatorios', LL('Recordatorios', 'Reminders'), 'var(--c0)'], ['compartir', LL('Compartir con mi terapeuta', 'Share with my therapist'), 'var(--c1)']);
})();
