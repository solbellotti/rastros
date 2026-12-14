/* rastros — mapa animado, archivo colectivo, páginas de memoriales y logo */
(function () {
  'use strict';
  var app = document.getElementById('app');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, cls, css) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; }

  var pendiente = { punto: null, memorial: null };

  /* ================= LOGO (mismo tamaño siempre, cambia el color) ================= */
  var logo = document.querySelector('#ui-global .logo');
  var enQS = false;
  function logoQS() {
    // en “¿Quiénes somos?” el logo va en blanco sobre la foto y se va con ella al scrollear,
    // así nunca queda encima de los textos de la página
    if (!enQS) { logo.style.transform = ''; return; }
    var z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1;
    logo.style.transform = 'translateY(' + (-window.scrollY / z) + 'px)';
  }
  window.addEventListener('scroll', logoQS, { passive: true });

  /* ================= MAPA ================= */
  var mapa = $('#s-mapa');
  var cards = $$('.mp-card', mapa), pts = $$('.mp-pt', mapa);
  var abierta = null, tCerrar = null;
  function mostrar(i) {
    if (pts[i].classList.contains('off')) return;
    clearTimeout(tCerrar);
    if (abierta === i) return;
    ocultar(true);
    abierta = i;
    cards[i].classList.add('on'); pts[i].classList.add('on');
  }
  function ocultar(ya) {
    clearTimeout(tCerrar);
    var go = function () {
      if (abierta === null) return;
      cards[abierta].classList.remove('on'); pts[abierta].classList.remove('on'); abierta = null;
    };
    if (ya) go(); else tCerrar = setTimeout(go, 220);
  }
  pts.forEach(function (p, i) {
    p.addEventListener('mouseenter', function () { mostrar(i); });
    p.addEventListener('mouseleave', function () { ocultar(); });
    p.addEventListener('click', function (e) { e.stopPropagation(); location.hash = p.dataset.s; });
  });
  cards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { clearTimeout(tCerrar); });
    c.addEventListener('mouseleave', function () { ocultar(); });
  });
  mapa.addEventListener('click', function (e) { if (!e.target.closest('.mp-card,.mp-pt')) ocultar(true); });

  /* ---- zoom (botones + / − como en Google Maps, arrastrar para moverse) ---- */
  (function () {
    var clip = document.createElement('div'); clip.className = 'mp-clip';
    var zw = document.createElement('div'); zw.className = 'mp-zoom'; clip.appendChild(zw);
    var zin = document.createElement('div'); zin.className = 'mp-zoom-in'; zw.appendChild(zin);
    var mundos = $$('.mp-mundo', mapa);
    mapa.insertBefore(clip, mundos[0]);
    mundos.forEach(function (m) { zin.appendChild(m); });
    var PASOS = [1, 1.5, 2.25, 3.4, 5, 7.5, 11], k = 0, s = 1, tx = 0, ty = 0;
    var s0 = 1, tAnim = null, hd = false, fotosZ = false; // s0: zoom "real" (CSS zoom, se dibuja nítido a cualquier tamaño)
    var bMas = $('#mp-zmas'), bMenos = $('#mp-zmenos'), bReset = $('#mp-zreset');
    function limitar() {
      var M = window.mapaVista;   // celular: se ve solo una parte del ancho, así que el mapa se puede correr de costado
      if (M) {
        tx = Math.min(M.L - 150 * s, Math.max(M.R - 1290 * s, tx));
        ty = s === 1 ? 0 : Math.min(450 - 90 * s, Math.max(450 - 850 * s, ty));
        return;
      }
      tx = Math.min(720 - 250 * s, Math.max(720 - 1200 * s, tx));
      ty = Math.min(450 - 90 * s, Math.max(450 - 850 * s, ty));
      if (s === 1) { tx = 0; ty = 0; }
    }
    function fijar() { // deja el mapa dibujado con zoom real, sin escalas de transform
      clearTimeout(tAnim); tAnim = null;
      zw.classList.remove('anim');
      if (window.mapaVista) { // celular: solo escala por transform (el zoom real gasta demasiada memoria en el iPhone)
        zin.style.zoom = 1; s0 = 1;
        zw.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px) scale(' + s + ')';
        return;
      }
      zin.style.zoom = s; s0 = s;
      zw.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
      $$('#mpblur feGaussianBlur', mapa).forEach(function (g) { g.setAttribute('stdDeviation', (1.526 / Math.pow(s, 0.9)).toFixed(3)); });
    }
    function pintarZ(anim) {
      limitar();
      mapa.style.setProperty('--zs', s); mapa.style.setProperty('--zi', Math.pow(s, -0.75).toFixed(3));
      // fotos del zoom: cuanto más cerca, un poco más grandes
      mapa.style.setProperty('--zf', Math.max(1, 1 + 0.15 * Math.log2(s / 2.25)).toFixed(3));
      mapa.classList.toggle('zoom', s > 1);
      mapa.classList.toggle('zoom-cerca', s >= 2.2);
      if (s > 1 && !hd && !window.mapaVista) { hd = true; var gl = $('.mp-glow img', mapa); var im = new Image(); im.onload = function () { gl.src = im.src; }; im.src = 'assets/img/mapa/glow-hd.webp'; }
      if (s >= 1.5 && !fotosZ) { fotosZ = true; $$('.zc-f', mapa).forEach(function (f) { f.src = f.dataset.src; }); }
      mapa.classList.toggle('zoom-max', s >= 3.2);
      bMas.disabled = k === (window.mapaVista ? 3 : PASOS.length - 1); bMenos.disabled = k === 0; bReset.hidden = k === 0;
      if (!anim) { fijar(); return; }
      // transición suave (escala por transform); al terminar se redibuja nítido con zoom real
      zw.classList.add('anim');
      zw.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + (s / s0) + ')';
      clearTimeout(tAnim); tAnim = setTimeout(fijar, 580);
    }
    function zoomA(nk, px, py) {
      if (tAnim) fijar();
      nk = Math.max(0, Math.min(window.mapaVista ? 3 : PASOS.length - 1, nk));
      var s2 = PASOS[nk];
      if (px == null) { if (k === 0) { px = 790; py = 470; } else { px = 720; py = 450; } }
      tx = px - (px - tx) * (s2 / s); ty = py - (py - ty) * (s2 / s);
      k = nk; s = s2; pintarZ(true);
    }
    bMas.addEventListener('click', function (e) { e.stopPropagation(); zoomA(k + 1); });
    bMenos.addEventListener('click', function (e) { e.stopPropagation(); zoomA(k - 1); });
    bReset.addEventListener('click', function (e) { e.stopPropagation(); zoomA(0); });
    function local(e) { var r = mapa.getBoundingClientRect(), z = r.width / mapa.offsetWidth; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; }
    // ir directo a Cromañón
    var pista = $('.zc-pista', mapa);
    if (pista) pista.addEventListener('click', function (e) {
      e.stopPropagation(); if (tAnim) fijar();
      // centro del punto en coordenadas de la sección
      var cx = 884 * 0.7857 + 154.05, cy = 722 * 0.7857 + 53.42;
      k = 4; s = PASOS[k]; tx = 720 - cx * s; ty = 490 - cy * s; pintarZ(true);
    });
    // acercar con doble clic o con el pellizco del trackpad
    mapa.addEventListener('dblclick', function (e) {
      if (e.target.closest('.mp-filtro,.mp-cat,.mp-guard,.mp-card,.mp-zoombtns,.mp-info,.zc-f,.q-btn')) return;
      var p = local(e); zoomA(k + 1, p[0], p[1]);
    });
    var acum = 0;
    mapa.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) {
        // con zoom, deslizar con dos dedos (o la rueda) mueve el mapa, sin tener que hacer clic
        if (s === 1) return;
        e.preventDefault();
        if (tAnim) fijar();
        var r = mapa.getBoundingClientRect(), z = r.width / mapa.offsetWidth;
        var f = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? 400 : 1);
        var dx = e.deltaX * f / z, dy = e.deltaY * f / z;
        if (e.shiftKey && !dx) { dx = dy; dy = 0; }
        tx -= dx; ty -= dy; limitar();
        zw.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
        return;
      }
      e.preventDefault(); acum += e.deltaY;
      if (Math.abs(acum) > 40) { var p = local(e); zoomA(k + (acum < 0 ? 1 : -1), p[0], p[1]); acum = 0; }
    }, { passive: false });
    // arrastrar
    var drag = null;
    mapa.addEventListener('pointerdown', function (e) {
      if ((s === 1 && !window.mapaVista) || e.button !== 0) return;
      if (e.target.closest('.mp-filtro,.mp-cat,.mp-guard,.mp-card,.mp-zoombtns,.mp-info,.mp-pt,.mp-nom,.zc-pista,.zc-f,.q-btn')) return;
      if (tAnim) fijar();
      var p = local(e); drag = { x: p[0], y: p[1], tx: tx, ty: ty, mov: false };
      mapa.classList.add('arrastrando');
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var p = local(e); tx = drag.tx + p[0] - drag.x; ty = drag.ty + p[1] - drag.y;
      if (Math.abs(p[0] - drag.x) + Math.abs(p[1] - drag.y) > 3) drag.mov = true;
      limitar(); zw.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
    });
    window.addEventListener('pointerup', function () { drag = null; mapa.classList.remove('arrastrando'); });
    window.addEventListener('hashchange', function () { if (location.hash !== '#mapa' && k) { k = 0; s = 1; tx = 0; ty = 0; pintarZ(false); fijar(); } });
    // pellizcar con dos dedos (celular): zoom continuo, centrado entre los dedos
    var pz = null;
    function centroDedos(t) {
      var r = mapa.getBoundingClientRect(), z = r.width / mapa.offsetWidth;
      return [((t[0].clientX + t[1].clientX) / 2 - r.left) / z, ((t[0].clientY + t[1].clientY) / 2 - r.top) / z,
        Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1];
    }
    mapa.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 2) return;
      if (e.target.closest('.m-ctrl,.mp-zoombtns,.mp-card')) return;
      if (tAnim) fijar();
      drag = null;
      var c = centroDedos(e.touches); pz = { s: s, tx: tx, ty: ty, x: c[0], y: c[1], d: c[2] };
      mapa.classList.add('arrastrando');
    }, { passive: true });
    mapa.addEventListener('touchmove', function (e) {
      if (!pz || e.touches.length !== 2) return;
      e.preventDefault();
      var c = centroDedos(e.touches);
      var s2 = Math.max(1, Math.min(PASOS[window.mapaVista ? 3 : PASOS.length - 1], pz.s * c[2] / pz.d));
      tx = c[0] - (pz.x - pz.tx) * (s2 / pz.s); ty = c[1] - (pz.y - pz.ty) * (s2 / pz.s); s = s2;
      limitar();
      mapa.classList.toggle('zoom', s > 1);
      zw.classList.remove('anim');
      zw.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + (s / s0) + ')';
    }, { passive: false });
    function finPinch() {
      if (!pz) return;
      pz = null; mapa.classList.remove('arrastrando');
      var mejor = 0;
      PASOS.forEach(function (p, i) { if (Math.abs(Math.log(p / s)) < Math.abs(Math.log(PASOS[mejor] / s))) mejor = i; });
      k = mejor; pintarZ(true);  // se acomoda suave al paso de zoom más cercano
    }
    mapa.addEventListener('touchend', function (e) { if (e.touches.length < 2) finPinch(); });
    mapa.addEventListener('touchcancel', finPinch);
    // en iPhone, que el pellizco haga zoom en el mapa y no en toda la página
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { mapa.addEventListener(ev, function (e) { e.preventDefault(); }); });
    pintarZ(false);
    window.mapaRepintar = function () { pintarZ(false); };
    // celular: al entrar, el mapa arranca centrado en la zona con más memoriales
    window.mapaCentrar = function (x) { if (k === 0) { tx = 720 - x; } pintarZ(false); };
  })();

  /* ---- fotos del zoom: al hacer clic se abren en un pop-up tipo carrusel ---- */
  (function () {
    var pop = $('#mp-fpop', mapa); if (!pop) return;
    var track = $('.mp-ftrack', pop), dots = $('.mp-fdots', pop), cont = $('.mp-fcont', pop);
    var bPrev = $('.mp-ffl.prev', pop), bNext = $('.mp-ffl.next', pop), origen = null;
    var fotos = [], idx = 0;
    function ir(n) {
      idx = Math.max(0, Math.min(fotos.length - 1, n));
      track.style.transform = 'translateX(' + (-100 * idx) + '%)';
      $$('i', dots).forEach(function (d, k) { d.classList.toggle('on', k === idx); });
      cont.textContent = (idx + 1) + ' / ' + fotos.length;
      bPrev.disabled = idx === 0; bNext.disabled = idx === fotos.length - 1;
    }
    function abrir(f) {
      var slug = f.dataset.s, c = $('.mp-card[data-slug="' + slug + '"]', mapa);
      fotos = $$('.zc-f[data-s="' + slug + '"]', mapa).map(function (x) { return x.dataset.src; });
      track.innerHTML = ''; dots.innerHTML = '';
      fotos.forEach(function (src) {
        var im = document.createElement('img'); im.src = src; im.alt = ''; im.decoding = 'async'; track.appendChild(im);
        dots.appendChild(document.createElement('i'));
      });
      pop.classList.toggle('una', fotos.length < 2);
      var nom = c ? $('strong', c).textContent : '';
      $('.mp-fnom', pop).textContent = nom;
      $('.mp-fdir', pop).textContent = c ? $('.mp-dir b', c).textContent : '';
      $('.mp-fbar', pop).textContent = c ? $('.mp-dir small', c).textContent : '';
      $('.mp-fver', pop).href = '#' + slug;
      $$('img', track).forEach(function (im, k) { im.alt = 'Foto ' + (k + 1) + ' de ' + nom; });
      track.style.transition = 'none'; ir(fotos.indexOf(f.dataset.src)); void track.offsetWidth; track.style.transition = '';
      origen = f;
      app.appendChild(pop); pop.classList.add('open'); pop.setAttribute('aria-hidden', 'false');
      bNext.disabled ? $('.q-x', pop).focus({ preventScroll: true }) : bNext.focus({ preventScroll: true });
    }
    function cerrar() {
      if (!pop.classList.contains('open')) return;
      pop.classList.remove('open'); pop.setAttribute('aria-hidden', 'true');
    }
    $$('.zc-f', mapa).forEach(function (f) {
      f.setAttribute('role', 'button'); f.setAttribute('tabindex', '-1');
      f.addEventListener('click', function (e) { e.stopPropagation(); if (mapa.classList.contains('zoom-cerca')) abrir(f); });
    });
    bPrev.addEventListener('click', function () { ir(idx - 1); });
    bNext.addEventListener('click', function () { ir(idx + 1); });
    pop.addEventListener('click', function (e) { if (!e.target.closest('.mp-fcard') || e.target.closest('.q-x') || e.target.closest('.mp-fver')) cerrar(); });
    document.addEventListener('keydown', function (e) {
      if (!pop.classList.contains('open')) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowLeft') ir(idx - 1);
      if (e.key === 'ArrowRight') ir(idx + 1);
    });
    document.addEventListener('ruta', cerrar);
    // deslizar con el trackpad o el dedo también pasa de foto
    var acc = 0, tAcc = null;
    pop.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); acc += e.deltaX; clearTimeout(tAcc); tAcc = setTimeout(function () { acc = 0; }, 180);
      if (Math.abs(acc) > 60) { ir(idx + (acc > 0 ? 1 : -1)); acc = 0; }
    }, { passive: false });
    var x0 = null;
    track.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    window.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ir(idx + (dx < 0 ? 1 : -1)); });
  })();

  /* ---- filtros: se cliquean (se pueden prender varios a la vez) ---- */
  var conSel = {}, tipSel = {};
  var cxs = $$('.mp-con .cx', mapa), tipos = $$('.mp-tipo', mapa);
  var noms = $$('.mp-nom, .mp-brotes path', mapa);
  function aplicarFiltros() {
    var tip = mapa.classList.contains('tipologias');
    var sel = tip ? tipSel : conSel, hay = Object.keys(sel).length > 0, vis = {};
    if (!tip) {
      cxs.forEach(function (c) {
        var on = !!conSel[c.dataset.cat]; c.classList.toggle('act', on);
        if (on) (c.dataset.ss || '').split(' ').forEach(function (x) { if (x) vis[x] = 1; });
      });
    } else {
      tipos.forEach(function (t) { var on = !!tipSel[t.dataset.cat]; t.classList.toggle('act', on); if (on) vis[t.dataset.s] = 1; });
    }
    mapa.classList.toggle('con-sel', !tip && hay);
    mapa.classList.toggle('tip-sel', tip && hay);
    noms.forEach(function (n) { n.classList.toggle('vis', !!vis[n.dataset.s]); });
    pts.forEach(function (p) { p.classList.toggle('off', hay && !vis[p.dataset.s]); });
    $$('.zc-f', mapa).forEach(function (f) { f.classList.toggle('off', hay && !vis[f.dataset.s]); });
    if (abierta !== null && pts[abierta].classList.contains('off')) ocultar(true);
    $$('.mp-cat.g-con', mapa).forEach(function (q) { q.classList.toggle('on', !!conSel[q.dataset.cat]); });
    $$('.mp-cat.g-tip', mapa).forEach(function (q) { q.classList.toggle('on', !!tipSel[q.dataset.cat]); });
  }
  var ultimaCon = null;
  $$('.mp-cat.g-con', mapa).forEach(function (b) {
    b.addEventListener('mouseenter', function () { mapa.setAttribute('data-info', b.dataset.cat); });
    b.addEventListener('mouseleave', function () { if (ultimaCon && conSel[ultimaCon]) mapa.setAttribute('data-info', ultimaCon); else mapa.removeAttribute('data-info'); });
    b.addEventListener('click', function () {
      var c = b.dataset.cat;
      if (conSel[c]) { delete conSel[c]; } else { conSel[c] = 1; ultimaCon = c; }
      aplicarFiltros();
    });
  });
  $$('.mp-cat.g-tip', mapa).forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.dataset.cat;
      if (tipSel[c]) delete tipSel[c]; else tipSel[c] = 1;
      aplicarFiltros();
    });
  });
  // pill: conexiones / tipologías (el filtro mayor, separado de los menores)
  var modoBtns = $$('.mp-pill button', mapa);
  function ponerModo(v) {
    modoBtns.forEach(function (b) { var on = b.dataset.modo === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    mapa.classList.toggle('tipologias', v === 'tipologias');
    app.classList.toggle('mp-tipologias', v === 'tipologias');
    conSel = {}; tipSel = {}; ultimaCon = null; mapa.removeAttribute('data-info');
    aplicarFiltros();
  }
  modoBtns.forEach(function (b) { b.addEventListener('click', function () { if (!b.classList.contains('on')) ponerModo(b.dataset.modo); }); });
  // "?" del mapa: pop-up con lo que significa cada filtro del modo elegido
  popQ($('#mp-q', mapa), $('#mp-qpop', mapa), function (pop) {
    pop.classList.toggle('tip', mapa.classList.contains('tipologias'));
    var sel = mapa.classList.contains('tipologias') ? tipSel : conSel;
    $$('.q-txt p', pop).forEach(function (p) { p.classList.toggle('act', !!sel[p.dataset.cat]); });
  });

  // filtro de guardados
  var bGuard = document.getElementById('mp-guard');
  function marcarGuardados() {
    var g = window.GUARD.lista();
    $$('[data-s]', mapa).forEach(function (e) { e.classList.toggle('gs', g.indexOf(e.dataset.s) >= 0); });
    $$('[data-ss]', mapa).forEach(function (e) {
      var n = e.getAttribute('data-ss').split(' ').filter(function (x) { return g.indexOf(x) >= 0; }).length;
      e.classList.toggle('gs', n >= 2);
    });
  }
  bGuard.addEventListener('click', function () {
    var on = !mapa.classList.contains('guardados');
    marcarGuardados(); mapa.classList.toggle('guardados', on); bGuard.classList.toggle('on', on); bGuard.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  document.addEventListener('guardados', marcarGuardados);

  var slugPunto = {};
  cards.forEach(function (c, i) { slugPunto[c.dataset.slug] = i; });

  function animarMapa() {
    ocultar(true);
    mapa.classList.remove('anim');
    void mapa.offsetWidth; // reinicia la animación cada vez que se entra
    mapa.classList.add('anim');
    if (pendiente.punto != null && slugPunto[pendiente.punto] != null) {
      var i = slugPunto[pendiente.punto];
      setTimeout(function () { mostrar(i); }, 3300);
    }
    pendiente.punto = null;
  }

  /* ================= GUARDAR DESDE LAS FICHAS ================= */
  function pintarGuardar() { $$('.guardar').forEach(function (b) { b.classList.toggle('gs', window.GUARD.tiene(b.dataset.s)); }); }
  /* confirmación antes de sacar un memorial de guardados */
  var conf = el('div', 'gd-conf'); conf.setAttribute('aria-hidden', 'true');
  conf.innerHTML = '<div class="gd-conf-card" role="alertdialog" aria-modal="true" aria-labelledby="gd-conf-t">'
    + '<p class="gd-conf-t g-r" id="gd-conf-t">¿Seguro que querés sacarlo de tus guardados?</p>'
    + '<p class="gd-conf-n g-l"></p>'
    + '<div class="gd-conf-bs"><button type="button" class="gd-conf-no cc">Cancelar</button><button type="button" class="gd-conf-si cc">Sí, sacarlo</button></div></div>';
  document.body.appendChild(conf);
  var confOk = null;
  function cerrarConf() { conf.classList.remove('open'); conf.setAttribute('aria-hidden', 'true'); confOk = null; }
  function confirmarQuitar(sl, ok) {
    var s = document.getElementById('s-' + sl);
    $('.gd-conf-n', conf).textContent = s ? s.dataset.nombre : '';
    confOk = ok; conf.classList.add('open'); conf.setAttribute('aria-hidden', 'false');
    setTimeout(function () { $('.gd-conf-no', conf).focus(); }, 30);
  }
  $('.gd-conf-no', conf).addEventListener('click', cerrarConf);
  $('.gd-conf-si', conf).addEventListener('click', function () { var f = confOk; cerrarConf(); if (f) f(); });
  conf.addEventListener('click', function (e) { if (e.target === conf) cerrarConf(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && conf.classList.contains('open')) cerrarConf(); });
  window.confirmarQuitar = confirmarQuitar;
  $$('.guardar').forEach(function (b) { b.addEventListener('click', function () {
    var sl = b.dataset.s;
    if (window.GUARD.tiene(sl)) confirmarQuitar(sl, function () { window.GUARD.alternar(sl); });
    else window.GUARD.alternar(sl);
  }); });
  document.addEventListener('guardados', pintarGuardar); pintarGuardar();

  /* ================= MIS GUARDADOS + PERFIL ================= */
  var grilla = $('#gd-grilla');
  function nombreDe(sl) { var s = $('#s-' + sl); return s ? s.dataset.nombre : sl; }
  function armarGuardados() {
    var g = window.GUARD.lista();
    grilla.innerHTML = '';
    if (!g.length) { grilla.appendChild(el('p', 'gd-vacio g-l')).textContent = 'Todavía no guardaste memoriales. Tocá el marcador de una ficha para guardarla.'; }
    g.forEach(function (sl) {
      var orig = $('#s-' + sl); if (!orig) return;
      var a = el('a', 'gd-item'); a.href = '#' + sl;
      var mini = el('div', 'gd-mini');
      var c = orig.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('data-route'); c.classList.remove('on', 'fade-in');
      c.style.height = '1100px';
      $$('[id]', c).forEach(function (n) { n.removeAttribute('id'); });
      $$('.guardar,.ir,.ir-pill,.sumate,.rev,.ff,.ln,.sm-parche', c).forEach(function (n) { n.remove(); });
      $$('.ft.tw,.ft.fd,.ft.pa', c).forEach(function (n) { n.classList.remove('tw', 'fd', 'pa'); });
      var im = $('.mem-img', c); if (im && im.dataset.src) im.src = im.dataset.src;
      mini.appendChild(c); a.appendChild(mini);
      var q = el('button', 'gd-quitar'); q.setAttribute('aria-label', 'Quitar de guardados');
      q.innerHTML = '<svg width="24" height="30" viewBox="0 0 34 42" aria-hidden="true"><path d="M3 3h28v36L17 29.5 3 39z"/></svg>';
      q.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); confirmarQuitar(sl, function () { window.GUARD.alternar(sl); }); });
      a.appendChild(q);
      var n = el('span', 'gd-nom cc'); n.textContent = nombreDe(sl); a.appendChild(n);
      grilla.appendChild(a);
    });
    var filas = Math.ceil(Math.max(g.length, 1) / 4);
    $('#s-guardados').style.height = Math.max(900, 264 + filas * 280 + 80) + 'px';
  }
  function pintarPerfil() {
    var g = window.GUARD.lista();
    var n = $('#s-perfil .pf-n-guard'); if (n) n.textContent = g.length;
    var l = $('#s-perfil .pf-guard-lista'); if (l) l.textContent = g.length ? g.map(nombreDe).join(', ') + '.' : 'Todavía no guardaste memoriales.';
  }
  document.addEventListener('guardados', function () { pintarPerfil(); if ($('#s-guardados').classList.contains('on')) armarGuardados(); });
  pintarPerfil();

  /* ================= ARCHIVO COLECTIVO ================= */
  var A = window.ARCHIVO || [];
  var com = $('#s-comunidad');
  var cont = $('#ar-luces');
  var luces = [];
  A.forEach(function (d, i) {
    // se reparten por el espacio libre a la derecha de los filtros (x 387–1059, y 193–877 en los datos)
    var lx = 500 + (d.x - 387) / (1059 - 387) * 780, ly = 150 + (d.y - 193) / (877 - 193) * 680;
    var b = el('button', 'luz', 'left:' + lx.toFixed(1) + 'px;top:' + ly.toFixed(1) + 'px');
    b.setAttribute('aria-label', d.t + ' — ' + d.a.replace(/^—\s*/, ''));
    b.appendChild(el('i', 'o')); b.appendChild(el('i', 'i')); b.appendChild(el('i', 'ring'));
    var pv = el('span', 'pv');
    d.w.forEach(function (w, k) {
      var s = el('span', k < 5 ? 'r' : 'l', 'left:' + w[1] + 'px;top:' + w[2] + 'px');
      var o = k < 5 ? 1 : Math.max(0.22, 0.81 - (k - 5) * 0.0185);
      s.style.setProperty('--o', o.toFixed(2));
      s.style.setProperty('--d', Math.min(k * 9, 420) + 'ms');
      s.textContent = w[0];
      pv.appendChild(s);
    });
    b.appendChild(pv);
    b.addEventListener('click', function () { abrirModal(i); });
    cont.appendChild(b);
    luces.push(b);
  });

  // filtros
  var activo = null;
  $$('.ar-pill', com).forEach(function (p) {
    p.addEventListener('click', function () {
      var t = p.dataset.tag;
      activo = activo === t ? null : t;
      $$('.ar-pill', com).forEach(function (q) { q.classList.toggle('on', q.dataset.tag === activo); });
      com.classList.toggle('filtrando', !!activo);
      luces.forEach(function (l, i) { l.classList.toggle('si', !!activo && A[i].tags.indexOf(activo) >= 0); });
    });
  });

  // etiqueta con borde festoneado (como en Figma)
  function tag(txt) {
    var t = el('span', 'tag');
    var s = el('span'); s.textContent = txt; t.appendChild(s);
    return t;
  }
  function festonear(t) {
    var w = t.offsetWidth; if (!w) return;
    var r = 7.15, paso = 8.1, n = Math.max(2, Math.ceil((w - 2 * r) / paso) + 1);
    paso = (w - 2 * r) / (n - 1);
    var dy = [0, 1, 1.5, 1.5, 1, 0, 1, 1.5];
    var c = '', f = '';
    for (var k = 0; k < n; k++) {
      var cx = (r + k * paso).toFixed(2), cy = (r + dy[k % dy.length] * 0.6).toFixed(2);
      c += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
    }
    t.insertAdjacentHTML('afterbegin', '<svg width="' + w + '" height="16" viewBox="0 0 ' + w + ' 16" aria-hidden="true">' +
      '<g fill="none" stroke="#000" stroke-width=".6">' + c + '</g><g fill="#f9e697">' + c + '</g></svg>');
  }

  // modal
  var modal = $('#ar-modal'), pfModal = $('#pf-modal');
  function llenar(m, d, src) {
    $('.ar-foto', m).src = src;
    $('.ar-foto', m).alt = 'Foto del aporte: ' + d.t;
    $('.ar-fecha', m).textContent = d.f;
    $('.ar-titulo', m).textContent = d.t;
    $('.ar-cita', m).textContent = d.q;
    $('.ar-autor', m).textContent = d.a;
    var tg = $('.ar-tags', m); tg.innerHTML = '';
    d.tags.forEach(function (x) { tg.appendChild(tag(x)); });
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); app.setAttribute('data-capa', 'modal');
    requestAnimationFrame(function () { $$('.tag', tg).forEach(festonear); });
  }
  function abrirModal(i) { llenar(modal, A[i], 'assets/img/aportes/a' + (i < 10 ? '0' : '') + i + '.webp'); }
  function cerrarModal() {
    [modal, pfModal].forEach(function (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); });
    if (!form.classList.contains('open')) app.removeAttribute('data-capa');
  }
  // aportes del perfil: “ver aporte →” abre el aporte con el mismo modal del archivo
  $$('.ver-aporte').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); var d = JSON.parse(b.dataset.aporte); llenar(pfModal, d, d.img); });
  });
  pfModal.addEventListener('click', function (e) { if (!e.target.closest('.ar-card')) cerrarModal(); });
  modal.addEventListener('click', function (e) { if (!e.target.closest('.ar-card')) cerrarModal(); });

  // formulario
  var form = $('#ar-form'), fm = $('.fm', form);
  var foto = $('.fm-foto', fm), file = $('input[type=file]', foto), prev = $('.fm-prev', foto);
  function verFoto(f) {
    if (!f || !/^image\/(jpeg|png)$/.test(f.type) || f.size > 10 * 1024 * 1024) return;
    var rd = new FileReader();
    rd.onload = function () { prev.src = rd.result; foto.classList.add('con'); };
    rd.readAsDataURL(f);
  }
  file.addEventListener('change', function () { verFoto(file.files[0]); });
  ['dragenter', 'dragover'].forEach(function (ev) { foto.addEventListener(ev, function (e) { e.preventDefault(); foto.classList.add('drag'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { foto.addEventListener(ev, function (e) { e.preventDefault(); foto.classList.remove('drag'); }); });
  foto.addEventListener('drop', function (e) { verFoto(e.dataTransfer.files[0]); });

  $$('.fm-op', fm).forEach(function (o) {
    o.addEventListener('click', function () { $$('.fm-op', fm).forEach(function (q) { q.classList.toggle('on', q === o && !o.classList.contains('on')); }); });
  });
  var ta = $('textarea', fm), cnt = $('.fm-cont', fm);
  ta.addEventListener('input', function () { cnt.textContent = ta.value.length + ' / 600'; });
  var fecha = $('input[name=fecha]', fm);
  fecha.addEventListener('input', function () {
    var v = fecha.value.replace(/\D/g, '').slice(0, 8);
    fecha.value = v.length > 4 ? v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4) : v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v;
  });
  var tags = $('.fm-tags', fm), mas = $('.fm-mas', fm);
  mas.addEventListener('click', function () {
    var inp = el('input'); inp.type = 'text'; inp.maxLength = 24; inp.setAttribute('aria-label', 'Nueva etiqueta');
    tags.insertBefore(inp, mas); mas.style.display = 'none'; inp.focus();
    function listo() {
      var v = inp.value.trim();
      if (v) { var t = tag(v); tags.insertBefore(t, inp); festonear(t); t.addEventListener('click', function () { t.remove(); }); t.title = 'Quitar'; }
      inp.remove(); mas.style.display = '';
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); listo(); } if (e.key === 'Escape') { inp.value = ''; listo(); } });
    inp.addEventListener('blur', listo);
  });

  function abrirForm(nombre) {
    fm.reset(); foto.classList.remove('con'); prev.removeAttribute('src'); cnt.textContent = '0 / 600';
    $$('.fm-op', fm).forEach(function (q) { q.classList.remove('on'); });
    $$('.tag', tags).forEach(function (t) { t.remove(); });
    $('input[name=memorial]', fm).value = nombre || '';
    form.classList.add('open'); form.setAttribute('aria-hidden', 'false'); app.setAttribute('data-capa', 'form');
  }
  function cerrarForm() { form.classList.remove('open'); form.setAttribute('aria-hidden', 'true'); if (!modal.classList.contains('open')) app.removeAttribute('data-capa'); }
  $('.fm-x', fm).addEventListener('click', cerrarForm);
  $('.fm-cancel', fm).addEventListener('click', cerrarForm);
  // prototipo: “Enviar” cierra el formulario (no hay dónde guardar el aporte)
  fm.addEventListener('submit', function (e) { e.preventDefault(); cerrarForm(); });
  form.addEventListener('click', function (e) { if (!e.target.closest('.fm')) cerrarForm(); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (form.classList.contains('open')) cerrarForm(); else cerrarModal();
  });

  /* ================= enlaces “Ir” y “¡Sumate!” ================= */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-punto],[data-memorial]');
    if (!a) return;
    if (a.dataset.punto) pendiente.punto = a.dataset.punto;
    if (a.dataset.memorial) pendiente.memorial = a.dataset.memorial;
  }, true);

  /* ================= barra: navegación en la intro ================= */
  var sIni = document.getElementById('s-inicio');
  function modoIntro() {
    var r = app.getAttribute('data-ruta');
    app.classList.toggle('intro', (r === 'inicio' || !r) && !sIni.classList.contains('st-f') && !sIni.classList.contains('st-s'));
  }
  new MutationObserver(modoIntro).observe(sIni, { attributes: true, attributeFilter: ['class'] });

  /* ================= newsletter del pie ================= */
  // no hay servidor: se arma un mail a rastros@gmail.com con el pedido de suscripción
  var news = document.getElementById('pie-news');
  news.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = document.getElementById('pie-mail');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value)) { m.focus(); return; }
    location.href = 'mailto:rastros@gmail.com?subject=' + encodeURIComponent('Suscripción a la newsletter') + '&body=' + encodeURIComponent('Quiero suscribirme a la newsletter de rastros con este mail: ' + m.value);
  });

  /* ================= barra: navegación siempre visible ================= */
  var navLinks = $$('#ui-global .nav-intro a');
  function marcarNav(r, s) {
    var k = (s && s.classList.contains('mem')) || r === 'linea-de-tiempo' ? 'memoriales' : (r === 'guardados' ? 'perfil' : r);
    navLinks.forEach(function (a) { var on = a.dataset.r === k; a.classList.toggle('act', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }

  /* ================= fichas: los textos se escriben y las fotos se revelan ================= */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function partir(ft) {
    if (ft._ch) return ft._ch;
    ft._html = ft.innerHTML;
    var ch = [], tw = document.createTreeWalker(ft, NodeFilter.SHOW_TEXT), nodos = [];
    while (tw.nextNode()) nodos.push(tw.currentNode);
    nodos.forEach(function (n) {
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (pz) {
        if (!pz) return;
        if (/^\s+$/.test(pz)) { f.appendChild(document.createTextNode(pz)); return; }
        for (var i = 0; i < pz.length; i++) { var c = el('span', 'c'); c.textContent = pz[i]; f.appendChild(c); ch.push(c); }
      });
      n.parentNode.replaceChild(f, n);
    });
    ft._ch = ch; return ch;
  }
  function esTitulo(ft) { return parseFloat(getComputedStyle(ft.querySelector('span') || ft).fontSize) > 50 && ft.getBoundingClientRect().top < 400; }
  function esParrafo(ft) {
    var sp = ft.querySelector('span'); if (!sp || !/\bg-/.test(sp.className)) return false;
    var k = /scale\(0?\.25\)/.test(ft.getAttribute('style') || '') ? 4 : 1;
    return parseFloat(getComputedStyle(sp).fontSize) / k >= 14 && ft.textContent.length > 60;
  }
  function escribir(ft) {
    var ch = ft._ch || [], n = ch.length; if (!n) return;
    var dur = Math.min(2600, Math.max(600, n * 24));   // sólo textos sueltos (misceláneas)
    var t0 = null, k = 0, cur = null;
    function paso(t) {
      if (t0 === null) t0 = t;
      var hasta = Math.min(n, Math.ceil((t - t0) / dur * n));
      while (k < hasta) ch[k++].classList.add('v');
      if (cur) cur.classList.remove('cur');
      if (k < n) { cur = ch[k - 1] || null; if (cur) cur.classList.add('cur'); ft._raf = requestAnimationFrame(paso); }
      else { ft.classList.remove('tw'); ft.innerHTML = ft._html; ft._ch = null; } // al terminar vuelve el texto original (subrayados enteros)
    }
    ft._raf = requestAnimationFrame(paso);
  }
  var ioFicha = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      ioFicha.unobserve(e.target);
      var c = e.target.classList;
      if (c.contains('ff') || c.contains('fd') || c.contains('pa') || c.contains('ln')) c.add('ya');
      else escribir(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }) : null;
  // fotos grandes: a medida que scrolleás crecen y suben hasta acomodarse en su lugar
  var grandes = [], tGr = null;
  function acomodar() {
    tGr = null;
    var vh = window.innerHeight;
    grandes.forEach(function (g) {
      var r = g.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.85)));
      var e = 1 - Math.pow(1 - p, 3);
      g._i.style.opacity = Math.min(1, p * 2.2).toFixed(3);
      g._i.style.transform = 'translateY(' + ((1 - e) * 90).toFixed(1) + 'px) scale(' + (0.8 + 0.2 * e).toFixed(4) + ')';
    });
  }
  window.addEventListener('scroll', function () { if (grandes.length && !tGr) tGr = requestAnimationFrame(acomodar); }, { passive: true });
  window.addEventListener('resize', function () { if (grandes.length) acomodar(); });
  function animarFicha(s) {
    grandes = [];
    var img = $('.mem-img', s), src = img && (img.getAttribute('src') || img.dataset.src);
    $$('.ff-i', s).forEach(function (i) { if (src && !i.style.backgroundImage) i.style.backgroundImage = 'url("' + src + '")'; });
    if (RM || !ioFicha) { $$('.ff', s).forEach(function (f) { f.classList.add('ya'); }); return; }
    $$('.ft', s).forEach(function (ft) {
      cancelAnimationFrame(ft._raf);
      if (esTitulo(ft) || ft.classList.contains('sm-t')) {   // título y botón "Sumate": fundido
        ft.classList.add('fd'); ft.classList.remove('ya'); ioFicha.observe(ft); return;
      }
      var sp = ft.querySelector('span');
      if (!sp || !/(^|\s)cc/.test(sp.className)) {  // todo lo que no es Calling Code sube con un fundido suave
        ft.classList.add('pa'); ft.classList.remove('ya'); ioFicha.observe(ft); return;
      }
      var ch = partir(ft);   // lo que está en Calling Code se escribe a máquina
      ch.forEach(function (c) { c.classList.remove('v', 'cur'); });
      ft.classList.add('tw'); ioFicha.observe(ft);
    });
    $$('.ln', s).forEach(function (l) {
      var im = $('.ln-im', l); if (src && !im.getAttribute('href')) im.setAttribute('href', src);
      l.classList.remove('ya'); ioFicha.observe(l);
    });
    $$('.ff', s).forEach(function (f) {
      if (f.classList.contains('gr')) { f._i = $('.ff-i', f); f.classList.add('ya'); grandes.push(f); return; }
      var i = $('.ff-i', f); i.style.transition = 'none'; f.classList.remove('ya'); void f.offsetWidth; i.style.transition = '';
      ioFicha.observe(f);
    });
    acomodar();
  }
  function dejarFichas() { if (ioFicha) ioFicha.disconnect(); grandes = []; }

  /* ================= al cambiar de pantalla ================= */
  document.addEventListener('ruta', function (e) {
    var r = e.detail.r, s = e.detail.s;
    enQS = false; logoQS(); app.setAttribute('data-ruta', r); modoIntro(); marcarNav(r, s); dejarFichas();
    if (r === 'mapa') animarMapa();
    if (r === 'guardados') armarGuardados();
    if (r === 'perfil') pintarPerfil();
    cerrarModal(); cerrarForm();
    if (r === 'comunidad') {
      if (pendiente.memorial) { var n = pendiente.memorial; pendiente.memorial = null; setTimeout(function () { abrirForm(n); }, 250); }
    }
    if (s.classList.contains('mem')) {
      var img = $('.mem-img', s);
      if (img && !img.getAttribute('src')) img.src = img.dataset.src;
      animarFicha(s);
    }
  });
})();

