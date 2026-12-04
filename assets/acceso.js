(function () {
  var CLAVE = 'bc_nombre';
  var cfg = window.BC_CONFIG || {};
  var partes = location.pathname.match(/lessons\/(\d+)/);
  var leccion = partes ? partes[1] : 'index';

  function leer() { try { return localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } }
  function guardar(n) { try { localStorage.setItem(CLAVE, n); } catch (e) {} }

  function enviar(evento) {
    if (!cfg.registroUrl) return;
    var datos = JSON.stringify({ nombre: leer(), leccion: leccion, evento: evento, fecha: new Date().toISOString() });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(cfg.registroUrl, new Blob([datos], { type: 'text/plain' }));
      else fetch(cfg.registroUrl, { method: 'POST', mode: 'no-cors', body: datos });
    } catch (e) {}
  }

  function estilo() {
    var s = document.createElement('style');
    s.textContent = '.bc-velo{position:fixed;inset:0;background:rgba(10,12,16,.82);display:flex;align-items:center;justify-content:center;z-index:9999;font-family:Inter,system-ui,sans-serif}' +
      '.bc-caja{background:#fff;color:#1d1d1f;border-radius:14px;padding:28px;width:min(340px,90vw);box-shadow:0 10px 40px rgba(0,0,0,.3)}' +
      '.bc-caja h2{margin:0 0 6px;font-size:20px}.bc-caja p{margin:0 0 16px;color:#6e6e73;font-size:14px}' +
      '.bc-caja input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d2d2d7;border-radius:8px;font-size:16px;margin-bottom:12px}' +
      '.bc-btn{background:#1d1d1f;color:#fff;border:0;border-radius:8px;padding:10px 16px;font-size:15px;cursor:pointer;width:100%}' +
      '.bc-fin{position:fixed;right:16px;bottom:16px;z-index:9998;width:auto}.bc-fin[disabled]{background:#6e6e73;cursor:default}' +
      '.bc-quien{position:fixed;left:16px;bottom:16px;z-index:9998;font:12px Inter,system-ui,sans-serif;color:#6e6e73;background:rgba(255,255,255,.85);padding:4px 8px;border-radius:6px;cursor:pointer}';
    document.head.appendChild(s);
  }

  function pedirNombre(listo) {
    var velo = document.createElement('div');
    velo.className = 'bc-velo';
    velo.innerHTML = '<form class="bc-caja"><h2>Welcome</h2><p>What is your name?</p><input required maxlength="30" autocomplete="given-name"><button class="bc-btn" type="submit">Start</button></form>';
    document.body.appendChild(velo);
    var input = velo.querySelector('input');
    input.focus();
    velo.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = input.value.trim();
      if (!n) return;
      guardar(n);
      velo.remove();
      listo();
    });
  }

  function interfaz() {
    var quien = document.createElement('div');
    quien.className = 'bc-quien';
    quien.textContent = leer() + ' · change';
    quien.title = 'Change name';
    quien.addEventListener('click', function () { pedirNombre(function () { quien.textContent = leer() + ' · change'; enviar('entro'); }); });
    document.body.appendChild(quien);
    if (leccion === 'index') return;
    var clave = 'bc_fin_' + leccion;
    var hecho = false;
    try { hecho = localStorage.getItem(clave) === '1'; } catch (e) {}
    var b = document.createElement('button');
    b.className = 'bc-btn bc-fin';
    b.textContent = hecho ? 'Lesson done' : 'I finished this lesson';
    b.disabled = hecho;
    b.addEventListener('click', function () {
      enviar('termino');
      try { localStorage.setItem(clave, '1'); } catch (e) {}
      b.textContent = 'Lesson done';
      b.disabled = true;
    });
    document.body.appendChild(b);
  }

  function iniciar() {
    estilo();
    if (leer()) { enviar('entro'); interfaz(); }
    else pedirNombre(function () { enviar('entro'); interfaz(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
