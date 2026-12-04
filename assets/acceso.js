(function () {
  var CLAVE = 'bc_nombre';
  var cfg = window.BC_CONFIG || {};
  var partes = location.pathname.match(/lessons\/(\d+)/);
  var leccion = partes ? partes[1] : 'index';

  function leer() { try { return localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } }
  function guardar(n) { try { localStorage.setItem(CLAVE, n); } catch (e) {} }

  function horaLocal() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function zonaLocal() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }

  function enviar(evento) {
    if (!cfg.registroUrl) return;
    var datos = JSON.stringify({ nombre: leer(), leccion: leccion, evento: evento, fecha: new Date().toISOString(), local: horaLocal(), zona: zonaLocal() });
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
    velo.innerHTML = '<form class="bc-caja"><h2>Register</h2><p>Write your name to start the course.</p><input required maxlength="30" autocomplete="given-name"><button class="bc-btn" type="submit">Register</button></form>';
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
    quien.addEventListener('click', function () { pedirNombre(function () { quien.textContent = leer() + ' · change'; personalizar(); enviar('entro'); }); });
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
      candados();
      personalizar();
    });
    document.body.appendChild(b);
  }

  function terminada(n) { try { return n < 1 || localStorage.getItem('bc_fin_' + n) === '1'; } catch (e) { return false; } }

  function numeroDe(a) {
    var m = (a.getAttribute('href') || '').match(/^(?:\.\.\/|lessons\/)(\d+)\/?$/);
    return m ? Number(m[1]) : 0;
  }

  function candados() {
    var enlaces = document.querySelectorAll('a[href]');
    for (var i = 0; i < enlaces.length; i++) {
      var a = enlaces[i], n = numeroDe(a);
      if (!n) continue;
      var abierta = terminada(n - 1);
      a.style.pointerEvents = abierta ? '' : 'none';
      a.style.opacity = abierta ? '' : '0.35';
      a.setAttribute('aria-disabled', abierta ? 'false' : 'true');
      if (!abierta) a.title = 'Finish lesson ' + (n - 1) + ' first';
    }
  }

  function bloquearLeccion() {
    var n = Number(leccion);
    if (!n || terminada(n - 1)) return false;
    enviar('bloqueado');
    var velo = document.createElement('div');
    velo.className = 'bc-velo';
    velo.innerHTML = '<div class="bc-caja"><h2>Lesson locked</h2><p>Finish lesson ' + (n - 1) + ' and press "I finished this lesson" to open this one.</p><a class="bc-btn" style="display:block;text-align:center;text-decoration:none" href="../' + (n - 1) + '/">Go to lesson ' + (n - 1) + '</a></div>';
    document.body.appendChild(velo);
    return true;
  }

  function personalizar() {
    var n = leer();
    if (!n) return;
    var h1 = document.querySelector('h1');
    if (!h1) return;
    if (!h1.dataset.original) h1.dataset.original = h1.textContent;
    var saludo = document.getElementById('bc-saludo');
    if (!saludo) {
      saludo = document.createElement('p');
      saludo.id = 'bc-saludo';
      saludo.style.cssText = 'margin:6px 0 0;font-weight:600;opacity:.9';
      h1.insertAdjacentElement('afterend', saludo);
    }
    if (leccion === 'index') {
      h1.textContent = n + "'s " + h1.dataset.original;
      var sig = 1;
      while (terminada(sig)) sig++;
      saludo.textContent = 'Hi ' + n + '! ' + (sig > 7 ? 'You finished the whole course. Amazing work.' : (sig === 1 ? 'Start with lesson 1 when you are ready.' : 'Next up for you: lesson ' + sig + '.'));
    } else {
      saludo.textContent = terminada(Number(leccion)) ? 'Well done, ' + n + '. This lesson is finished.' : "Let's go, " + n + '. Finish the challenges, then press "I finished this lesson".';
    }
  }

  function arrancar() {
    enviar('entro');
    if (bloquearLeccion()) return;
    interfaz();
    candados();
    personalizar();
    new MutationObserver(function () { candados(); if (!document.getElementById('bc-saludo')) personalizar(); }).observe(document.body, { childList: true, subtree: true });
  }

  function iniciar() {
    estilo();
    if (leer()) arrancar();
    else if (leccion !== 'index') location.replace('../../');
    else pedirNombre(arrancar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