/* cuando la página ya cargó, se traen de a poco las imágenes del mapa (sin frenar el inicio) */
window.addEventListener('load', function () {
  setTimeout(function () {
    document.querySelectorAll('#s-mapa img[loading="lazy"]').forEach(function (im) { im.loading = 'eager'; });
  }, 2500);
});

/* ================= cursor: círculo amarillo (blanco en el archivo colectivo) + rastro en Memoriales ================= */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var app = document.getElementById('app');
  var cur = document.createElement('div'); cur.className = 'cursor'; document.body.appendChild(cur);
  var cv = document.createElement('canvas'); cv.className = 'rastro'; document.body.appendChild(cv);
  var cx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  function tam() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  tam(); window.addEventListener('resize', tam);
  document.documentElement.classList.add('cur-on');
  var x = -100, y = -100, px = null, py = null, vivo = false, raf = null;
  var LINK = '#ui-global .nav-intro a,#ui-global .logo';   // sólo crece en la barra de navegación
  function enMemoriales() { return app.getAttribute('data-ruta') === 'memoriales'; }
  // pincel fino: una mancha amarilla suave pre-dibujada (rápida de estampar)
  var R = 22, pincel = document.createElement('canvas'); pincel.width = pincel.height = R * 2;
  (function () { var c = pincel.getContext('2d'), g = c.createRadialGradient(R, R, 0, R, R, R);
    g.addColorStop(0, 'rgba(253,229,139,0.75)'); g.addColorStop(1, 'rgba(253,229,139,0)'); c.fillStyle = g; c.fillRect(0, 0, R * 2, R * 2); })();
  var marcas = 0;   // cuadros que faltan para que el rastro termine de borrarse
  function pintar() {
    raf = null;
    // el rastro se va borrando de a poco, parejo (como la primera versión)
    cx.globalCompositeOperation = 'destination-out';
    cx.fillStyle = 'rgba(0,0,0,0.045)'; cx.fillRect(0, 0, innerWidth, innerHeight);
    cx.globalCompositeOperation = 'source-over';
    if (enMemoriales() && px !== null && (x !== px || y !== py)) {
      var d = Math.hypot(x - px, y - py), n = Math.max(1, Math.ceil(d / 4));
      for (var i = 1; i <= n; i++) cx.drawImage(pincel, px + (x - px) * i / n - R, py + (y - py) * i / n - R);
      marcas = 120;
    } else if (marcas > 0) marcas--;
    if (marcas === 1) cx.clearRect(0, 0, innerWidth, innerHeight);
    px = x; py = y;
    if (vivo || marcas > 0) raf = requestAnimationFrame(pintar);
  }
  var tQuieto = null;
  document.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY;
    cur.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    cur.classList.add('vis');
    var t = e.target.closest ? e.target.closest(LINK) : null;
    cur.classList.toggle('sobre', !!t);
    cur.classList.toggle('texto', !!(e.target.closest && e.target.closest('input,textarea')));
    vivo = true; clearTimeout(tQuieto); tQuieto = setTimeout(function () { vivo = false; }, 2500);
    if (!raf) raf = requestAnimationFrame(pintar);
  }, { passive: true });
  document.addEventListener('mouseleave', function () { cur.classList.remove('vis'); px = null; });
  document.addEventListener('mousedown', function () { cur.classList.add('click'); });
  document.addEventListener('mouseup', function () { cur.classList.remove('click'); });
  document.addEventListener('ruta', function () { cx.clearRect(0, 0, innerWidth, innerHeight); px = null; marcas = 0; });
})();

