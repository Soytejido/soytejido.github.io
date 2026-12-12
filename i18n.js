/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · idioma (español / inglés / portugués) y accesibilidad (tamaño de letra). Se carga primero. */
(function () {
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  const LANGS = ['es', 'en', 'pt'];
  let lang = get('soytejido-lang');
  if (!LANGS.includes(lang)) {
    // sin elección guardada: portugués si el teléfono está en portugués; si no, español
    const nl = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    lang = /^pt\b/i.test(nl) ? 'pt' : 'es';
  }
  window.LANG = lang;
  // L(es, en, pt): en portugués usa el tercer texto o lo busca en pt.js por el texto en español
  window.L = (es, en, pt) => lang === 'en' ? en : lang === 'pt' ? (pt != null ? pt : (((window.PT || {}).ui || {})[es] || es)) : es;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;

  /* Tamaño de letra */
  const SIZES = { normal: 1, grande: 1.15, 'muy-grande': 1.3 };
  const applySize = s => { document.documentElement.style.zoom = SIZES[s] || 1; document.documentElement.dataset.letra = s };
  applySize(get('soytejido-letra') || 'normal');

  if (lang === 'en') document.write('<script src="en.js"><\/script>');
  if (lang === 'pt') document.write('<script src="pt.js"><\/script>');
  const DICT = () => (lang === 'pt' ? window.PT : window.EN) || {};
  const LOC = lang === 'pt' ? 'pt-BR' : 'en-US';

  function translator() {
    const D = DICT().ui || {}, C = DICT().content || {};
    const WD = lang === 'pt' ? { D: 'D', L: 'S', M: 'T', X: 'Q', J: 'Q', V: 'S', S: 'S' } : { D: 'S', L: 'M', M: 'T', X: 'W', J: 'T', V: 'F', S: 'S' };
    const pat = s => s.replace(/\d+/g, '#');
    function T(s, el) {
      if (!s) return null;
      const t = s.trim(); if (!t) return null;
      if (D[t]) return D[t];
      if (el && t.length === 1 && el.closest && el.closest('.strip')) return WD[t] || null;
      const nums = t.match(/\d+/g);
      if (nums && D[pat(t)]) { let i = 0; return D[pat(t)].replace(/#/g, () => nums[i++] ?? '') }
      if (/^[“"].*[”"]$/.test(t)) { const x = T(t.slice(1, -1)); if (x) return '“' + x + '”' }
      if (/[.:]$/.test(t)) { const x = T(t.slice(0, -1)); if (x) return x + t.slice(-1) }
      if (t.includes(' · ')) {
        const p = t.split(' · ');
        for (let k = 0; k < p.length; k++) {
          const tail = p.slice(k).join(' · '), tt = D[tail] || C[tail] || (D[pat(tail)] ? T(tail) : null);
          if (tt) { const head = p.slice(0, k).map(x => T(x) || x); return [...head, tt].join(' · ') }
        }
        const all = p.map(x => T(x) || x); if (all.join(' · ') !== t) return all.join(' · ');
      }
      if (/^Para ti · /.test(t)) return null;
      return null;
    }
    const skip = el => !el || el.closest('textarea,script,style,[data-user],.hist div,.frase,.tl b,.tl span');
    function tx(node) {
      if (node.nodeType === 3) {
        const el = node.parentElement; if (skip(el)) return;
        const v = node.nodeValue, r = T(v, el);
        if (r && r !== v.trim()) node.nodeValue = v.replace(v.trim(), r);
        return;
      }
      if (node.nodeType === 1 && node.tagName === 'TEXTAREA') { const v = node.getAttribute('placeholder'), r = v && T(v); if (r) node.setAttribute('placeholder', r); return }
      if (node.nodeType !== 1 || skip(node)) return;
      ['placeholder', 'aria-label', 'title'].forEach(a => { const v = node.getAttribute(a); if (v) { const r = T(v); if (r) node.setAttribute(a, r) } });
      node.childNodes.forEach(tx);
    }
    tx(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') { tx(m.target); return }
      m.addedNodes.forEach(tx);
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.T = T;
  }

  if (lang !== 'es') {
    // fechas en el idioma elegido aunque el código pida 'es'
    const tl = Date.prototype.toLocaleDateString, ts = Date.prototype.toLocaleString;
    Date.prototype.toLocaleDateString = function (l, o) { return tl.call(this, l === 'es' ? LOC : l, o) };
    Date.prototype.toLocaleString = function (l, o) { return ts.call(this, l === 'es' ? LOC : l, o) };
    // la voz lee en el idioma elegido
    try {
      const d = Object.getOwnPropertyDescriptor(SpeechSynthesisUtterance.prototype, 'lang');
      if (d && d.set) Object.defineProperty(SpeechSynthesisUtterance.prototype, 'lang', { get: d.get, set(v) { d.set.call(this, /^es/.test(v) ? LOC : v) }, configurable: true });
    } catch (e) {}
    document.addEventListener('st:ready', () => {
      const C = DICT().content || {}, tr = s => (typeof s === 'string' && C[s]) || s;
      window.ST.A.forEach(a => {
        a.title = tr(a.title); a.et = tr(a.et);
        a.b.forEach(b => {
          ['x', 'l', 'by', 'add'].forEach(k => { if (b[k]) b[k] = tr(b[k]) });
          if (b.items) b.items = b.items.map(it => Array.isArray(it) ? it.map(tr) : tr(it));
          (b.fields || []).forEach(f => { f.l = tr(f.l) });
        });
      });
    });
    document.addEventListener('DOMContentLoaded', translator);
  }

  /* Ajustes: idioma y tamaño de letra, en la hoja de la app */
  document.addEventListener('st:ready', () => {
    const sh = document.getElementById('sheet'); if (!sh) return;
    const close = document.getElementById('shClose').closest('.row');
    const d = document.createElement('div');
    const cur = get('soytejido-letra') || 'normal';
    d.innerHTML = `<h4>${L('Idioma', 'Language', 'Idioma')}</h4><div class="chips" role="radiogroup">${[['es', 'Español'], ['en', 'English'], ['pt', 'Português']].map(([k, l]) => `<label><input type="radio" name="lang" value="${k}" ${k === lang ? 'checked' : ''}>${l}</label>`).join('')}</div>
      ${lang === 'en' ? '<p class="note">Preliminary translation of the original Spanish journal.</p>' : lang === 'pt' ? '<p class="note">Tradução preliminar da bitácora original em espanhol.</p>' : ''}
      <h4>${L('Tamaño de letra', 'Text size', 'Tamanho da letra')}</h4><div class="chips" role="radiogroup">${[['normal', L('Normal', 'Normal', 'Normal')], ['grande', L('Grande', 'Large', 'Grande')], ['muy-grande', L('Muy grande', 'Extra large', 'Muito grande')]].map(([k, l]) => `<label><input type="radio" name="letra" value="${k}" ${k === cur ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
    const slot = document.getElementById('slotLang'); slot ? slot.appendChild(d) : sh.firstElementChild.insertBefore(d, close);
    d.addEventListener('change', e => {
      if (e.target.name === 'lang') { set('soytejido-lang', e.target.value); location.reload() }
      if (e.target.name === 'letra') { set('soytejido-letra', e.target.value); applySize(e.target.value) }
    });
  });
})();
