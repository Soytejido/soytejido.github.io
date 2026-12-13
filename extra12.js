/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Prohibida su copia, modificación o redistribución sin autorización escrita. Ver LICENSE. */
/* Soy Tejido · Botón «Atrás» en la barra de arriba (a la izquierda del nombre).
   Aparece en todas las pantallas menos el inicio. Vuelve a la pantalla anterior dentro de la app;
   si la persona entró directo a una pantalla (enlace, recordatorio), lleva al inicio en vez de salir de la app.
   Se carga antes del guion principal. */
(function () {
  const LL = (es, en, pt) => (window.L ? window.L(es, en, pt) : es);
  const cur = () => location.hash.slice(1) || 'inicio';
  // pantallas visitadas en esta sesión de la app, para saber si «atrás» sigue dentro de Soy Tejido
  const stack = [cur()];
  addEventListener('hashchange', () => {
    const h = cur();
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop();
    else if (stack[stack.length - 1] !== h) stack.push(h);
  });

  function goBack() {
    if (stack.length > 1) history.back();
    else location.replace('#inicio');
  }

  function mount() {
    const home = document.querySelector('.top .home'); if (!home || document.getElementById('backTop')) return;
    const b = document.createElement('button');
    b.id = 'backTop'; b.type = 'button'; b.className = 'mbtn backtop';
    b.setAttribute('aria-label', LL('Atrás: volver a la pantalla anterior', 'Back: return to the previous screen', 'Voltar: ir para a tela anterior'));
    b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${LL('Atrás', 'Back', 'Voltar')}</span>`;
    b.addEventListener('click', goBack);
    home.parentNode.insertBefore(b, home);
    sync();
  }
  function sync() {
    const b = document.getElementById('backTop'); if (!b) return;
    const on = cur() !== 'inicio';
    b.hidden = !on;
    document.body.classList.toggle('hasback', on);
  }
  document.addEventListener('st:ready', mount);
  document.addEventListener('st:view', () => { mount(); sync() });
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);

  const css = document.createElement('style');
  css.textContent = `
.top .backtop{padding:0 12px 0 8px;gap:3px;margin-left:0!important}
.top .backtop[hidden]{display:none}
@media(max-width:520px){
 body.hasback .top{gap:6px;padding-left:max(12px,env(safe-area-inset-left));padding-right:max(12px,env(safe-area-inset-right))}
 body.hasback .top .sltop+.mbtn{margin-left:6px!important}
 .top .backtop{padding:0 10px 0 6px}
 body.hasback .top .home{gap:0;padding-left:0}
 body.hasback .top .home svg{display:none}
}
@media(max-width:360px){body.hasback .top #appLbl{display:none}body.hasback .top #appBtn{padding:0 10px}}
@media(max-width:520px){html[data-letra=grande] body.hasback .top #appLbl,html[data-letra=muy-grande] body.hasback .top #appLbl{display:none}html[data-letra=grande] body.hasback .top #appBtn,html[data-letra=muy-grande] body.hasback .top #appBtn{padding:0 10px}}
@media(max-width:340px){html[data-letra=grande] .top .backtop span{display:none}}
@media(max-width:400px){html[data-letra=muy-grande] .top .backtop span{display:none}html[data-letra=muy-grande] .top .backtop{padding:0 10px}}
`;
  document.head.appendChild(css);
})();