/* ================= LÍNEA DE TIEMPO ================= */
(function () {
  var sec = document.getElementById('s-linea'); if (!sec) return;
  var $ = function (q, c) { return (c || document).querySelector(q); }, $$ = function (q, c) { return Array.prototype.slice.call((c || document).querySelectorAll(q)); };
  var pista = $('.lt-pista', sec), vista = $('.lt-vista', sec), puntos = $$('.lt-p', sec);
  var A0 = 1895, PXA = 30, X0 = 80;
  var sx = 0, max = 0, grande = $('.lt-grande', sec);
  function zoom() { var r = sec.getBoundingClientRect(); return r.width / sec.offsetWidth || 1; }
  var ayuda = $('.lt-ayuda', sec);
  function medir() {
    max = Math.max(0, pista.offsetWidth - vista.offsetWidth);
    // que la década grande entre siempre en la pantalla (también en pantalla completa)
    var vh = window.innerHeight / zoom();
    grande.style.top = Math.max(568, Math.min(700, vh - 150)).toFixed(0) + 'px';
    ayuda.style.top = Math.max(590, Math.min(860, vh - 40)).toFixed(0) + 'px';
  }
  function anioEn(x) { return A0 + (x - X0) / PXA; }
  function pintar() {
    sx = Math.max(0, Math.min(max, sx));
    pista.style.left = (-sx).toFixed(1) + 'px';   // con left (no transform): así todo se mueve junto también en Safari
    // título grande: la década bajo el mouse, o si no la del centro de la vista
    if (decHover !== null) return;
    var a = Math.round(anioEn(sx + vista.offsetWidth * 0.55));
    var d = Math.floor(a / 10) * 10, siglo = a < 1901 ? 'Siglo XIX' : (a < 2001 ? 'Siglo XX' : 'Siglo XXI');
    var t = d < 2000 ? 'Años ' + String(d).slice(2) : 'Años ' + d;
    var sp = grande.querySelector('span'), su = grande.querySelector('sup');
    if (sp.textContent !== t) { sp.textContent = t; su.textContent = siglo; }
  }
  // franja amarilla: sigue al mouse y marca la década sobre la que está
  var franja = $('.lt-franja', sec), fLab = $('b', franja), decHover = null;
  function ponerTitulo(d) {
    var siglo = d < 1901 ? 'Siglo XIX' : (d < 2000 ? 'Siglo XX' : 'Siglo XXI');
    var t = d < 2000 ? 'Años ' + String(d).slice(2) : 'Años ' + d;
    var sp = grande.querySelector('span'), su = grande.querySelector('sup');
    if (sp.textContent !== t) { sp.textContent = t; su.textContent = siglo; }
  }
  sec.addEventListener('mousemove', function (e) {
    if (e.target.closest('.lt-panel,.lt-ctrl,.lt-sel')) { sec.classList.remove('fr-on'); decHover = null; pintar(); return; }
    var r = pista.getBoundingClientRect(), x = (e.clientX - r.left) / zoom();
    var d = Math.floor(anioEn(x) / 10) * 10;
    d = Math.max(1890, Math.min(2020, d));
    if (d !== decHover) {
      decHover = d;
      franja.style.left = (X0 + (d - A0) * PXA) + 'px';
      fLab.textContent = d + ' - ' + (d + 9);
      ponerTitulo(d);
    }
    sec.classList.add('fr-on');
  });
  sec.addEventListener('mouseleave', function () { sec.classList.remove('fr-on'); decHover = null; pintar(); });

  // arrastrar
  var drag = null;
  sec.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('.lt-panel,.lt-sel,a.lt-p,input,button')) return;
    drag = { x: e.clientX, sx: sx, z: zoom(), mov: false }; sec.classList.add('arrastra');
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = (e.clientX - drag.x) / drag.z; if (Math.abs(dx) > 3) drag.mov = true;
    sx = drag.sx - dx; pintar();
  });
  window.addEventListener('pointerup', function () { if (drag) { drag = null; sec.classList.remove('arrastra'); } });
  // rueda / trackpad: se desliza de costado
  sec.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault(); sx += d / zoom(); pintar();
  }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (!sec.classList.contains('on') || e.target.closest('input')) return;
    if (e.key === 'ArrowRight') { sx += 120; pintar(); }
    if (e.key === 'ArrowLeft') { sx -= 120; pintar(); }
  });
  // al enfocar un punto con el teclado, que quede a la vista
  puntos.forEach(function (p) {
    p.addEventListener('focus', function () {
      var x = parseFloat(p.style.left), w = vista.offsetWidth;
      if (x - sx < 420 || x - sx > w - 340) { sx = x - w * 0.5; pintar(); }
    });
    p.addEventListener('mouseenter', function () { var im = $('img', p); if (im && !im.getAttribute('src')) im.src = im.dataset.src; });
    p.addEventListener('focus', function () { var im = $('img', p); if (im && !im.getAttribute('src')) im.src = im.dataset.src; });
    p.addEventListener('click', function (e) { if (drag && drag.mov) e.preventDefault(); });
  });
  // filtros por tipología y rango de años
  var fil = $$('.lt-f', sec), r0 = $('.lt-r0', sec), r1 = $('.lt-r1', sec), rango = $('.lt-rango', sec);
  function aplicar() {
    var on = {}; fil.forEach(function (b) { on[b.dataset.tipo] = b.getAttribute('aria-pressed') === 'true'; });
    var a = +r0.value, b = +r1.value;
    puntos.forEach(function (p) {
      var y = +p.dataset.a, ok = on[p.dataset.tipo] && y >= a && y <= b;
      p.classList.toggle('fuera', !ok); p.tabIndex = ok ? 0 : -1;
    });
  }
  fil.forEach(function (b) { b.addEventListener('click', function () {
    var todos = fil.every(function (x) { return x.getAttribute('aria-pressed') === 'true'; });
    // con todos prendidos, el primer clic deja sólo ese; después cada clic suma o saca
    if (todos) fil.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    else {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      if (fil.every(function (x) { return x.getAttribute('aria-pressed') === 'false'; })) fil.forEach(function (x) { x.setAttribute('aria-pressed', 'true'); });
    }
    aplicar();
  }); });
  function rangoTxt(mover) {
    if (+r0.value > +r1.value - 5) { if (this === r0) r0.value = +r1.value - 5; else r1.value = +r0.value + 5; }
    var min = +r0.min, tot = +r0.max - min;
    rango.style.setProperty('--a', ((r0.value - min) / tot).toFixed(4));
    rango.style.setProperty('--b', ((r1.value - min) / tot).toFixed(4));
    $('.lt-v0', sec).textContent = r0.value; $('.lt-v1', sec).textContent = r1.value;
    aplicar();
    if (mover) { sx = X0 + (r0.value - A0) * PXA - 420; pintar(); }
  }
  r0.addEventListener('input', function () { rangoTxt.call(r0, true); });
  r1.addEventListener('input', function () { rangoTxt.call(r1, false); });
  document.addEventListener('ruta', function (e) {
    if (e.detail.r !== 'linea-de-tiempo') return;
    requestAnimationFrame(function () { medir(); pintar(); });
  });
  window.addEventListener('resize', function () { if (sec.classList.contains('on')) { medir(); pintar(); } });
  aplicar();
})();
