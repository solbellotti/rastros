/* rastros — versión celular (iPhone y similares).
   El diseño mide 1440 px; en el celu cada pantalla muestra solo la parte que importa,
   más grande, y los controles (barra, menú, filtros, pie) se dibujan a tamaño de celular. */
(function () {
  'use strict';
  var root = document.documentElement;
  var app = document.getElementById('app');
  var mq = window.matchMedia('(max-width: 760px)');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  // si se pasa de celular a escritorio (o al revés) se recarga: los controles se reacomodan distinto
  var eraMob = mq.matches;
  function cambio() { if (mq.matches !== eraMob) location.reload(); }
  if (mq.addEventListener) mq.addEventListener('change', cambio); else if (mq.addListener) mq.addListener(cambio);
  if (!eraMob) return;
  root.classList.add('mob');

  /* ---------- fichas: en el celu se usa una versión más liviana de la imagen de fondo ---------- */
  // (las originales miden casi 3000 × 10000 px y el iPhone se queda sin memoria al abrirlas)
  $$('.mem-img').forEach(function (im) {
    if (im.dataset.src && !/el-olimpo/.test(im.dataset.src)) im.dataset.src = im.dataset.src.replace('/img/mem/', '/img/mem-m/');
    var s0 = im.getAttribute('src'); if (s0 && s0.indexOf('/img/mem/') >= 0) im.setAttribute('src', s0.replace('/img/mem/', '/img/mem-m/'));
  });
  $$('.ff-i,.ln-im').forEach(function (n) {
    if (n.style && n.style.backgroundImage) n.style.backgroundImage = n.style.backgroundImage.replace('/img/mem/', '/img/mem-m/');
    var h = n.getAttribute && n.getAttribute('href'); if (h && h.indexOf('/img/mem/') >= 0) n.setAttribute('href', h.replace('/img/mem/', '/img/mem-m/'));
  });

  /* ---------- escala por pantalla: cuánto del ancho de 1440 se ve ---------- */
  // 402 = el ancho del iPhone: esas pantallas se dibujan a tamaño real
  var VISIBLE = { inicio: 600, mapa: 470, memoriales: 402, 'linea-de-tiempo': 402, comunidad: 402, perfil: 402, 'quienes-somos': 402, guardados: 402 };
  function rutaAct() {
    var r = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
    var s = document.querySelector('.screen[data-route="' + r + '"]');
    return s ? r : 'inicio';
  }
  var zAct = 1;
  function escalar() {
    var w = root.clientWidth || window.innerWidth;
    var h = window.innerHeight;
    var sAct = document.querySelector('.screen[data-route="' + rutaAct() + '"]');
    var d = VISIBLE[rutaAct()] || (sAct && sAct.classList.contains('mem') ? 402 : 1440);  // fichas: a tamaño de celu
    var z = w / d, ox = (w - 1440 * z) / 2; // ox < 0: se recortan los costados
    zAct = z;
    var st = root.style;
    st.setProperty('--z', z.toFixed(5));
    st.setProperty('--ox', (ox / z).toFixed(2) + 'px');
    st.setProperty('--km', (1 / z).toFixed(5));      // zoom que deja algo a tamaño real de celular
    st.setProperty('--l0', (-ox).toFixed(1) + 'px'); // borde izquierdo de la pantalla, en px de celular
    st.setProperty('--vw', w + 'px');
    st.setProperty('--vh', h + 'px');
    document.body.style.paddingLeft = '0';
    app.style.marginLeft = (ox / z).toFixed(2) + 'px';
  }
  escalar();
  document.addEventListener('ruta', function () { escalar(); cerrarMenu(); });
  window.addEventListener('resize', escalar);
  window.addEventListener('orientationchange', function () { setTimeout(escalar, 250); });

  /* ---------- menú (la nube de círculos) ---------- */
  var mbtn = $('#menu-btn'), mpop = $('#menu-pop');
  function cerrarMenu() { if (mpop) { mpop.classList.remove('open'); mbtn.setAttribute('aria-expanded', 'false'); } }
  if (mpop) {
    // "Archivo colectivo" en vez de "Comunidad", igual que en la barra de escritorio
    var com = $('a[data-r="comunidad"]', mpop); if (com) com.textContent = 'Archivo colectivo';
    mpop.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
  }

  /* ---------- "primer toque muestra, segundo toque abre" ---------- */
  // en el celu no hay hover: el primer toque hace de "pasar el mouse" y el segundo entra
  function dobleToque(selector, abierto, mostrar) {
    var previo = new WeakMap();
    document.addEventListener('touchstart', function (e) {
      var t = e.target.closest && e.target.closest(selector);
      if (t) previo.set(t, abierto(t));
    }, { passive: true, capture: true });
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest(selector);
      if (!t || !previo.has(t)) return;
      var yaEstaba = previo.get(t); previo.delete(t);
      if (yaEstaba) return; // segundo toque: sigue de largo y abre
      e.preventDefault(); e.stopImmediatePropagation();
      mostrar(t);
    }, true);
  }
  function mouse(el, tipo) { el.dispatchEvent(new MouseEvent(tipo, { bubbles: false, cancelable: true, view: window })); }

  /* ================= INICIO ================= */
  var sIni = $('#s-inicio'), hscroll = $('#h-scroll');
  var zonaAct = null;
  dobleToque('#s-inicio .foto-hit',
    function (z) { return zonaAct === z && !!$('#s-inicio .card.on'); },
    function (z) {
      if (zonaAct && zonaAct !== z) mouse(zonaAct, 'mouseleave');
      zonaAct = z; mouse(z, 'mouseenter');
      setTimeout(function () { verTarjeta($('#s-inicio .card.on')); }, 30);
    });
  // tocar en otro lado cierra la tarjeta
  document.addEventListener('click', function (e) {
    if (!zonaAct || e.target.closest('#s-inicio .foto-hit,#s-inicio .card')) return;
    mouse(zonaAct, 'mouseleave'); zonaAct = null;
  });
  document.addEventListener('ruta', function () { zonaAct = null; });
  // si la tarjeta queda cortada a los costados, el lienzo se corre para mostrarla entera
  function verTarjeta(c) {
    if (!c || !hscroll) return;
    var r = c.getBoundingClientRect(), w = root.clientWidth, d = 0;
    if (r.right > w - 10) d = r.right - (w - 10);
    if (r.left - d < 10) d = r.left - 10;
    if (Math.abs(d) > 1) hscroll.scrollBy({ left: d / zAct, behavior: 'smooth' });
  }

  // botón "Recorridos": abajo a la izquierda, se esconde cuando aparece el pie
  var bConex = $('#ini-conex'), pie = $('#pie');
  function conexPie() {
    if (!bConex || !pie) return;
    bConex.style.bottom = '';
    bConex.classList.toggle('m-oculto', pie.getBoundingClientRect().top < window.innerHeight - 10);
  }
  window.addEventListener('scroll', conexPie, { passive: true });
  window.addEventListener('resize', conexPie);
  document.addEventListener('ruta', conexPie);

  /* ================= MAPA ================= */
  var mapa = $('#s-mapa');
  if (mapa) {
    // controles abajo del mapa: pastilla, filtros, "?" y guardados en un mismo bloque
    var ctrl = document.createElement('div'); ctrl.className = 'm-ctrl';
    var fila = document.createElement('div'); fila.className = 'm-fila';
    var chips = document.createElement('div'); chips.className = 'm-chips';
    var filtro = $('.mp-filtro', mapa), q = $('#mp-q'), guard = $('#mp-guard');
    if (filtro) fila.appendChild(filtro);
    if (q) fila.appendChild(q);
    if (guard) fila.appendChild(guard);
    ctrl.appendChild(fila);
    $$('.mp-cat', mapa).forEach(function (c) { chips.appendChild(c); });
    ctrl.appendChild(chips);
    mapa.appendChild(ctrl);

    // puntos: primer toque muestra la tarjeta (abajo, como una hoja), segundo toque abre la ficha
    dobleToque('#s-mapa .mp-pt',
      function (p) { return p.classList.contains('on'); },
      function (p) { mouse(p, 'mouseenter'); });

  }

  /* ================= MEMORIALES: lista en columna ================= */
  var sMem = $('#s-memoriales');
  var FOTO = { automotores: 'automotores-orletti', borges: 'fundacion-borges', papa: 'casa-papa-francisco', clinicas: 'mural-hospital-de-clinicas',
    moura: 'casa-federico-moura', parque: 'parque-de-la-memoria', luca: 'luca-prodan', quinquela: 'casa-museo-quinquela-martin',
    victoria: 'casa-victoria-ocampo', cenotafio: 'cenotafio-malvinas', plazaamia: 'plaza-amia', clubatl: 'el-atletico',
    yaconis: 'plazoleta-lucila-yaconis', charly: 'esquina-charly-garcia', inmigracion: 'museo-de-la-inmigracion', once: 'estacion-once',
    d10s: 'la-casa-de-d10s', jauregui: 'estacion-carlos-jauregui', diversidad: 'paseo-de-la-diversidad', '52': 'mural-52-corazones',
    rabino: 'plaza-rabino-marshall-meyer', gardel: 'museo-casa-gardel', embajada: 'plaza-embajada-de-israel', clic: 'mural-clics-modernos',
    cromanon: 'santuario-cromanon', shoa: 'plaza-de-la-shoa', pasteur: 'estacion-pasteur-amia', memorialamia: 'memorial-atentado-amia',
    esma: 'museo-sitio-de-memoria-esma', olimpo: 'el-olimpo' };
  var lista = null;
  if (sMem) {
    var px = function (e, p) { return parseFloat(e.style[p]) || 0; };
    var datos = {}, barrios = $$('p.abs.dm', sMem);
    var noms = $$('a.nombre', sMem).sort(function (a, b) { return (px(a, 'top') - px(b, 'top')) || (px(a, 'left') - px(b, 'left')); });
    noms.forEach(function (a) { datos[a.getAttribute('href').slice(1)] = { nom: a.textContent.trim(), href: a.getAttribute('href') }; });
    $$('img.abs', sMem).forEach(function (im) {
      var m = (im.getAttribute('src') || '').match(/\/m_([^.\/]+)\./), s = m && FOTO[m[1]];
      if (!s || !datos[s]) return;
      datos[s].img = im.getAttribute('src');
      var L = px(im, 'left'), T = px(im, 'top');
      var b = barrios.filter(function (p) { var l = px(p, 'left'), t = px(p, 'top'); return l > L && l - L < 120 && Math.abs(t - T - 33) < 30; })[0];
      if (b) datos[s].barrio = b.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '');
    });
    lista = document.createElement('div'); lista.className = 'm-lista';
    noms.forEach(function (a) {
      var d = datos[a.getAttribute('href').slice(1)];
      var it = document.createElement('a'); it.className = 'm-mem'; it.href = d.href;
      var im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; if (d.img) im.src = d.img;
      var t = document.createElement('span'); t.className = 'm-mem-t';
      var b = document.createElement('b'); b.className = 's-med'; b.textContent = d.nom;
      var sm = document.createElement('small'); sm.className = 'dm'; sm.textContent = d.barrio || '';
      t.appendChild(b); t.appendChild(sm); it.appendChild(im); it.appendChild(t); lista.appendChild(it);
    });
    sMem.appendChild(lista);
  }
  // el alto de la pantalla acompaña lo que tiene adentro
  function alturas() {
    if (lista && sMem.classList.contains('on')) {
      var h = lista.getBoundingClientRect().height;
      sMem.style.setProperty('height', ((h + 150) / zAct).toFixed(0) + 'px', 'important');
    }
  }
  document.addEventListener('ruta', function () { setTimeout(alturas, 30); });
  window.addEventListener('resize', alturas);

  /* ================= LÍNEA DE TIEMPO ================= */
  // primer toque muestra la foto y el nombre del punto, segundo toque abre la ficha
  dobleToque('#s-linea .lt-p',
    function (p) { return p.classList.contains('act'); },
    function (p) { $$('#s-linea .lt-p.act').forEach(function (o) { o.classList.remove('act'); }); p.classList.add('act'); });
  document.addEventListener('click', function (e) {
    if (e.target.closest('#s-linea .lt-p')) return;
    $$('#s-linea .lt-p.act').forEach(function (o) { o.classList.remove('act'); });
  });

  /* ================= ARCHIVO COLECTIVO ================= */
  var sCom = $('#s-comunidad'), cajaLuces = $('#ar-luces');
  function ubicarLuces() {
    if (!sCom || !cajaLuces || !window.ARCHIVO) return;
    var w = 402, h = window.innerHeight / zAct;           // en esta pantalla 1 px del diseño ≈ 1 px del celu
    var x0 = 720 - w / 2 + 14, ancho = w - 28 - 37;       // las luces miden 37 px
    var y0 = 176, alto = Math.max(380, h - y0 - 70);
    $$('.luz', cajaLuces).forEach(function (b, i) {
      var d = window.ARCHIVO[i]; if (!d) return;
      b.style.left = (x0 + (d.x - 387) / (1059 - 387) * ancho).toFixed(1) + 'px';
      b.style.top = (y0 + (d.y - 193) / (877 - 193) * alto).toFixed(1) + 'px';
    });
    sCom.style.setProperty('height', Math.max(h, y0 + alto + 60).toFixed(0) + 'px', 'important');
  }
  document.addEventListener('ruta', function () { setTimeout(ubicarLuces, 40); });
  window.addEventListener('resize', function () { setTimeout(ubicarLuces, 40); });
  setTimeout(ubicarLuces, 300);
  // primer toque: la luz se agranda y muestra sus palabras; segundo toque: abre el aporte
  // (las luces del archivo se manejan en js/mobile-flujo.js)
  document.addEventListener('click', function (e) {
    if (e.target.closest('#s-comunidad .luz')) return;
    $$('#s-comunidad .luz.m-on').forEach(function (o) { o.classList.remove('m-on'); });
  });

  /* ================= PERFIL: en columna ================= */
  var sPf = $('#s-perfil'), pfm = null;
  if (sPf) {
    var esc = $('.pf-escala', sPf);
    pfm = document.createElement('div'); pfm.className = 'm-pf';
    var kids = Array.prototype.slice.call(esc.children);
    var caja = function (cls, padre) { var d = document.createElement('div'); d.className = cls; (padre || pfm).appendChild(d); return d; };
    var cabeza = caja('m-pf-cab'), datosPf = caja('m-pf-datos'), stats = null, bloque = null;
    for (var i = 0; i < kids.length; i++) {
      var n = kids[i], sig = kids[i + 1], txt = (n.textContent || '').trim();
      if (n.tagName === 'IMG' && /perfil/i.test(n.alt || '')) { cabeza.appendChild(n); continue; }
      if (n.tagName === 'DIV' && n.querySelector('p') && n.classList.contains('g-l')) { n.classList.add('m-pf-nom'); cabeza.appendChild(n); continue; }
      if (n.tagName === 'P' && n.style.display === 'none') continue;
      if (n.tagName === 'P' && n.classList.contains('cc') && sig && sig.tagName === 'P' && /g-xli?/.test(sig.className) && !/^MIS /.test(txt)) {
        var dd = caja('m-pf-dato', datosPf); dd.appendChild(n); dd.appendChild(sig); i++; continue;
      }
      if (n.tagName === 'P' && n.classList.contains('g-l') && parseFloat(n.style.fontSize) >= 60) {
        if (!stats) stats = caja('m-pf-stats');
        var st2 = caja('m-pf-stat', stats); st2.appendChild(n); if (sig && sig.tagName === 'P') { st2.appendChild(sig); i++; } continue;
      }
      if (n.tagName === 'P' && /^MIS /.test(txt)) { var hh = caja('m-pf-sec'); n.classList.add('m-pf-h'); hh.appendChild(n); bloque = hh; continue; }
      if (n.tagName === 'IMG' && bloque) {
        var ap = caja('m-pf-ap', bloque); ap.appendChild(n); var tx = caja('m-pf-apt', ap);
        while (kids[i + 1] && kids[i + 1].tagName !== 'DIV' && kids[i + 1].tagName !== 'IMG') { tx.appendChild(kids[++i]); }
        continue;
      }
      if (n.classList.contains('pf-rec') && bloque) {
        var rc = caja('m-pf-rec', bloque); rc.appendChild(n);
        while (kids[i + 1] && kids[i + 1].tagName === 'P' && !kids[i + 1].classList.contains('pf-rec')) rc.appendChild(kids[++i]);
        continue;
      }
      if ((n.classList.contains('pf-guard-lista') || n.classList.contains('pf-ver-guard')) && bloque) { bloque.appendChild(n); continue; }
    }
    sPf.appendChild(pfm);
  }
  function alturaPerfil() {
    if (pfm && sPf.classList.contains('on')) {
      var h = pfm.getBoundingClientRect().height;
      sPf.style.setProperty('height', ((h + 110) / zAct).toFixed(0) + 'px', 'important');
    }
  }
  document.addEventListener('ruta', function () { setTimeout(alturaPerfil, 30); });
  window.addEventListener('resize', alturaPerfil);

  /* ---------- inicio: sin el mini mapa ---------- */
  var mm = $('#minimapa'); if (mm) mm.style.display = 'none';

  /* ---------- sin cursor propio ni rastro del mouse en el celu ---------- */
  function sinCursor() {
    root.classList.remove('cur-on');
    $$('.cursor,.rastro').forEach(function (c) { c.style.display = 'none'; });
  }
  sinCursor(); setTimeout(sinCursor, 500); document.addEventListener('ruta', sinCursor);
})();
