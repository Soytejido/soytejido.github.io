/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · música de fondo para Respirar. Se genera en el teléfono con Web Audio (sin archivos de audio ni licencias de terceros) y funciona sin internet.
   Un colchón de acordes suaves y un sonido de "ola" que sube al inhalar y baja al exhalar. Preferencias en localStorage 'soytejido-musica' {on, vol}. Se carga antes del guion principal. */
(function () {
  const $ = id => document.getElementById(id);
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const KEY = 'soytejido-musica';
  const pref = (() => { try { return Object.assign({ on: true, vol: 70 }, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { return { on: true, vol: 70 } } })();
  const savePref = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)) } catch (e) {} };

  // Acordes (Hz) que cambian lentamente en cada ciclo: Re mayor 9, Si menor 7, Sol mayor 7, La sus
  const CH = [
    [73.42, 110.00, 146.83, 185.00, 220.00, 329.63],
    [61.74, 92.50, 146.83, 185.00, 220.00, 277.18],
    [49.00, 98.00, 146.83, 185.00, 246.94, 293.66],
    [55.00, 82.41, 146.83, 164.81, 220.00, 246.94]
  ];
  const BELL = { Inhala: 587.33, 'Inhala más': 659.25, 'Sostén': 440.00, Exhala: 369.99, 'Exhala lento': 369.99 };

  let ac = null, echo, master, padF, padG, voices = [], waveF, waveG, playing = false, chord = 0, stopT = null;

  function noiseBuffer(ctx) {
    // ruido rosa (aprox. de Paul Kellet), 4 segundos en bucle
    const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852;
      b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
    }
    // unir el final con el inicio para que el bucle no se note
    const f = Math.floor(ctx.sampleRate * .05);
    for (let i = 0; i < f; i++) { const k = i / f; d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * k }
    return b;
  }

  function build() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ac.destination);

    // eco suave para dar espacio
    const dl = ac.createDelay(2), fb = ac.createGain(), wet = ac.createGain(), dlf = ac.createBiquadFilter();
    echo = dl; dl.delayTime.value = .42; fb.gain.value = .38; wet.gain.value = .28; dlf.type = 'lowpass'; dlf.frequency.value = 1800;
    dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(wet); wet.connect(master);

    // colchón de acordes
    padF = ac.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 650; padF.Q.value = .6;
    padG = ac.createGain(); padG.gain.value = .22;
    padF.connect(padG); padG.connect(master); padG.connect(dl);
    const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = .07; lfoG.gain.value = 140;
    lfo.connect(lfoG); lfoG.connect(padF.frequency); lfo.start();
    voices = CH[0].map((f, i) => {
      const g = ac.createGain(); g.gain.value = i === 0 ? .2 : .13 - i * .012;
      const os = [-5, 5].map((cents, j) => { const o = ac.createOscillator(); o.type = j ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = cents; o.connect(g); o.start(); return o });
      g.connect(padF); return os;
    });

    // ola: ruido filtrado que sigue la respiración
    const src = ac.createBufferSource(); src.buffer = noiseBuffer(ac); src.loop = true;
    waveF = ac.createBiquadFilter(); waveF.type = 'lowpass'; waveF.frequency.value = 300; waveF.Q.value = .3;
    waveG = ac.createGain(); waveG.gain.value = .04;
    src.connect(waveF); waveF.connect(waveG); waveG.connect(master); src.start();
    return true;
  }

  const vol = () => Math.pow(pref.vol / 100, 1.3) * 2.4;
  function setChord(i) {
    if (!ac) return; const now = ac.currentTime;
    CH[i].forEach((f, v) => voices[v].forEach(o => o.frequency.setTargetAtTime(f, now, 1.4)));
  }
  function bell(f) {
    if (!ac || !f) return; const now = ac.currentTime;
    const g = ac.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.05, now + .02); g.gain.exponentialRampToValueAtTime(.0001, now + 3.5);
    [1, 2.76].forEach((m, j) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; const og = ac.createGain(); og.gain.value = j ? .25 : 1; o.connect(og); og.connect(g); o.start(now); o.stop(now + 3.6) });
    g.connect(master); g.connect(echo);
  }

  function start() {
    if (!pref.on) return;
    if (!ac && !build()) return;
    clearTimeout(stopT); stopT = null;
    if (ac.state !== 'running') ac.resume();
    const now = ac.currentTime; master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(vol(), now + 2.5);
    playing = true;
  }
  function stop(slow) {
    if (!ac || !playing) return; playing = false;
    const now = ac.currentTime, t = slow ? 4 : 1.5;
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + t);
    stopT = setTimeout(() => { if (!playing && ac) ac.suspend() }, t * 1000 + 300);
  }
  function phase(d) {
    if (!ac || !playing) return; const now = ac.currentTime, s = d.sec;
    const up = /^Inhala/.test(d.ph), down = /^Exhala/.test(d.ph);
    if (d.ph === 'Inhala' && d.k > 0 && (d.k % 2 === 0)) { chord = (chord + 1) % CH.length; setChord(chord) }
    const ramp = (p, v) => { p.cancelScheduledValues(now); p.setValueAtTime(p.value, now); p.linearRampToValueAtTime(v, now + s) };
    if (up) { ramp(waveG.gain, .5); ramp(waveF.frequency, 1500); ramp(padG.gain, .3) }
    else if (down) { ramp(waveG.gain, .04); ramp(waveF.frequency, 260); ramp(padG.gain, .2) }
    else if (d.sc < 1) { ramp(waveG.gain, .04); ramp(waveF.frequency, 260) }
    else { ramp(waveG.gain, .3); ramp(waveF.frequency, 900) }
    bell(BELL[d.ph]);
  }

  document.addEventListener('st:breath', e => { const d = e.detail || {}; if (d.on) { if (!playing) start(); phase(d) } else stop(d.done) });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (playing) ac.resume() });

  // Controles en la vista Respirar
  document.addEventListener('st:view', e => {
    if (e.detail !== 'respirar') return;
    const card = document.querySelector('#main .body .card'); if (!card || $('musOn')) return;
    const box = document.createElement('div'); box.className = 'card stmus';
    box.innerHTML = `<label class="sw" for="musOn"><span>${LL('Música de fondo', 'Background music', 'Música de fundo')}<small>${LL('Suave, sube y baja con tu respiración', 'Soft, it rises and falls with your breath', 'Suave, sobe e desce com a sua respiração')}</small></span><input type="checkbox" id="musOn" role="switch" ${pref.on ? 'checked' : ''}></label>
      <label class="mvol" for="musVol"${pref.on ? '' : ' hidden'}><span>${LL('Volumen', 'Volume', 'Volume')}</span><input class="range" type="range" min="5" max="100" step="5" id="musVol" value="${pref.vol}"></label>`;
    card.insertAdjacentElement('afterend', box);
    $('musOn').onchange = ev => {
      pref.on = ev.target.checked; savePref(); box.querySelector('.mvol').hidden = !pref.on;
      const running = $('brbtn') && $('brbtn').dataset.on === '1';
      if (pref.on && running) start(); else if (!pref.on) stop();
    };
    $('musVol').oninput = ev => {
      pref.vol = +ev.target.value; savePref();
      if (ac && playing) { const now = ac.currentTime; master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(vol(), now, .1) }
    };
  });
  // saber si la respiración está en marcha para encender la música a mitad de sesión
  document.addEventListener('st:breath', e => { const b = $('brbtn'); if (b) b.dataset.on = e.detail && e.detail.on ? '1' : '' });
})();
