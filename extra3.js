/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · retos de 7 días (#retos). Todo el contenido sale de la bitácora. Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const KEY = 'soytejido:retos';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } };
  const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)) } catch (e) {} };
  const RETOS = [
    { id: 'habitos', t: 'Siete hábitos, siete días', c: 'var(--c1)', dk: 'var(--d1)', lc: '#93a3ff', sub: 'Los hábitos para tu día a día de la Etapa 1, uno cada día.',
      d: [['Vivir en presencia (aquí y ahora)', 'Tres veces hoy, detente, respira y nombra dónde estás y qué haces.', 'respirar'],
        ['Respirar', 'Haz la respiración de 1 a 20 antes de empezar tu día.', 'respirar'],
        ['Observación constante', 'Registra en la rueda cómo te sientes, al menos dos veces hoy.', 'hoy'],
        ['Escucha permanente', 'Escucha a alguien sin interrumpir. Por la noche, escribe qué notaste en ti.', 'noche'],
        ['Evitar juicios y críticas', 'Lee «No juzgar» y observa cuántas veces juzgas hoy, sin juzgarte por ello.', 'no-juzgar'],
        ['Ser consciente de la intensidad y durabilidad de las emociones', 'Cuando registres una emoción, marca su intensidad y nota cuánto dura.', 'hoy'],
        ['No crear escenarios trágicos', 'Si aparece un momento de tensión, cuéntalo en su justa proporción. Cierra con la lectura «Menos drama».', 'menos-drama']] },
    { id: 'habilidades', t: 'Las cinco habilidades en una semana', c: 'var(--c0)', dk: 'var(--d0)', lc: '#c6a2f2', sub: 'Reconocer, comprender, etiquetar, expresar y regular, con sus ejercicios.',
      d: [['Las cinco habilidades', 'Lee la introducción a las habilidades emocionales.', 'habilidades'],
        ['Reconocer', 'Haz el ejercicio de la primera habilidad.', 'reconocer'],
        ['Comprender', '¿Qué sientes y por qué? Haz el ejercicio de la segunda habilidad.', 'comprender'],
        ['Etiquetar', 'Ponle nombre preciso a lo que sientes, con sus matices.', 'etiquetar'],
        ['Expresar', 'Exprésalo primero a ti; luego, cuando sea propicio, a los demás.', 'expresar'],
        ['Regular', 'Regúlate para alcanzar tus objetivos.', 'regular'],
        ['Deja tu registro', 'Escucha «Hoy te recuerdo» y haz tu examen nocturno.', 'hoy-te-recuerdo']] },
    { id: 'sentir', t: 'Una semana para permitirme sentir', c: 'var(--c2)', dk: 'var(--d2)', lc: '#ff7a9c', sub: 'El Apartado 2: los obstáculos y el permiso para sentir.',
      d: [['Obstáculos para sentir', 'Lee y reconoce cuáles son los tuyos.', 'obstaculos'],
        ['Mi comportamiento emocional', 'Identifica cómo reaccionas cuando aparece una emoción.', 'comportamiento'],
        ['Basurero emocional', 'Tira a la papelera las frases que te repites.', 'basurero'],
        ['Estar ahí', 'Lee despacio. Quédate un momento con lo que sientas.', 'estar-ahi'],
        ['Características de las emociones', 'Describe una emoción que te visite seguido.', 'caracteristicas'],
        ['¿Cómo te sientes?', 'Escribe tu registro del día.', 'como-te-sientes'],
        ['Escribe y quema', 'Escribe sin mirar y deja que se queme. Cierra con «Ante el abismo».', 'escribe-y-quema']] },
    { id: 'biografia', t: 'Siete pasos hacia mi biografía', c: 'var(--c3)', dk: 'var(--d3)', lc: '#f0c24a', sub: 'El Apartado 3, paso a paso, hasta empezar a escribir.',
      d: [['Claridades', 'Lee los pasos para construir tu biografía.', 'claridades'],
        ['De dónde vengo yo', 'Escribe sobre tus orígenes.', 'de-donde-vengo'],
        ['Reconociendo mis heridas', 'Llena una ficha, sin prisa. Si te pesa, respira y para.', 'heridas'],
        ['Reconociendo mi Bien-SER', 'Nombra lo que te sostiene.', 'bien-ser'],
        ['Reconociendo mi actuar', 'Mira cómo actúas a partir de lo vivido.', 'mi-actuar'],
        ['Mi línea de vida', 'Mira tu historia completa y sus efectos dominó.', 'linea'],
        ['Días de días', 'Lee «Días de días» y escribe el primer capítulo.', 'mi-biografia']] }];
  const dayIdx = st => { if (!st) return 0; const [y, m, d] = st.split('-').map(Number); const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / 864e5); return Math.max(0, Math.min(6, n)) };
  let open = null;
  XV.retos = () => {
    const st = S(), esc = st.esc, o = load();
    const r = open && RETOS.find(x => x.id === open);
    if (!r) return st.head('Contenido para cada semana', 'Retos de 7 días', '<span class="chip">Un paso al día</span>', 'var(--d0)', '#c6a2f2', 88) +
      `<div class="body" style="--col:var(--c0)">${RETOS.map(x => { const dn = ((o.done || {})[x.id] || []).length, act = (o.act || {})[x.id];
        return `<button type="button" class="card" data-reto="${x.id}" style="display:block;width:100%;text-align:left;border:1px solid var(--line);border-left:6px solid ${x.c};cursor:pointer;color:inherit;font:inherit"><h4 style="margin:0 0 4px">${esc(x.t)}</h4><p class="note" style="margin:0">${esc(x.sub)}</p><p style="margin:8px 0 0;font-weight:700">${dn === 7 ? 'Completado' : act ? `Día ${dayIdx(act) + 1} · ${dn} de 7 hechos` : 'Empezar'}</p></button>` }).join('')}
      <p class="note">Los retos te guían por los ejercicios de la bitácora, uno por día. Puedes avanzar a tu ritmo.</p></div>`;
    const act = (o.act || {})[r.id], dn = (o.done || {})[r.id] || [], today = act ? dayIdx(act) : -1;
    return st.head('Reto de 7 días', esc(r.t), `<span class="chip">${dn.length} de 7</span>`, r.dk, r.lc, 90) +
      `<div class="body" style="--col:${r.c}"><div class="row" style="margin-top:12px"><button class="btn" type="button" data-reto="">← Todos los retos</button></div>
      ${act ? '' : `<div class="card"><p>${esc(r.sub)}</p><button class="btn fill" type="button" data-start="${r.id}">Empezar hoy</button></div>`}
      <ol class="steps" style="list-style:none;padding:0">${r.d.map(([t, x, h], i) => `<li class="card" style="${i === today ? 'border:2px solid ' + r.c : ''}"><small style="font-weight:700;color:var(--soft)">Día ${i + 1}${i === today ? ' · hoy' : ''}</small><h4 style="margin:2px 0 4px">${esc(t)}</h4><p style="margin:0 0 10px">${esc(x)}</p>
        <div class="row"><a class="btn" href="#${h}" style="display:inline-flex;align-items:center;text-decoration:none">Ir al ejercicio</a><div class="chips" style="margin:0"><label><input type="checkbox" data-rd="${r.id}|${i}" ${dn.includes(i) ? 'checked' : ''}>Hecho</label></div></div></li>`).join('')}</ol></div>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-reto]'); if (b && location.hash === '#retos') { open = b.dataset.reto || null; S().show(); return }
    const s = e.target.closest('[data-start]'); if (s) { const o = load(); (o.act = o.act || {})[s.dataset.start] = S().today(); save(o); window.XT && XT.gc('reto-' + s.dataset.start, 'Empezó un reto'); S().show() }
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.rd) return;
    const [id, i] = t.dataset.rd.split('|'), o = load(); o.done = o.done || {}; let L = o.done[id] || [];
    L = t.checked ? [...new Set([...L, +i])] : L.filter(x => x !== +i); o.done[id] = L;
    if (!(o.act || {})[id]) (o.act = o.act || {})[id] = S().today();
    save(o); S().buzz(10);
    if (L.length === 7) { S().toast('¡Completaste el reto! Un hilo más en tu tejido.', '#f0c24a'); window.XT && XT.gc('reto-completo-' + id, 'Completó un reto') }
    S().show();
  });
  window.XHOME.push(['retos', 'Retos de 7 días', 'var(--c2)']);
})();
