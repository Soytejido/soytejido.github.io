/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · Dejar ir (#dejarir): ejercicio guiado, una pantalla por paso, para sentir una emoción sin pelear con ella y dejar que se afloje.
   Inspirado en la idea de "soltar" de David R. Hawkins; todos los textos son propios de Soy Tejido (no copia el libro ni es un método oficial).
   Un hilo enredado acompaña cada paso y se va soltando según la intensidad que la persona marca.
   Datos en D.dejarir = {list:[{t:'AAAA-MM-DD HH:MM', e:'Emoción'|'', b:['Pecho'], i0:1-5, i1:0-5, r:rondas, n:'nota'}]} ('soytejido:dejarir', entra en las copias).
   Se carga antes del guion principal. */
window.XV = window.XV || {};
window.XHOME = window.XHOME || [];
(function () {
  const S = () => window.ST;
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const TT = s => (window.T && window.T(s)) || s;
  const ID = 'dejarir';
  const list = () => { const D = S().D; D[ID] = D[ID] || {}; D[ID].list = D[ID].list || []; return D[ID].list };
  const BODY = ['Cabeza', 'Garganta', 'Pecho', 'Estómago', 'Espalda', 'Hombros', 'Manos', 'Piernas', 'Todo el cuerpo'];
  const INTL = () => [LL('Muy leve', 'Very mild', 'Muito leve'), LL('Leve', 'Mild', 'Leve'), LL('Media', 'Medium', 'Média'), LL('Fuerte', 'Strong', 'Forte'), LL('Muy fuerte', 'Very strong', 'Muito forte')];
  const SECS = 75; // duración del paso «Deja que se vaya»
  const fresh = () => ({ s: 0, e: '', h: '', b: [], i0: 3, i1: null, r: 1, n: '', amp: 1 });
  let st = fresh(), timer = null, raf = null, t0 = 0, ampFrom = 1, ampTo = 1;

  /* ---------- pasos (textos propios) ---------- */
  const STEPS = [
    { k: 'llega' }, { k: 'nombra', p: 1 }, { k: 'cuerpo', p: 1 }, { k: 'permite', p: 2 }, { k: 'sinmiedo', p: 3 }, { k: 'historia', p: 4 }, { k: 'suelta', p: 5 }, { k: 'revisa' }, { k: 'cierre' }
  ];
  // la técnica «cómo se suelta un sentimiento», en 5 pasos (idea del libro, palabras propias)
  const TEC = () => [
    [LL('Notarlo', 'Notice it', 'Perceber'), LL('Reconoce qué sientes y dónde, aquí y ahora.', 'Recognize what you feel and where, here and now.', 'Reconheça o que sente e onde, aqui e agora.')],
    [LL('Dejar que esté', 'Let it be', 'Deixar que esteja'), LL('Sin pelear con él, juzgarlo ni querer cambiarlo.', 'Without fighting it, judging it or trying to change it.', 'Sem brigar com ele, julgá-lo nem querer mudá-lo.')],
    [LL('Sin miedo ni culpa', 'No fear or guilt', 'Sem medo nem culpa'), LL('Suelta primero el miedo o la culpa por estar sintiéndolo.', 'First let go of the fear or guilt about feeling it.', 'Solte primeiro o medo ou a culpa por estar sentindo.')],
    [LL('Dejar los pensamientos', 'Set thoughts aside', 'Deixar os pensamentos'), LL('No sigas la historia; quédate con la sensación en sí.', 'Do not follow the story; stay with the sensation itself.', 'Não siga a história; fique com a sensação em si.')],
    [LL('Quedarte hasta que pase', 'Stay until it passes', 'Ficar até passar'), LL('Su energía se gasta sola si no la sostienes ni la empujas.', 'Its energy wears out on its own if you neither hold it nor push it.', 'Sua energia se gasta sozinha se você não a segura nem a empurra.')]
  ];
  const WAVE = () => [
    LL('Siente la energía de la emoción, sin ponerle palabras.', 'Feel the energy of the emotion, without putting words to it.', 'Sinta a energia da emoção, sem colocar palavras.'),
    LL('Si quiere crecer, déjala crecer. No pasa nada.', 'If it wants to grow, let it grow. It is all right.', 'Se ela quiser crescer, deixe crescer. Está tudo bem.'),
    LL('Es como una ola: sube, llega arriba y baja sola.', 'It is like a wave: it rises, peaks and falls on its own.', 'É como uma onda: sobe, chega ao topo e desce sozinha.'),
    LL('No la empujes. Solo deja que se vaya gastando.', 'Do not push it. Just let it wear itself out.', 'Não a empurre. Apenas deixe que ela vá se gastando.'),
    LL('Si te vas a un pensamiento, vuelve al cuerpo, sin regañarte.', 'If you drift into a thought, come back to the body, without scolding yourself.', 'Se você for para um pensamento, volte ao corpo, sem se repreender.'),
    LL('Tú no eres la emoción: eres quien la mira pasar.', 'You are not the emotion: you are the one watching it pass.', 'Você não é a emoção: é quem a observa passar.')
  ];
  // las emociones del Mapa de la Conciencia de Hawkins (sin números), cada una con una pista en palabras propias.
  // k = clave guardada, e = emoción de la app (color y patrones), c = color si no hay emoción de la app, up = «lo que se abre»
  const HW = () => [
    { k: 'Vergüenza', e: 'Vergüenza', n: LL('Vergüenza', 'Shame', 'Vergonha'), h: LL('La vergüenza se aprende; no dice quién eres. Mírate con la inocencia de alguien a quien nadie le enseñó otra cosa.', 'Shame is learned; it does not say who you are. Look at yourself with the innocence of someone nobody taught any differently.', 'A vergonha se aprende; não diz quem você é. Olhe para si com a inocência de alguém a quem ninguém ensinou outra coisa.') },
    { k: 'Culpa', e: 'Vergüenza', n: LL('Culpa', 'Guilt', 'Culpa'), h: LL('La culpa casi siempre exagera. Cada «debería» que aparezca, suéltalo como lo que es: algo que te enseñaron. ¿Y si te cuidaras por cariño y no por castigo?', 'Guilt nearly always exaggerates. Each “should” that shows up, let it go as what it is: something you were taught. What if you looked after yourself out of love, not punishment?', 'A culpa quase sempre exagera. Cada “deveria” que aparecer, solte como o que é: algo que te ensinaram. E se você se cuidasse por carinho e não por castigo?') },
    { k: 'Apatía', e: 'Tristeza', n: LL('Apatía', 'Apathy', 'Apatia'), h: LL('Si aparece «no puedo», pregúntate con suavidad: ¿no puedo, o no quiero ahora? La apatía también es una forma de pedir ayuda, y está bien buscarla.', 'If “I can’t” shows up, gently ask: can’t I, or don’t I want to right now? Apathy is also a way of asking for help, and it is okay to look for it.', 'Se aparecer “não consigo”, pergunte com suavidade: não consigo, ou não quero agora? A apatia também é uma forma de pedir ajuda, e está tudo bem buscá-la.') },
    { k: 'Pena', e: 'Tristeza', n: LL('Pena', 'Grief', 'Pesar'), h: LL('La pena llega en olas. Si no la frenas, cada ola pasa, a veces en 10 o 20 minutos, y la siguiente llega más suave.', 'Grief comes in waves. If you do not hold it back, each wave passes, sometimes in 10 or 20 minutes, and the next one comes softer.', 'O pesar chega em ondas. Se você não o segura, cada onda passa, às vezes em 10 ou 20 minutos, e a próxima chega mais suave.') },
    { k: 'Miedo', e: 'Miedo', n: LL('Miedo', 'Fear', 'Medo'), h: LL('Suelta primero el miedo a sentir miedo. Si te atreves, mira de frente lo peor que imaginas y deja ir también eso.', 'First let go of being afraid of the fear. If you dare, look straight at the worst you imagine and let that go too.', 'Solte primeiro o medo de sentir medo. Se tiver coragem, olhe de frente o pior que imagina e deixe isso ir também.') },
    { k: 'Deseo', e: '', w: 'Miedo', n: LL('Deseo', 'Desire', 'Desejo'), h: LL('Pregúntate «¿para qué lo quiero?» una y otra vez, hasta llegar al sentimiento de fondo. Puedes seguir queriéndolo sin necesitarlo para estar bien.', 'Ask yourself “what do I want it for?” again and again, until you reach the feeling underneath. You can keep wanting it without needing it to be okay.', 'Pergunte-se “para que eu quero isso?” de novo e de novo, até chegar ao sentimento de fundo. Você pode continuar querendo sem precisar disso para ficar bem.') },
    { k: 'Ira', e: 'Rabia', n: LL('Ira', 'Anger', 'Raiva'), h: LL('Prueba a soltar las ganas de tener la razón. Esa fuerza, ya más tranquila, puede servirte después para algo útil.', 'Try letting go of the need to be right. That strength, once calmer, can later serve you for something useful.', 'Experimente soltar a vontade de ter razão. Essa força, já mais calma, pode servir depois para algo útil.') },
    { k: 'Orgullo', e: '', w: 'Alegría', n: LL('Orgullo', 'Pride', 'Orgulho'), h: LL('Nota si necesitas tener la razón o ser especial. Cambia «mi opinión» por «una opinión» y deja que la gratitud ocupe ese lugar.', 'Notice if you need to be right or to be special. Swap “my opinion” for “an opinion” and let gratitude take that place.', 'Perceba se você precisa ter razão ou ser especial. Troque “minha opinião” por “uma opinião” e deixe a gratidão ocupar esse lugar.') },
    { k: 'Coraje', e: 'Alegría', up: 1, n: LL('Coraje', 'Courage', 'Coragem'), h: LL('Mirar lo que sientes ya pide coraje. Cuando todo va bien, no dejes la práctica: es cuando más fácil se olvida.', 'Looking at what you feel already takes courage. When things go well, do not drop the practice: that is when it is easiest to forget.', 'Olhar o que você sente já pede coragem. Quando tudo vai bem, não deixe a prática: é quando mais fácil se esquece.') },
    { k: 'Neutralidad', e: 'Calma', up: 1, n: LL('Neutralidad', 'Neutrality', 'Neutralidade'), h: LL('Las cosas pasan y no te arrastran. Disfruta esa calma sin aferrarte a ella: también va y viene.', 'Things happen and do not drag you along. Enjoy that calm without clinging to it: it also comes and goes.', 'As coisas acontecem e não te arrastam. Aproveite essa calma sem se agarrar a ela: ela também vai e vem.') },
    { k: 'Voluntad', e: 'Alegría', up: 1, n: LL('Buena voluntad', 'Willingness', 'Boa vontade'), s: LL('Voluntad', 'Willingness', 'Vontade'), h: LL('Haces las cosas por gusto y no por obligación. Deja que esa intención te guíe aunque el ánimo cambie.', 'You do things because you want to, not because you must. Let that intention guide you even when your mood shifts.', 'Você faz as coisas por gosto e não por obrigação. Deixe essa intenção te guiar mesmo quando o ânimo mudar.') },
    { k: 'Aceptación', e: 'Calma', up: 1, n: LL('Aceptación', 'Acceptance', 'Aceitação'), h: LL('No hace falta culpar a nadie. Cada persona hace lo mejor que puede con lo que sabe, y tú también.', 'There is no need to blame anyone. Everyone does the best they can with what they know, and so do you.', 'Não é preciso culpar ninguém. Cada pessoa faz o melhor que pode com o que sabe, e você também.') },
    { k: 'Razón', e: '', w: 'Calma', up: 1, n: LL('Claridad mental', 'Reason', 'Clareza mental'), s: LL('Razón', 'Reason', 'Razão'), h: LL('Pensar con claridad ayuda. Cuida que el pensar no tape el sentir: vuelve un momento al cuerpo.', 'Thinking clearly helps. Make sure thinking does not cover up feeling: come back to your body for a moment.', 'Pensar com clareza ajuda. Cuide para que o pensar não cubra o sentir: volte um momento ao corpo.') },
    { k: 'Amor', e: 'Amor', up: 1, n: LL('Amor', 'Love', 'Amor'), h: LL('Deja que este cariño se extienda, empezando por ti. No hace falta retenerlo: lo que das, vuelve.', 'Let this warmth spread, starting with yourself. No need to hold on to it: what you give comes back.', 'Deixe esse carinho se espalhar, começando por você. Não é preciso retê-lo: o que você dá, volta.') },
    { k: 'Alegría', e: 'Alegría', up: 1, n: LL('Alegría', 'Joy', 'Alegria'), h: LL('Recíbela con gratitud. Hasta lo bonito se disfruta más cuando no lo agarras.', 'Receive it with gratitude. Even beautiful things are enjoyed more when you do not grab them.', 'Receba com gratidão. Até o que é bonito se aproveita mais quando você não o agarra.') },
    { k: 'Paz', e: 'Calma', up: 1, n: LL('Paz', 'Peace', 'Paz'), h: LL('Quédate en este silencio. Ahora no hay nada que arreglar.', 'Stay in this silence. There is nothing to fix right now.', 'Fique neste silêncio. Agora não há nada para consertar.') }
  ];
  const HWof = k => HW().find(x => x.k === k);
  // también en «¿Cómo te sientes hoy?»: w = emoción de la rueda que se marca al elegirla
  window.XHW = () => HW().map(x => ({ ...x, w: x.w || x.e }));
  window.XHWN = ck => { const w = XHW().find(x => x.w === ck.e && (ck.w || []).includes(x.k)); return w ? S().esc(w.n) : '' }; // nombre de Hawkins elegido
  // la rueda de «¿Cómo te sientes hoy?» con las emociones de Hawkins: abajo lo que pesa, arriba lo que se abre.
  // Cada porción se pinta con el color de la emoción de la rueda más cercana (paleta de la app); al tocarla se guarda
  // e = esa emoción (patrones, colores, PDF) y w = [clave de Hawkins].
  const LIGHT = ['Alegría', 'Calma', 'Amor', 'Sorpresa'];
  window.XWHEEL = ck => {
    const esc = S().esc, all = XHW(), n = all.length, C = 150, R = 146, r = 50;
    const cur = all.find(x => ck.e === x.w && (ck.w || []).includes(x.k));
    const P = (rad, a) => [(C + rad * Math.cos(a)).toFixed(1), (C + rad * Math.sin(a)).toFixed(1)];
    let o = '', prev = '';
    all.forEach((x, i) => {
      const a0 = i / n * 2 * Math.PI + .012, a1 = (i + 1) / n * 2 * Math.PI - .012, am = (a0 + a1) / 2;
      const [x0, y0] = P(R, a0), [x1, y1] = P(R, a1), [x2, y2] = P(r, a1), [x3, y3] = P(r, a0), [tx, ty] = P((R + r) / 2 + 2, am);
      const sel = cur && cur.k === x.k, dim = cur && !sel, base = S().ECOL[x.w] || '#9a8fb3';
      const fill = prev === x.w ? `color-mix(in srgb,${base} 78%,#fff)` : base; prev = x.w; // la segunda del mismo color, un poco más clara
      let deg = am * 180 / Math.PI; if (deg > 90 && deg < 270) deg -= 180; // texto siempre legible
      const off = sel ? `transform="translate(${(7 * Math.cos(am)).toFixed(1)} ${(7 * Math.sin(am)).toFixed(1)})"` : '';
      const lbl = x.s || x.n;
      o += `<g ${off}><path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 0 0 ${x3} ${y3}Z" style="fill:${fill}" data-hw="${esc(x.k)}" class="${dim ? 'dim' : ''}" role="button" tabindex="0" aria-label="${esc(x.n)}" aria-pressed="${!!sel}"/><text x="${tx}" y="${ty}" transform="rotate(${deg.toFixed(1)} ${tx} ${ty})" text-anchor="middle" dominant-baseline="middle" class="hwt ${dim ? 'dim' : LIGHT.includes(x.w) ? 'lt' : ''}">${esc(lbl)}</text></g>`;
    });
    const mid = cur ? `<text x="${C}" y="${C}" text-anchor="middle" dominant-baseline="middle" class="hwc0">${esc(cur.s || cur.n)}</text>`
      : `<text x="${C}" y="${C - 8}" text-anchor="middle" class="hwc1">${LL('¿Qué', 'What do', 'O que')}</text><text x="${C}" y="${C + 12}" text-anchor="middle" class="hwc1">${LL('sientes?', 'you feel?', 'você sente?')}</text>`;
    o += `<circle cx="${C}" cy="${C}" r="${r - 6}" fill="var(--card)"/>${mid}`;
    return `<svg class="wheel hwheel" viewBox="0 0 300 300" role="group" aria-label="${esc(LL('Emociones de Hawkins', 'Hawkins’ emotions', 'Emoções de Hawkins'))}">${o}</svg>`;
  };
  // debajo de la rueda: la pista de la emoción elegida y, si pesa, el acceso a Dejar ir
  window.XHOY = ck => {
    const esc = S().esc, cur = XHW().find(x => ck.e === x.w && (ck.w || []).includes(x.k));
    if (!cur) return '';
    return `<div class="card hwbox"><p class="slhint" style="--slm:${COLOF({ h: cur.k })}"><b>${esc(cur.n)}</b>${cur.h}</p>
      ${!cur.up ? `<a class="btn" href="#${ID}" data-hwgo="${esc(cur.k)}">${LL('Dejar ir', 'Let go', 'Deixar ir')} ›</a>` : ''}</div>`;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-hwgo]'); if (!a) return;
    const w = HWof(a.dataset.hwgo); try { sessionStorage.setItem('soytejido-soltar-e', w ? (w.e || '') : ''); sessionStorage.setItem('soytejido-soltar-h', a.dataset.hwgo) } catch (x) {}
    st = fresh();
  });
  const FROM = { Miedo: 'Miedo', Tristeza: 'Pena', Rabia: 'Ira', 'Vergüenza': 'Vergüenza' }; // desde «Sentir hoy»
  // nombre visible de un registro: la emoción de Hawkins si la hay, si no la de la app (registros antiguos)
  const NAME = x => { const w = x.h && HWof(x.h); return w ? w.n : x.e ? TT(x.e) : '' };
  // color de la paleta de la app (--e0..--e7, legible en claro y oscuro) según la emoción de la rueda más cercana
  const EIDX = e => S().EMO.findIndex(x => x[0] === e);
  const COLOF = x => { const w = x.h && HWof(x.h), e = w ? (w.e || w.w) : x.e, i = e ? EIDX(e) : -1; return i >= 0 ? `var(--e${i})` : '#9a8fb3' };
  const DOTOF = x => { const w = x.h && HWof(x.h), e = w ? (w.e || w.w) : x.e; return e && S().ECOL[e] || '#c9c3d6' }; // relleno como en la rueda

  /* ---------- el hilo ---------- */
  // amp = 1 enredado … 0 hilo suelto. Se dibuja con puntos para poder pasar de uno a otro suavemente.
  function threadPath(amp, ph) {
    const N = 160, W = 320, H = 90, pts = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N, env = Math.pow(Math.sin(Math.PI * t), .7) * amp;
      const x = 14 + (W - 28) * t + 34 * env * Math.sin(2 * Math.PI * 4.5 * t + ph);
      const y = H / 2 + 26 * env * Math.cos(2 * Math.PI * 4.5 * t + ph) + 4 * Math.sin(2 * Math.PI * t * 1.5 + ph * 2) * (1 - amp * .6);
      pts.push(x.toFixed(1) + ' ' + y.toFixed(1));
    }
    return 'M' + pts.join('L');
  }
  const col = () => COLOF(st);
  const threadSvg = () => `<svg class="slthr" viewBox="0 0 320 90" aria-hidden="true"><path id="slpath" d="${threadPath(st.amp, 0)}" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ampFor = i => i <= 0 ? 0 : .12 + .22 * (i - 1); // intensidad 1..5 -> 0.12..1
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function anim(from, to, ms) {
    cancelAnimationFrame(raf); ampFrom = from; ampTo = to; t0 = performance.now();
    const tick = now => {
      const p = document.getElementById('slpath'); if (!p) return;
      const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      st.amp = ampFrom + (ampTo - ampFrom) * e;
      p.setAttribute('d', threadPath(st.amp, still() ? 0 : now / 2600)); // el hilo respira despacio
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- pantallas ---------- */
  const esc = s => S().esc(s);
  const btn = (id, txt, fill) => `<button class="btn${fill ? ' fill' : ''}" type="button" id="${id}">${txt}</button>`;
  function screen() {
    const k = STEPS[st.s].k, IN = INTL(), em = NAME(st) ? `<b>${esc(NAME(st).toLowerCase())}</b>` : LL('lo que sientes', 'what you feel', 'o que você sente');
    let q = '', body = '', next = btn('slnext', LL('Siguiente', 'Next', 'Seguinte'), 1), back = st.s ? btn('slback', LL('Atrás', 'Back', 'Voltar')) : `<a class="btn" href="#inicio">${LL('Salir', 'Exit', 'Sair')}</a>`;
    if (k === 'llega') {
      const L = list(), n = L.length;
      q = LL('Dejar ir', 'Letting go', 'Deixar ir');
      body = `<p class="slp">${LL('Un ejercicio corto para sentir lo que hay sin pelear con ello, y dejar que se afloje solo.', 'A short exercise to feel what is there without fighting it, and let it loosen on its own.', 'Um exercício curto para sentir o que há sem brigar com isso, e deixar que se afrouxe sozinho.')}</p>
        <p class="sls">${LL('Unos 5 minutos. Busca un lugar tranquilo y respira despacio un par de veces.', 'About 5 minutes. Find a quiet place and breathe slowly a couple of times.', 'Uns 5 minutos. Procure um lugar tranquilo e respire devagar algumas vezes.')}</p>
        ${n ? `<p class="slmini">${n === 1 ? LL('Lo has hecho 1 vez', 'You have done it once', 'Você fez 1 vez') : LL(`Lo has hecho ${n} veces`, `You have done it ${n} times`, `Você fez ${n} vezes`)} · ${LL('la última', 'last', 'a última')}: ${NAME(L[0]) ? esc(NAME(L[0])) + ', ' : ''}${esc(IN[L[0].i0 - 1] || '')} → ${L[0].i1 ? esc(IN[L[0].i1 - 1]) : LL('ya no estaba', 'it was gone', 'já não estava')}</p>` : ''}
        <details class="sltec"><summary>${LL('Cómo se suelta un sentimiento', 'How a feeling is released', 'Como se solta um sentimento')}</summary>
          <ol>${TEC().map(([t, d]) => `<li><b>${t}.</b> ${d}</li>`).join('')}</ol>
          <p class="sls">${LL('El ejercicio te lleva por estos 5 pasos, uno por pantalla.', 'The exercise takes you through these 5 steps, one per screen.', 'O exercício te leva por estes 5 passos, um por tela.')}</p></details>
        ${n ? `<p class="slmini"><a href="#soltado">${LL('Ver lo que he soltado', 'See what I have let go', 'Ver o que já soltei')} ›</a></p>` : ''}
        <p class="slsrc">${LL('Inspirado en la idea de soltar de David R. Hawkins. Textos propios de Soy Tejido.', 'Inspired by David R. Hawkins’ idea of letting go. Original texts by Soy Tejido.', 'Inspirado na ideia de soltar de David R. Hawkins. Textos próprios de Soy Tejido.')}</p>`;
      next = btn('slnext', LL('Empezar', 'Start', 'Começar'), 1);
    } else if (k === 'nombra') {
      q = LL('¿Qué estás sintiendo ahora?', 'What are you feeling right now?', 'O que você está sentindo agora?');
      const chip = w => `<label style="--col:${COLOF({ h: w.k })}"><input type="radio" name="sle" value="${esc(w.k)}" ${st.h === w.k ? 'checked' : ''}><i class="sldot" style="background:${DOTOF({ h: w.k })}"></i>${esc(w.n)}</label>`, all = HW(), upSel = all.some(w => w.up && w.k === st.h);
      body = `<div role="radiogroup" aria-label="${esc(q)}"><p class="slgl">${LL('Lo que pesa', 'What weighs', 'O que pesa')}</p>
        <div class="chips slgrid">${all.filter(w => !w.up).map(chip).join('')}<label><input type="radio" name="sle" value="" ${st.h ? '' : 'checked'}>${LL('No sé', 'Not sure', 'Não sei')}</label></div>
        <details class="slup" ${upSel ? 'open' : ''}><summary>${LL('Lo que se abre', 'What opens up', 'O que se abre')} <small>${LL('(también se suelta el apego a lo agradable)', '(you can also let go of clinging to what feels good)', '(também se solta o apego ao que é agradável)')}</small></summary>
        <div class="chips slgrid">${all.filter(w => w.up).map(chip).join('')}</div></details></div>
        <p class="ql">${LL('¿Qué tan fuerte?', 'How strong?', 'Quão forte?')}</p>
        <div class="chips slint" role="radiogroup">${IN.map((l, j) => `<label><input type="radio" name="sli0" value="${j + 1}" ${st.i0 === j + 1 ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
    } else if (k === 'cuerpo') {
      q = LL('¿Dónde lo notas en el cuerpo?', 'Where do you notice it in your body?', 'Onde você nota isso no corpo?');
      body = `<p class="sls">${LL('Lleva la atención ahí. No tienes que hacer nada más.', 'Bring your attention there. You do not have to do anything else.', 'Leve a atenção para lá. Você não precisa fazer mais nada.')}</p>
        <div class="chips slgrid">${BODY.map(w => `<label><input type="checkbox" name="slb" value="${w}" ${st.b.includes(w) ? 'checked' : ''}>${esc(TT(w))}</label>`).join('')}</div>`;
    } else if (k === 'historia') {
      q = LL('Deja la historia a un lado', 'Set the story aside', 'Deixe a história de lado');
      body = `<p class="slp">${LL('Por un momento no busques por qué pasó ni quién tiene la culpa.', 'For a moment, do not look for why it happened or who is to blame.', 'Por um momento, não procure por que aconteceu nem quem tem a culpa.')}</p>
        <p class="sls">${LL(`Los pensamientos van a seguir llegando. Déjalos pasar y quédate solo con ${em}, tal como se siente.`, `Thoughts will keep coming. Let them pass and stay only with ${em}, just as it feels.`, `Os pensamentos vão continuar chegando. Deixe-os passar e fique só com ${em}, do jeito que se sente.`)}</p>`;
    } else if (k === 'permite') {
      q = LL('Déjala estar', 'Let it be', 'Deixe estar');
      body = `<p class="slp">${LL('No intentes cambiarla, taparla ni hacer que se vaya. Si notas que la resistes, suelta también esa resistencia.', 'Do not try to change it, cover it up or make it leave. If you notice you resist it, let go of that resistance too.', 'Não tente mudá-la, escondê-la ou fazer com que vá embora. Se notar que resiste, solte também essa resistência.')}</p>
        <p class="slsay">${LL('«Está bien sentir esto ahora.»', '“It is okay to feel this right now.”', '“Está tudo bem sentir isso agora.”')}</p>`;
    } else if (k === 'sinmiedo') {
      q = LL('Sin miedo ni culpa por sentirlo', 'No fear or guilt for feeling it', 'Sem medo nem culpa por sentir');
      const w = HWof(st.h), h = w && w.h;
      body = `<p class="slp">${LL('Suelta el miedo o la culpa por estar sintiendo esto. Sentir no es un error ni dice nada malo de ti.', 'Let go of the fear or guilt about feeling this. Feeling is not a mistake and says nothing bad about you.', 'Solte o medo ou a culpa por estar sentindo isso. Sentir não é um erro nem diz nada de ruim sobre você.')}</p>
        <p class="sls">${LL('Si aparece un juicio, como «no debería sentir esto», nótalo y déjalo ir también.', 'If a judgment shows up, like “I should not feel this”, notice it and let it go too.', 'Se aparecer um julgamento, como “eu não deveria sentir isso”, perceba e deixe ir também.')}</p>
        ${h ? `<p class="slhint"><b>${esc(w.n)}</b>${h}</p>` : ''}`;
    } else if (k === 'suelta') {
      q = LL('Deja que se vaya', 'Let it go', 'Deixe que vá');
      body = `<p class="slp slwave" id="slwave" aria-live="polite">${WAVE()[0]}</p><div class="slbar" aria-hidden="true"><i id="slbar"></i></div>`;
      next = btn('slnext', LL('Seguir', 'Continue', 'Seguir'), 1);
    } else if (k === 'revisa') {
      q = LL('¿Cómo está ahora?', 'How is it now?', 'Como está agora?');
      const opts = [[0, LL('Ya no está', 'It is gone', 'Já não está')], ...IN.map((l, j) => [j + 1, l])];
      body = `<p class="sls">${LL('Antes', 'Before', 'Antes')}: <b>${esc(IN[st.i0 - 1])}</b>${st.r > 1 ? ' · ' + LL(`ronda ${st.r}`, `round ${st.r}`, `rodada ${st.r}`) : ''}</p>
        <div class="chips slint" role="radiogroup" aria-label="${esc(q)}">${opts.map(([v, l]) => `<label><input type="radio" name="sli1" value="${v}" ${st.i1 === v ? 'checked' : ''}>${l}</label>`).join('')}</div>
        <div id="slmsg">${msg()}</div>`;
      next = btn('slnext', LL('Terminar', 'Finish', 'Terminar'), 1);
    } else if (k === 'cierre') {
      const IN2 = INTL(), aft = st.i1 ? IN2[st.i1 - 1] : LL('ya no está', 'it is gone', 'já não está');
      q = LL('Gracias por sentir', 'Thank you for feeling', 'Gratidão por sentir');
      body = `<p class="slp">${NAME(st) ? esc(NAME(st)) + ': ' : ''}<b>${esc(IN2[st.i0 - 1])}</b> → <b>${esc(aft)}</b></p>
        <p class="sls">${LL('Una señal de que algo se soltó: poder decir, sin apretar', 'A sign that something let go: being able to say, without clenching', 'Um sinal de que algo se soltou: poder dizer, sem apertar')}</p>
        <p class="slsay">${LL('«Puede pasar o no pasar, y voy a estar bien.»', '“It may happen or not, and I will be okay.”', '“Pode acontecer ou não, e eu vou ficar bem.”')}</p>
        <label class="ql" for="sln">${LL('¿Qué notaste?', 'What did you notice?', 'O que você notou?')} <small class="opt">${LL('(opcional)', '(optional)', '(opcional)')}</small></label>
        <textarea id="sln" data-user placeholder="${esc(LL('Me di cuenta de que…', 'I noticed that…', 'Percebi que…'))}">${esc(st.n)}</textarea>`;
      back = btn('slback', LL('Atrás', 'Back', 'Voltar'));
      next = btn('slsave', LL('Guardar', 'Save', 'Guardar'), 1);
    }
    return `<div class="slin"><div class="dots" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= st.s ? 'on' : ''}"></i>`).join('')}</div>
      ${threadSvg()}
      <div class="slmid">${STEPS[st.s].p ? `<p class="slstep">${LL(`Paso ${STEPS[st.s].p} de 5`, `Step ${STEPS[st.s].p} of 5`, `Passo ${STEPS[st.s].p} de 5`)} · ${TEC()[STEPS[st.s].p - 1][0]}</p>` : ''}<h2 class="slq" tabindex="-1">${q}</h2>${body}</div>
      <div class="row slrow">${back}${next}</div></div>`;
  }
  function msg() {
    if (st.i1 == null) return '';
    const more = btn('slagain', LL('Otra ronda', 'Another round', 'Outra rodada'));
    if (st.i1 === 0) return `<p class="sls">${LL('Se soltó. Quédate un momento con esa calma.', 'It let go. Stay a moment with that calm.', 'Soltou. Fique um momento com essa calma.')}</p>`;
    if (st.i1 > st.i0) return `<p class="sls">${LL('A veces sube antes de bajar. Si se siente demasiado, respira primero o pide ayuda.', 'Sometimes it rises before it falls. If it feels like too much, breathe first or ask for help.', 'Às vezes sobe antes de descer. Se for demais, respire primeiro ou peça ajuda.')}</p><div class="row slsm"><a class="btn" href="#respirar-suspiro">${LL('Respirar', 'Breathe', 'Respirar')}</a><a class="btn" href="#ayuda">${LL('Ayuda ahora', 'Help now', 'Ajuda agora')}</a>${more}</div>`;
    return `<p class="sls">${st.i1 < st.i0 ? LL('Se aflojó un poco. Es normal que quede algo: cada ronda suelta un poco más.', 'It loosened a little. It is normal for some to remain: each round lets go a bit more.', 'Afrouxou um pouco. É normal que reste algo: cada rodada solta um pouco mais.') : LL('Sigue igual, y está bien. Puedes hacer otra ronda o dejarlo por hoy.', 'It is the same, and that is okay. You can do another round or leave it for today.', 'Continua igual, e está tudo bem. Você pode fazer outra rodada ou deixar por hoje.')}</p><div class="row slsm">${more}</div>`;
  }

  /* ---------- movimiento entre pasos ---------- */
  function paint(focus) {
    const v = document.getElementById('slv'); if (!v) return;
    clearInterval(timer); v.innerHTML = screen(); v.style.setProperty('--sl', col());
    const k = STEPS[st.s].k;
    const target = k === 'llega' ? 1 : k === 'nombra' || k === 'cuerpo' || k === 'historia' || k === 'permite' || k === 'sinmiedo' ? ampFor(st.i0) : k === 'revisa' || k === 'cierre' ? (st.i1 == null ? st.amp : ampFor(st.i1)) : st.amp;
    if (k === 'suelta') runWave(); else anim(st.amp, target, 900);
    if (focus) { const h = v.querySelector('.slq'); if (h) h.focus({ preventScroll: true }) }
  }
  function runWave() {
    const W = WAVE(), start = Date.now(), a0 = st.amp;
    anim(a0, Math.max(.08, a0 * .4), SECS * 1000); // el hilo se va soltando durante todo el paso
    timer = setInterval(() => {
      const el = Math.min(SECS, (Date.now() - start) / 1000), b = document.getElementById('slbar'), w = document.getElementById('slwave');
      if (!b || !w) { clearInterval(timer); return }
      b.style.width = (100 * el / SECS) + '%';
      const line = W[Math.min(W.length - 1, Math.floor(el / (SECS / W.length)))]; if (w.textContent !== line) w.textContent = line;
      if (el >= SECS) { clearInterval(timer); S().buzz([15, 60, 15]); w.textContent = LL('Cuando quieras, sigue.', 'Whenever you are ready, continue.', 'Quando quiser, siga.') }
    }, 500);
  }
  function go(d) {
    const k = STEPS[st.s].k;
    if (d > 0 && k === 'revisa' && st.i1 == null) { S().toast(LL('Marca cómo está ahora', 'Mark how it is now', 'Marque como está agora'), '#9a8fb3'); return }
    st.s = Math.max(0, Math.min(STEPS.length - 1, st.s + d)); paint(true);
  }
  function save() {
    const now = new Date(), p = n => String(n).padStart(2, '0');
    const t = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate()) + ' ' + p(now.getHours()) + ':' + p(now.getMinutes());
    const L = list(); L.unshift({ t, e: st.e, h: st.h, b: st.b.slice(), i0: st.i0, i1: st.i1 || 0, r: st.r, n: (st.n || '').trim() });
    if (L.length > 400) L.length = 400;
    S().persist(ID); S().buzz([15, 30, 15]);
    window.XT && XT.gc && XT.gc('dejarir', 'Terminó Dejar ir');
    S().toast(LL('Guardado. Bien hecho.', 'Saved. Well done.', 'Guardado. Muito bem.'), col());
    st = fresh(); location.hash = 'inicio';
  }

  XV[ID] = () => {
    try { const e = sessionStorage.getItem('soytejido-soltar-e'); if (e != null) { sessionStorage.removeItem('soytejido-soltar-e'); const h = sessionStorage.getItem('soytejido-soltar-h'); sessionStorage.removeItem('soytejido-soltar-h'); st = fresh(); st.e = e; st.h = h || FROM[e] || ''; st.s = 1 } } catch (x) {}
    document.body.classList.add('soltar');
    setTimeout(() => paint(false), 0);
    return `<div class="soltv" id="slv" style="--sl:${col()}">${screen()}</div>`;
  };

  /* ---------- lo que he soltado (#soltado) ---------- */
  XV.soltado = () => {
    const st = S(), esc = st.esc, L = list(), n = L.length, IN = INTL();
    const down = L.filter(x => x.i1 < x.i0).length;
    const items = L.map((x, j) => {
      const c = COLOF(x), d = (x.t || '').slice(0, 10);
      const aft = x.i1 ? IN[x.i1 - 1] : LL('ya no estaba', 'it was gone', 'já não estava');
      return `<li><i style="background:${c}"></i><div class="clx"><small>${esc(st.fmt(d))} · ${esc((x.t || '').slice(11))}</small>
        <p>${NAME(x) ? '<b>' + esc(NAME(x)) + '</b> · ' : ''}${esc(IN[x.i0 - 1] || '')} → ${esc(aft)}${x.r > 1 ? ' · ' + LL(`${x.r} rondas`, `${x.r} rounds`, `${x.r} rodadas`) : ''}</p>
        ${x.b && x.b.length ? `<small>${x.b.map(w => esc(TT(w))).join(', ')}</small>` : ''}
        ${x.n ? `<p data-user>${esc(x.n)}</p>` : ''}</div><button class="del" type="button" data-sldel="${j}">${LL('Borrar', 'Delete', 'Apagar')}</button></li>`;
    }).join('');
    return st.head(LL('Dejar ir', 'Letting go', 'Deixar ir'), LL('Lo que he soltado', 'What I have let go', 'O que já soltei'),
      `<span class="chip">${n === 1 ? LL('1 vez', 'once', '1 vez') : LL(n + ' veces', n + ' times', n + ' vezes')}</span>`, 'var(--d0)', '#9a8fb3', 71) +
      `<div class="body" style="--col:var(--c1)">
      <div class="card"><p class="note" style="margin:0">${LL('Lo que se suelta deja de doler, y por eso se olvida rápido. Esta lista te recuerda lo que ya no cargas.', 'What is released stops hurting, and that is why it is quickly forgotten. This list reminds you of what you no longer carry.', 'O que se solta deixa de doer, e por isso se esquece rápido. Esta lista te lembra o que você já não carrega.')}
      ${n ? '<br><b>' + LL(`En ${down} de ${n} veces bajó la intensidad.`, `In ${down} of ${n} times the intensity went down.`, `Em ${down} de ${n} vezes a intensidade baixou.`) + '</b>' : ''}</p>
      <div class="row"><a class="btn fill" href="#${ID}">${LL('Dejar ir ahora', 'Let go now', 'Deixar ir agora')}</a></div></div>
      ${n ? `<div class="card"><ul class="hist cll">${items}</ul></div>` : ''}
      </div>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-sldel]'); if (!b || location.hash.slice(1) !== 'soltado') return;
    if (b.dataset.sure) { list().splice(+b.dataset.sldel, 1); S().persist(ID); S().show() } else { b.dataset.sure = 1; b.textContent = LL('¿Seguro?', 'Sure?', 'Certeza?') }
  });

  /* ---------- eventos ---------- */
  const here = () => location.hash.slice(1) === ID;
  const mark = () => { document.body.classList.toggle('soltar', here()); if (!here()) { clearInterval(timer); cancelAnimationFrame(raf) } };
  addEventListener('hashchange', mark); mark(); // antes de que el modo páginas mire la pantalla
  document.addEventListener('change', e => {
    if (!here()) return; const t = e.target;
    if (t.name === 'sle') { const w = HWof(t.value); st.h = t.value; st.e = w ? w.e : ''; const v = document.getElementById('slv'); v && v.style.setProperty('--sl', col()) }
    if (t.name === 'sli0') { st.i0 = +t.value; anim(st.amp, ampFor(st.i0), 700) }
    if (t.name === 'slb') st.b = [...document.querySelectorAll('input[name=slb]:checked')].map(i => i.value);
    if (t.name === 'sli1') { st.i1 = +t.value; anim(st.amp, ampFor(st.i1), 900); const m = document.getElementById('slmsg'); if (m) m.innerHTML = msg() }
  });
  document.addEventListener('input', e => { if (e.target.id === 'sln') st.n = e.target.value });
  document.addEventListener('click', e => {
    if (!here()) return; const id = e.target.id;
    if (id === 'slnext') go(1); else if (id === 'slback') go(-1); else if (id === 'slsave') save();
    else if (id === 'slagain') { st.i0 = st.i1 || 1; st.i1 = null; st.r++; st.s = STEPS.findIndex(x => x.k === 'permite'); paint(true) }
    else if (e.target.closest('a[href="#inicio"]')) st = fresh();
  });
  // deslizar: de derecha a izquierda avanza, de izquierda a derecha vuelve
  let sx = 0, sy = 0, ok = false;
  document.addEventListener('touchstart', e => { ok = here() && !e.target.closest('textarea,input[type=range]'); if (ok) { sx = e.touches[0].clientX; sy = e.touches[0].clientY } }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ok || !here()) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && STEPS[st.s].k !== 'cierre') go(1); else if (dx > 0 && st.s > 0) go(-1);
  }, { passive: true });

  // desde «Sentir hoy»: si eligió una emoción difícil, ofrecer dejarla ir
  const HARD = ['Miedo', 'Tristeza', 'Rabia', 'Vergüenza'];
  function offer() {
    if (location.hash.slice(1) !== 'hoy') return;
    const p = document.querySelector('.picked'), b = p && p.querySelector('b');
    if (!p || !b || p.querySelector('.slgo') || document.querySelector('[data-hwgo]')) return;
    const e = S().EMO.map(x => x[0]).find(n => b.textContent.trim() === n || b.textContent.trim() === TT(n));
    if (!e || !HARD.includes(e)) return;
    const a = document.createElement('a'); a.className = 'slgo'; a.href = '#' + ID;
    a.innerHTML = `${LL('¿Te pesa? Prueba', 'Feeling heavy? Try', 'Está pesando? Experimente')} <b>${LL('Dejar ir', 'Letting go', 'Deixar ir')}</b> ›`;
    a.addEventListener('click', () => { try { sessionStorage.setItem('soytejido-soltar-e', e); const on = document.querySelector('.hwc.on'); if (on) sessionStorage.setItem('soytejido-soltar-h', on.dataset.hw) } catch (x) {} st = fresh() });
    p.appendChild(a);
  }
  document.addEventListener('st:view', () => setTimeout(offer, 0));
  document.addEventListener('click', () => setTimeout(offer, 30));

  // más visible: en el inicio, junto a «Seguir con», y arriba en la pestaña Respirar
  document.addEventListener('st:view', e => {
    const v = e.detail;
    if (v === 'inicio') {
      const h = document.querySelector('.hsec'); if (!h || h.querySelector('.hsoltar')) return;
      const a = document.createElement('a'); a.className = 'hsoltar'; a.href = '#' + ID; a.style.setProperty('--hc', '#8e88a8');
      a.innerHTML = `<small>${LL('Si algo te pesa', 'If something weighs on you', 'Se algo pesa')}</small><b>${LL('Dejar ir', 'Letting go', 'Deixar ir')}</b>`;
      a.addEventListener('click', () => { st = fresh() });
      h.classList.remove('one'); h.appendChild(a);
    } else if (v === 'respirar') {
      const b = document.querySelector('#main .body'); if (!b || b.querySelector('.rsoltar')) return;
      const a = document.createElement('a'); a.className = 'rsoltar'; a.href = '#' + ID;
      a.innerHTML = `<span><b>${LL('¿Respirar o dejar ir?', 'Breathe or let go?', 'Respirar ou deixar ir?')}</b><small>${LL('Si la emoción sigue ahí, siéntela y deja que se afloje. 5 min.', 'If the emotion is still there, feel it and let it loosen. 5 min.', 'Se a emoção continua aí, sinta e deixe afrouxar. 5 min.')}</small></span><i aria-hidden="true">›</i>`;
      a.addEventListener('click', () => { st = fresh() });
      b.insertBefore(a, b.firstChild);
    }
  });

  // acceso directo arriba, al lado de Ajustes (como un «respira» siempre a mano)
  (function topBtn() {
    const ab = document.getElementById('appBtn'); if (!ab || document.getElementById('slTop')) return;
    const a = document.createElement('a'); a.id = 'slTop'; a.className = 'mbtn sltop'; a.href = '#' + ID;
    a.setAttribute('aria-label', LL('Dejar ir: soltar una emoción que pesa', 'Letting go: release a heavy emotion', 'Deixar ir: soltar uma emoção que pesa'));
    a.innerHTML = `<svg width="20" height="18" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 12c2.5 0 3-6 6-6s2.5 7 5.5 7 3-5 5.5-5 2.5 2 3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>${LL('Dejar ir', 'Let go', 'Deixar ir')}</span>`;
    a.addEventListener('click', () => { st = fresh() });
    ab.parentNode.insertBefore(a, ab);
  })();

  window.XHOME.push([ID, LL('Dejar ir', 'Letting go', 'Deixar ir'), 'var(--c1)']);

  const css = document.createElement('style');
  css.textContent = `
body.soltar #tabs,body.soltar .pgind{display:none!important}
body.soltar main{padding:0}
.soltv{--sl:#9a8fb3;--slm:color-mix(in srgb,var(--sl) 55%,#8e8a96);min-height:calc(100svh - 64px);display:flex;background:radial-gradient(120% 70% at 50% 0,color-mix(in srgb,var(--slm) 14%,transparent),transparent 70%),var(--bg);transition:background .8s}
.slin{flex:1;display:flex;flex-direction:column;gap:6px;max-width:560px;margin:0 auto;width:100%;padding:16px max(20px,5vw) max(18px,env(safe-area-inset-bottom))}
.slin .dots i{background:color-mix(in srgb,var(--ink) 12%,transparent)}.slin .dots i.on{background:var(--slm)}
.slthr{display:block;width:100%;height:auto;max-height:92px;margin:6px 0 0}
.slthr path{stroke:var(--slm);transition:stroke .8s}
.slmid{flex:1;display:flex;flex-direction:column;justify-content:center;gap:2px}
.slq{font:500 clamp(24px,7vw,30px)/1.2 Gelasio,Georgia,serif;margin:0 0 10px;outline:none}
.slp{font-size:18px;line-height:1.55;margin:0 0 10px}
.sls{color:var(--soft);margin:0 0 10px}
.slsay{font:italic 500 20px/1.4 Gelasio,Georgia,serif;color:var(--slm);margin:4px 0 14px}
.slmini{font-size:14px;color:var(--soft);margin:6px 0;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,var(--slm) 9%,transparent)}
.slhint{font-size:15.5px;line-height:1.5;margin:4px 0 8px;padding:10px 14px;border-radius:14px;border-left:3px solid var(--slm);background:color-mix(in srgb,var(--slm) 10%,transparent)}.slhint b{display:block;font-size:12.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--slm);margin-bottom:2px}
.slstep{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--slm);margin:0 0 4px}
.sltec{margin:4px 0 8px;padding:8px 12px;border-radius:14px;background:color-mix(in srgb,var(--slm) 8%,transparent)}.sltec summary{cursor:pointer;font-weight:600;color:var(--slm)}.sltec ol{margin:8px 0 6px;padding-left:20px;line-height:1.45}.sltec li{margin:0 0 5px}.sltec .sls{font-size:14px;margin:0}
.slgl{font-size:13px;font-weight:700;color:var(--soft);margin:0 0 6px}.slup{margin:10px 0 4px}.slup summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--soft);margin-bottom:6px}.slup summary small{font-weight:400}
.hwbox summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px}.hwbox summary::-webkit-details-marker{display:none}.hwbox summary h4{margin:0;flex:1}.hwbox summary::after{content:'';flex:none;width:9px;height:9px;border:solid var(--soft);border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 4px 0;transition:transform .2s}.hwbox[open] summary::after{transform:rotate(-135deg);margin-top:4px}.hwbox .note{margin:8px 0}.hwbox .slgl{margin:12px 0 6px}.hwchips{display:flex;flex-wrap:wrap;gap:7px}
.hwc{font:inherit;font-size:15px;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 14px;border-radius:22px;border:1.5px solid color-mix(in srgb,var(--col) 30%,var(--line));background:var(--bg);color:var(--ink);cursor:pointer}.hwc i{width:10px;height:10px;border-radius:50%;flex:none}.hwc.on{background:var(--col);border-color:var(--col);color:var(--bg);font-weight:700}.hwc.on i{background:var(--bg)!important}.hwbox .slhint{margin:0 0 10px}.hwheel path{outline:none}.hwheel text.hwt{font:700 10.5px 'Nunito Sans',sans-serif}.hwheel .hwc0{fill:var(--ink);font:600 15px Gelasio,serif}.hwheel .hwc1{fill:var(--ink);font:600 14px Gelasio,serif}.hwbox .btn{margin-top:4px}
.sldot{width:8px;height:8px;border-radius:50%;flex:none;margin-right:-2px}
.slmini a{color:inherit;font-weight:600}
.slsrc{font-size:12.5px;color:var(--soft);opacity:.85;margin:14px 0 0}
.soltv .chips{gap:7px}.soltv .chips label{--col:var(--slm);min-height:40px;padding:5px 12px;font-size:15px}
.soltv .chips label:has(input:checked){background:color-mix(in srgb,var(--col) 62%,#8a8792);border-color:transparent}
.slgrid{display:grid!important;grid-template-columns:repeat(3,1fr)}.slgrid label{justify-content:center;text-align:center;padding:5px 6px!important}.slgrid input{display:none}
.slint input{display:none}
.soltv .ql{margin:14px 0 8px;font-weight:700;display:block}
.soltv textarea{min-height:110px}
.slwave{min-height:3.2em;transition:opacity .6s}
.slbar{height:3px;border-radius:2px;background:color-mix(in srgb,var(--ink) 10%,transparent);overflow:hidden;margin-top:8px}.slbar i{display:block;height:100%;width:0;background:var(--slm);transition:width .5s linear}
.slrow{justify-content:space-between;margin-top:10px}.slrow .btn,.slsm .btn{--col:var(--slm);text-decoration:none;display:inline-flex;align-items:center}
.slrow .btn.fill{min-width:9em;justify-content:center}
.slsm{margin-top:0}
.hsec .hsoltar{border-left-color:var(--hc)}
.hsec:not(.one)>a:nth-child(3):last-child{grid-column:1/-1}
.rsoltar{display:flex;align-items:center;gap:12px;margin:14px 0 4px;padding:12px 16px;border-radius:16px;border:1px solid var(--line);border-left:5px solid #8e88a8;background:var(--card);color:var(--ink);text-decoration:none}
.rsoltar span{flex:1}.rsoltar b{display:block;font-weight:700}.rsoltar small{display:block;color:var(--soft);font-size:14px;line-height:1.35}.rsoltar i{font-style:normal;font-size:22px;color:var(--soft)}
.top .sltop{text-decoration:none;margin-left:8px}@media(max-width:520px){.top .sltop{margin-left:auto}}.top .sltop+.mbtn{margin-left:8px!important}
body.soltar .top .sltop{background:#4a3f75;border-color:#8e88a8}
@media(max-width:520px){.top:has(.sltop) h1{white-space:nowrap}}
@media(max-width:440px){body:not(:has(main.home)) .top .sltop span{display:none}body:not(:has(main.home)) .top .sltop{padding:0 10px}}
@media(max-width:360px){.top .sltop span{display:none}.top .sltop{padding:0 10px}}
.slgo{display:inline-block;margin-top:10px;font-size:15px;color:var(--soft);text-decoration:none;border-bottom:1px dashed currentColor}
@media(max-height:700px){.slin{padding-top:10px;gap:2px}.slthr{max-height:58px;margin:0}.slp{font-size:17px;margin-bottom:8px}.slq{font-size:24px;margin-bottom:8px}.soltv .chips label{min-height:38px}.soltv .ql{margin:10px 0 6px}.slmini{margin:2px 0}.slsrc{margin-top:8px}.slrow{margin-top:6px}}
@media(prefers-reduced-motion:reduce){.soltv,.slthr path,.slbar i{transition:none}}`;
  document.head.appendChild(css);
})();
