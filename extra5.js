/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · Etapa 4: mi biografía por capítulos (#biografia) y su PDF. Los capítulos son actividades del guion principal (bio-*). Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const $ = id => document.getElementById(id);
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const CH = ['bio-portada', 'bio-prologo', 'bio-origenes', 'bio-capitulos', 'bio-abismos', 'bio-final', 'bio-carta'];
  const acts = () => CH.map(id => S().A.find(a => a.id === id)).filter(Boolean);
  const data = id => S().D[id] || {};
  const vt = v => Array.isArray(v) ? v.filter(Boolean).join(', ') : String(v ?? '').trim();
  const CLOSING = () => [
    LL('Tu biografía emocional no termina el día que escribes la última página. Es una historia viva, que seguirá tejiéndose con cada día que vivas, con cada emoción que te permitas sentir y con cada herida que decidas sanar.',
      'Your emotional biography does not end the day you write the last page. It is a living story that will keep weaving itself with every day you live, every emotion you allow yourself to feel and every wound you decide to heal.',
      'Sua biografia emocional não termina no dia em que você escreve a última página. É uma história viva, que continuará sendo tecida a cada dia que você viver, a cada emoção que se permitir sentir e a cada ferida que decidir curar.'),
    LL('Vuelve a ella cuando lo necesites. Léela en los días difíciles, para recordar todo lo que has atravesado, y en los días buenos, para agradecer el camino. Y cuando sientas que un capítulo ya no te representa, escribe uno nuevo.',
      'Come back to it whenever you need to. Read it on hard days, to remember everything you have been through, and on good days, to be grateful for the path. And when you feel a chapter no longer represents you, write a new one.',
      'Volte a ela quando precisar. Leia-a nos dias difíceis, para lembrar tudo o que você atravessou, e nos dias bons, para agradecer o caminho. E quando sentir que um capítulo já não representa você, escreva um novo.'),
    LL('Porque somos tejido, tejido construido por diferentes manos a través de la historia. Y la aguja, hoy, está en las tuyas.',
      'Because we are woven, a fabric made by many hands throughout history. And the needle, today, is in yours.',
      'Porque somos tecido, tecido construído por diferentes mãos ao longo da história. E a agulha, hoje, está nas suas.')];

  function strip(st, list) {
    const W = 320, H = 96, gap = W / list.length, tw = gap * .5;
    let o = '';
    for (let r = 0; r < 6; r++) o += `<rect x="0" y="${r * 16 + 4}" width="${W}" height="9" rx="4.5" fill="#fff" opacity=".08"/>`;
    list.forEach((a, i) => {
      const x = i * gap + (gap - tw) / 2, d = st.done(a), p = !d && st.filled(st.D[a.id]);
      o += `<a href="#${a.id}" aria-label="${st.esc(a.title)}"><rect x="${x}" y="0" width="${tw}" height="${H}" rx="${tw / 2}" fill="${d ? '#f0c24a' : p ? 'rgba(240,194,74,.45)' : 'rgba(255,255,255,.16)'}"/>`;
      for (let r = i % 2; r < 6; r += 2) o += `<rect x="${x - 1.5}" y="${r * 16 + 4}" width="${tw + 3}" height="9" rx="4" fill="#3a2f66"/>`;
      o += '</a>';
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="biostrip" role="group" aria-label="${LL('Un hilo por capítulo', 'One thread per chapter', 'Um fio por capítulo')}">${o}</svg>`;
  }

  XV.biografia = () => {
    const st = S(), esc = st.esc, list = acts(), n = list.filter(st.done).length, all = n === list.length;
    const status = a => st.done(a) ? LL('Cerrado · hilo tejido', 'Closed · thread woven', 'Fechado · fio tecido') : st.filled(st.D[a.id]) ? LL('En proceso', 'In progress', 'Em andamento') : LL('Sin empezar', 'Not started', 'Não iniciado');
    const caps = (data('bio-capitulos').caps || []).filter(c => vt(c.t) || vt(c.x)).length;
    return st.head(LL('Apartado 3 · Etapa 4 · Tejiendo mis capítulos', 'Section 3 · Stage 4 · Weaving my chapters', 'Seção 3 · Etapa 4 · Tecendo meus capítulos'), LL('Mi biografía por capítulos', 'My biography in chapters', 'Minha biografia em capítulos'),
      `<span class="chip">${LL(`${n} de ${list.length} capítulos cerrados`, `${n} of ${list.length} chapters closed`, `${n} de ${list.length} capítulos fechados`)}</span>`, 'var(--d3)', '#f0c24a', 104) +
      `<div class="body" style="--col:var(--c3)">
      <div class="card biohub"><div class="biofig">${strip(st, list)}</div><p class="note">${LL('Cada capítulo que cierras teje un hilo. Tu biografía queda completa cuando cierras todos.', 'Each chapter you close weaves a thread. Your biography is complete when you close them all.', 'Cada capítulo que você fecha tece um fio. Sua biografia fica completa quando você fecha todos.')}</p>
      <p><a href="#bio-indicaciones">${LL('Leer las indicaciones antes de empezar', 'Read the guidance before you start', 'Ler as orientações antes de começar')}</a></p></div>
      <ol class="biolist">${list.map((a, i) => `<li><a class="card${st.done(a) ? ' on' : ''}" href="#${a.id}"><span class="bnum">${i + 1}</span><span><b>${esc(a.title)}</b><small>${status(a)}${a.id === 'bio-capitulos' && caps ? ' · ' + LL(`${caps} ${caps === 1 ? 'capítulo escrito' : 'capítulos escritos'}`, `${caps} ${caps === 1 ? 'chapter written' : 'chapters written'}`, `${caps} ${caps === 1 ? 'capítulo escrito' : 'capítulos escritos'}`) : ''}</small></span></a></li>`).join('')}</ol>
      ${all ? `<div class="card bioend"><h4>${LL('Tu biografía está completa', 'Your biography is complete', 'Sua biografia está completa')}</h4>${CLOSING().map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
      <div class="card"><h4>${LL('Tu biografía en PDF', 'Your biography as a PDF', 'Sua biografia em PDF')}</h4>
      <p>${LL('Con portada, dedicatoria, cada capítulo y un cierre. Incluye todo lo que hayas escrito, aunque no hayas cerrado todos los capítulos.', 'With a cover, dedication, each chapter and a closing page. It includes everything you have written, even if you have not closed every chapter.', 'Com capa, dedicatória, cada capítulo e um encerramento. Inclui tudo o que você escreveu, mesmo que não tenha fechado todos os capítulos.')}</p>
      <div class="row"><button class="btn fill" type="button" id="bioPdf">${LL('Descargar mi biografía en PDF', 'Download my biography as a PDF', 'Baixar minha biografia em PDF')}</button></div>
      <p class="note">${LL('En la ventana que se abre, elige <b>Guardar como PDF</b> en el destino de la impresora. Es tu historia: guárdala en un lugar seguro y compártela solo con quien tú decidas.', 'In the window that opens, choose <b>Save as PDF</b> as the printer destination. It is your story: keep it somewhere safe and share it only with whomever you choose.', 'Na janela que se abre, escolha <b>Salvar como PDF</b> no destino da impressora. É a sua história: guarde-a em um lugar seguro e compartilhe-a só com quem você decidir.')}</p></div>
      <p class="note">${LL('Todo lo que escribes aquí vive solo en este teléfono.', 'Everything you write here lives only on this phone.', 'Tudo o que você escreve aqui fica só neste telefone.')}</p></div>`;
  };

  /* ---------- PDF de la biografía ---------- */
  function buildBook() {
    const st = S(), esc = st.esc;
    const para = s => String(s || '').trim().split(/\n\s*\n/).filter(x => x.trim()).map(x => `<p data-user>${esc(x.trim()).replace(/\n/g, '<br>')}</p>`).join('');
    const part = (label, v) => vt(v) ? `<p class="pq">${esc(label)}</p>${para(vt(v))}` : '';
    const sec = (kick, title, inner) => inner ? `<section class="bk-ch"><p class="pk">${esc(kick)}</p><h2>${title}</h2>${inner}</section>` : '';
    const po = data('bio-portada'), pr = data('bio-prologo'), og = data('bio-origenes'), cp = data('bio-capitulos'), ab = data('bio-abismos'), fi = data('bio-final'), ca = data('bio-carta');
    let h = '';
    const titulo = vt(po.titulo) || LL('Mi biografía emocional', 'My emotional biography', 'Minha biografia emocional');
    const fecha = vt(po.fecha) || new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    h += `<section class="bk-cover"><svg width="56" height="56" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 1l12 12-12 12L1 13z" fill="#3346a8"/><path d="M13 7l6 6-6 6-6-6z" fill="#c4234f"/><circle cx="13" cy="13" r="2.4" fill="#b07800"/></svg>
      <h1 data-user>${esc(titulo)}</h1>${vt(po.nombre) ? `<p class="bk-name" data-user>${esc(vt(po.nombre))}</p>` : ''}<p data-user>${esc(fecha)}</p>
      <p class="bk-sub">${LL('Biografía emocional · Soy Tejido', 'Emotional biography · Soy Tejido', 'Biografia emocional · Soy Tejido')}</p><p class="conf">${LL('Documento personal y confidencial.', 'Personal and confidential document.', 'Documento pessoal e confidencial.')}</p></section>`;
    if (vt(po.dedicatoria)) h += `<section class="bk-ded">${para(po.dedicatoria)}</section>`;
    h += sec(LL('Prólogo', 'Prologue', 'Prólogo'), LL('¿Quién soy hoy?', 'Who am I today?', 'Quem sou eu hoje?'), para(pr.x));
    h += sec(LL('Capítulo 1', 'Chapter 1', 'Capítulo 1'), LL('De dónde vengo yo', 'Where I come from', 'De onde eu venho'), para(og.x));
    let k = 1;
    (cp.caps || []).forEach(c => {
      const inner = (vt(c.cuando) ? `<p class="bk-when" data-user>${esc(vt(c.cuando))}</p>` : '') +
        part(LL('Lo que pasó', 'What happened', 'O que aconteceu'), c.paso) + part(LL('Mi Momento de Verdad', 'My Moment of Truth', 'Meu Momento de Verdade'), c.verdad) +
        part(LL('Lo que sentí', 'What I felt', 'O que senti'), c.senti) + part(LL('Lo que hice o dejé de hacer', 'What I did or did not do', 'O que fiz ou deixei de fazer'), c.hice) +
        part(LL('Lo que hoy me queda', 'What stays with me today', 'O que hoje me resta'), c.queda) + (vt(c.x) ? `<div class="bk-story">${para(c.x)}</div>` : '');
      if (!vt(c.t) && !inner) return;
      k++;
      h += sec(LL(`Capítulo ${k}`, `Chapter ${k}`, `Capítulo ${k}`), vt(c.t) ? `<span data-user>${esc(vt(c.t))}</span>` : LL('Capítulo sin nombre', 'Untitled chapter', 'Capítulo sem nome'), inner || ' ');
    });
    h += sec(LL('Capítulo de los abismos', 'Chapter of the abysses', 'Capítulo dos abismos'), LL('Ante el abismo', 'Before the abyss', 'Diante do abismo'),
      part(LL('Los momentos en que estuve ante el abismo', 'The moments when I stood before the abyss', 'Os momentos em que estive diante do abismo'), ab.momentos) +
      part(LL('Lo que me llevó a ellos', 'What led me to them', 'O que me levou a eles'), ab.llevo) + part(LL('Lo que me sacó de ahí', 'What got me out', 'O que me tirou de lá'), ab.saco) +
      (vt(ab.x) ? `<div class="bk-story">${para(ab.x)}</div>` : ''));
    h += sec(LL('Capítulo final', 'Final chapter', 'Capítulo final'), LL('Lo que suelto y lo que elijo', 'What I let go and what I choose', 'O que solto e o que escolho'),
      part(LL('Lo que ya entregué a la hoguera', 'What I have already given to the fire', 'O que já entreguei à fogueira'), fi.suelto) +
      part(LL('Lo que decido dejar de cargar', 'What I decide to stop carrying', 'O que decido deixar de carregar'), fi.cargar) + part(LL('Lo que elijo cultivar desde hoy', 'What I choose to cultivate from today', 'O que escolho cultivar a partir de hoje'), fi.elijo) +
      (vt(fi.x) ? `<div class="bk-story">${para(fi.x)}</div>` : ''));
    h += sec(LL('Carta', 'Letter', 'Carta'), LL('A mí mismo, a mí misma', 'To myself', 'Para mim mesmo, para mim mesma'), vt(ca.x) ? `<div class="bk-letter">${para(ca.x)}</div>` : '');
    h += `<section class="bk-end">${CLOSING().map(x => `<p>${esc(x)}</p>`).join('')}<p class="bk-soy">${LL('Soy tejido, tejido construido por diferentes manos a través de la historia.', 'I am woven, a fabric made by many hands throughout history.', 'Sou tecido, tecido construído por diferentes mãos ao longo da história.')}</p></section>`;
    return h;
  }

  document.addEventListener('click', e => {
    if (e.target.id !== 'bioPdf') return;
    const st = S();
    const written = CH.some(id => st.filled(st.D[id]));
    if (!written) { st.toast(LL('Escribe al menos un capítulo primero', 'Write at least one chapter first', 'Escreva pelo menos um capítulo primeiro')); return }
    let doc = $('printdoc'); if (!doc) { doc = document.createElement('div'); doc.id = 'printdoc'; document.body.appendChild(doc) }
    doc.innerHTML = buildBook(); doc.classList.add('book');
    document.body.classList.add('printing');
    window.XT && XT.gc('biografia-pdf', 'Descargó su biografía en PDF');
    const done = () => { document.body.classList.remove('printing'); doc.classList.remove('book') };
    addEventListener('afterprint', done, { once: true });
    try { window.print() } catch (err) { done(); st.toast(LL('Este teléfono no permite imprimir desde aquí', 'This phone does not allow printing from here', 'Este telefone não permite imprimir daqui'), '#ff7a9c') }
  });

  window.XBIO = { buildBook, CH };
  window.XHOME.push(['biografia', LL('Mi biografía por capítulos', 'My biography in chapters', 'Minha biografia em capítulos'), 'var(--c3)']);
})();
