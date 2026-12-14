/* rastros — navegación, menú e interacciones (traducción del prototipo de Figma) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var root = document.documentElement;

  /* ---------- guardados (se recuerdan en este navegador) ---------- */
  var GKEY = 'rastros-guardados';
  var G_INI = ['santuario-cromanon', 'estacion-once', 'estacion-pasteur-amia', 'memorial-atentado-amia', 'mural-52-corazones', 'mural-clics-modernos', 'plaza-amia'];
  var gMem = null;
  window.GUARD = {
    lista: function () {
      if (gMem) return gMem.slice();
      try { var v = JSON.parse(localStorage.getItem(GKEY)); if (Array.isArray(v)) { gMem = v; return v.slice(); } } catch (e) {}
      gMem = G_INI.slice(); return gMem.slice();
    },
    tiene: function (s) { return this.lista().indexOf(s) >= 0; },
    alternar: function (s) {
      var l = this.lista(), i = l.indexOf(s);
      if (i >= 0) l.splice(i, 1); else l.push(s);
      gMem = l; try { localStorage.setItem(GKEY, JSON.stringify(l)); } catch (e) {}
      document.dispatchEvent(new CustomEvent('guardados'));
      return i < 0;
    }
  };

  /* ---------- escala: el diseño mide 1440 px de ancho ---------- */
  // las pantallas de 1440×1024 entran enteras en la ventana; las largas (fichas, quiénes somos) van a lo ancho
  // todo se escala para que el alto de 1024 entre en la ventana; lo que sobra a los costados
  // lo ocupan los fondos y los elementos que van pegados a los bordes (logo, menú, filtros)
  var ANCHO = { 'quienes-somos': 1 };
  var rutaActual = 'inicio';
  function escalar() {
    var w = document.documentElement.clientWidth || window.innerWidth;
    var h = window.innerHeight || document.documentElement.clientHeight;
    var z = w / 1440;
    var ox = Math.max(0, (w - 1440 * z) / 2);
    root.style.setProperty('--z', z.toFixed(5));
    root.style.setProperty('--ox', (ox / z).toFixed(2) + 'px');
    document.body.style.paddingLeft = ox.toFixed(1) + 'px';
  }
  escalar();
  window.addEventListener('resize', function () { escalar(); if (rutaActual === 'inicio') requestAnimationFrame(scrollInicial); });

  /* ================= INICIO ================= */
  var H = window.HOME;
  var sIni = document.getElementById('s-inicio');
  var lienzo = document.getElementById('lienzo');
  var hscroll = document.getElementById('h-scroll');
  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, css) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; }

  // halo que late detrás de Gardel
  var halo = el('div', 'halo'); halo.appendChild(el('i', 'a')); halo.appendChild(el('i', 'b')); lienzo.appendChild(halo);

  // líneas de recorridos
  var lineas = {};
  H.lines.forEach(function (l) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', 'linea'); s.setAttribute('width', '1'); s.setAttribute('height', '1');
    s.style.left = l[1] + 'px'; s.style.top = l[2] + 'px';
    var p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', l[5]); p.setAttribute('stroke', l[3]);
    if (l[4].length) p.setAttribute('stroke-dasharray', l[4].join(' '));
    s.appendChild(p); lienzo.appendChild(s); lineas[l[0]] = s;
  });

  // destellos (aparecen sobre las fotos del recorrido elegido)
  var destellos = {};
  H.destellos.forEach(function (d) {
    var e = el('div', 'destello r' + d[3], 'left:' + d[0] + 'px;top:' + d[1] + 'px');
    e.appendChild(el('i'));
    lienzo.appendChild(e);
    (destellos[d[2]] = destellos[d[2]] || []).push(e);
  });

  // fotos
  var fotos = [];
  function pos(e, p) { e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.style.width = p[2] + 'px'; e.style.height = p[3] + 'px'; }
  H.photos.forEach(function (p) {
    var f = el('div', 'foto');
    var img = el('img'); img.src = 'assets/img/home/' + p.img.replace('.png', '.webp'); img.alt = ''; img.decoding = 'async';
    f.appendChild(img); pos(f, p.c); f._p = p; lienzo.appendChild(f); fotos.push(f);
    if (Math.abs(p.c[2] - p.c[3]) > 4) f.classList.add('rect'); // las fotos que no son círculo no llevan contorno
  });

  // tarjetas al pasar el mouse
  var cards = {};
  function card(name) {
    if (cards[name]) return cards[name];
    var sz = H.cards[name];
    var c = el('div', 'card', 'width:' + sz[0] + 'px;height:' + sz[1] + 'px');
    var img = el('img'); img.loading = 'lazy'; img.decoding = 'async'; img.src = 'assets/img/home/card_' + name + '.webp'; img.alt = name.replace(/_/g, ' ');
    c.appendChild(img); lienzo.appendChild(c); cards[name] = c; return c;
  }
  var SLUG = { el_olimpo: 'el-olimpo', automotores_orletti: 'automotores-orletti', club_atletico: 'el-atletico', gardel: 'museo-casa-gardel',
    PLY: 'plazoleta-lucila-yaconis', estacion_pasteur_amia: 'estacion-pasteur-amia', luca_prodan: 'luca-prodan', embajada_de_israel: 'plaza-embajada-de-israel',
    inmigracion: 'museo-de-la-inmigracion', parque_memoria: 'parque-de-la-memoria', esquina_charly: 'esquina-charly-garcia', memorial_amia: 'memorial-atentado-amia',
    '51_cora': 'mural-52-corazones', clics_modernos: 'mural-clics-modernos', esma: 'museo-sitio-de-memoria-esma', d10s: 'la-casa-de-d10s',
    CASA_VICTORIA_OCAMPO: 'casa-victoria-ocampo', SHOA: 'plaza-de-la-shoa', RABINO: 'plaza-rabino-marshall-meyer', papa: 'casa-papa-francisco',
    cromanon: 'santuario-cromanon', malvinas: 'cenotafio-malvinas', clinicas: 'mural-hospital-de-clinicas', virus: 'casa-federico-moura',
    plaza_amia: 'plaza-amia', paseo_de_la_diversidad: 'paseo-de-la-diversidad', estacion_once: 'estacion-once', borges: 'fundacion-borges',
    quinquela: 'casa-museo-quinquela-martin', carlos_jauregui: 'estacion-carlos-jauregui' };
  function hoverZona(x, y, w, h, name, rel, idx) {
    var z = el('div', 'foto-hit', 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:50%;cursor:pointer;z-index:15');
    var c = card(name);
    z.addEventListener('mouseenter', function () {
      if (!sIni.classList.contains('st-f')) return;
      // la tarjeta se ancla a la zona del círculo (mismo sistema de coordenadas del lienzo)
      c.style.left = (z.offsetLeft + rel[0]) + 'px'; c.style.top = (z.offsetTop + rel[1]) + 'px';
      Object.keys(cards).forEach(function (k) { if (cards[k] !== c) cards[k].classList.remove('on'); });
      c.classList.add('on'); marcar(idx);
      halo.classList.toggle('on', Math.abs(x - 419.6) < 30 && Math.abs(y - 83.3) < 30);
    });
    z.addEventListener('mouseleave', function () { c.classList.remove('on'); marcar(null); halo.classList.remove('on'); });
    z.addEventListener('click', function () { if (SLUG[name]) location.hash = SLUG[name]; });
    c.style.cursor = 'pointer';
    c.addEventListener('click', function () { if (SLUG[name]) location.hash = SLUG[name]; });
    lienzo.appendChild(z); return z;
  }
  var zonas = [];
  H.photos.forEach(function (p, i) { if (p.card) zonas.push(hoverZona(p.f[0], p.f[1], p.f[2], p.f[3], p.card, p.rel, [i])); });
  var ob = H.olimpo.box; var zo = hoverZona(ob[0], ob[1], ob[2], ob[3], 'el_olimpo', H.olimpo.rel, [24, 25, 26, 27]); zo.style.borderRadius = '0'; zonas.push(zo);
  zonas.forEach(function (z) { z.style.display = 'none'; });

  // mini mapa guía: cada punto es un círculo del explorador; la franja muestra la zona visible
  var minimapa = document.getElementById('minimapa');
  var ventana = document.getElementById('ventana');
  var MM = { w: 216, h: 105, px: 8, py: 10 };
  var cx = H.photos.map(function (p) { return p.f[0] + p.f[2] / 2; }), cy = H.photos.map(function (p) { return p.f[1] + p.f[3] / 2; });
  var x0 = Math.min.apply(0, cx), x1 = Math.max.apply(0, cx), y0 = Math.min.apply(0, cy), y1 = Math.max.apply(0, cy);
  function mmX(x) { return MM.px + (x - x0) / (x1 - x0) * (MM.w - 2 * MM.px); }
  function mmY(y) { return MM.py + (y - y0) / (y1 - y0) * (MM.h - 2 * MM.py); }
  var puntos = H.photos.map(function (p, i) {
    var d = el('i', 'punto', 'left:' + (mmX(cx[i]) - 2).toFixed(1) + 'px;top:' + (mmY(cy[i]) - 2).toFixed(1) + 'px');
    minimapa.appendChild(d); return d;
  });
  var marca = el('i', 'marca'); marca.appendChild(el('i', 'h')); marca.appendChild(el('i', 'p')); minimapa.appendChild(marca);
  function marcar(idx) {
    puntos.forEach(function (d) { d.classList.remove('on'); });
    if (!idx) { marca.classList.remove('on'); return; }
    var sx = 0, sy = 0;
    idx.forEach(function (i) { puntos[i].classList.add('on'); sx += cx[i]; sy += cy[i]; });
    marca.style.left = (mmX(sx / idx.length) - 8).toFixed(1) + 'px';
    marca.style.top = (mmY(sy / idx.length) - 8).toFixed(1) + 'px';
    marca.classList.add('on');
  }
  function zonaVisible() {
    var sw = hscroll.scrollWidth, cw = hscroll.clientWidth;
    if (!sw) return;
    // proporciones (no dependen de la escala del navegador)
    var a = hscroll.scrollLeft / sw * 3325.4, b = a + cw / sw * 3325.4;
    var l = Math.max(0, mmX(a)), r = Math.min(MM.w, mmX(b));
    ventana.style.left = l.toFixed(1) + 'px'; ventana.style.width = Math.max(8, r - l).toFixed(1) + 'px';
  }
  hscroll.addEventListener('scroll', zonaVisible, { passive: true });
  window.addEventListener('resize', zonaVisible);

  // categorías y listas (variables del prototipo)
  var GRUPOS = { territorio: ['bajotierra', 'rio'], tema: ['llegados', 'ayudaron', 'persecucion', 'comunidad', 'justicia_pendiente', 'mitos'], tiempo: ['dictadura', 'democracia', 'rock', 'amia', 'evitar'], valores: ['justicia', 'vinculos', 'identidad'] };
  var st = { lista: null, hover: null, on: {}, btn: {} };
  function pintar() {
    Object.keys(GRUPOS).forEach(function (g) {
      var act = !!st.btn[g] || st.hover === g;
      document.getElementById('cat-' + g).classList.toggle('act', act);
      document.getElementById('lista-' + g).classList.toggle('on', st.lista === g);
      GRUPOS[g].forEach(function (i) {
        var on = !!st.on[i];
        lineas[i].classList.toggle('on', on);
        (destellos[i] || []).forEach(function (d) { d.classList.toggle('on', on); });
        var it = document.querySelector('.item[data-item="' + i + '"]'); if (it) it.classList.toggle('sel', on);
      });
    });
  }
  document.querySelectorAll('#s-inicio .cat').forEach(function (c) {
    var g = c.dataset.cat;
    c.addEventListener('click', function () {
      if (st.btn[g]) {
        // apagar: el botón vuelve al original y se apaga lo que tenía elegido
        st.btn[g] = false;
        GRUPOS[g].forEach(function (i) { st.on[i] = false; });
        if (st.lista === g) {
          st.lista = null;
          Object.keys(st.btn).forEach(function (k) { if (st.btn[k]) st.lista = k; });
        }
        st.hover = null; // aunque el mouse siga encima, se ve apagado
      } else {
        st.btn[g] = true; st.lista = g;
        GRUPOS[g].forEach(function (i) { st.on[i] = true; });
      }
      pintar();
    });
    c.addEventListener('mouseenter', function () { st.hover = g; pintar(); });
    c.addEventListener('mouseleave', function () { st.hover = null; pintar(); });
  });
  document.querySelectorAll('.item').forEach(function (it) {
    it.addEventListener('click', function () { var i = it.dataset.item; st.on[i] = !st.on[i]; pintar(); });
  });

  // recorridos del fondo (prender / apagar)
  var bConex = document.getElementById('ini-conex');
  app.appendChild(bConex); // fuera de la sección: así queda fijo por encima del pie al scrollear
  // cuando aparece el pie, el botón se apoya justo arriba (no lo tapa)
  var pie = document.getElementById('pie');
  function apoyarConex() {
    if (!app.classList.contains('ini-f')) return;
    var z = parseFloat(getComputedStyle(root).getPropertyValue('--z')) || 1;
    var tapa = window.innerHeight - pie.getBoundingClientRect().top;
    bConex.style.bottom = Math.max(28, tapa / z + 20).toFixed(1) + 'px';
  }
  window.addEventListener('scroll', apoyarConex, { passive: true });
  window.addEventListener('resize', apoyarConex);
  bConex.addEventListener('click', function () {
    var off = sIni.classList.toggle('sin-conex');
    bConex.setAttribute('aria-pressed', off ? 'false' : 'true');
  });

  // "?": pop-up con lo que significa cada conexión (sirve para el inicio y para el mapa)
  window.popQ = function (btn, pop, marcar) {
    app.appendChild(pop); // por encima de todo (también de la barra del logo)
    function abrir() {
      if (marcar) marcar(pop);
      pop.classList.add('open'); pop.setAttribute('aria-hidden', 'false'); btn.setAttribute('aria-expanded', 'true');
      var x = pop.querySelector('.q-x'); if (x) x.focus({ preventScroll: true });
    }
    function cerrar() {
      if (!pop.classList.contains('open')) return;
      pop.classList.remove('open'); pop.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false');
      btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); abrir(); });
    pop.addEventListener('click', function (e) { if (!e.target.closest('.q-card') || e.target.closest('.q-x')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
    document.addEventListener('ruta', cerrar);
  };
  popQ(document.getElementById('ini-q'), document.getElementById('ini-info'), function (pop) {
    pop.querySelectorAll('.q-txt p').forEach(function (p) { p.classList.toggle('act', !!st.btn[p.dataset.cat]); });
  });

  // secuencia de intro: intro 1 → 2 → 3 → 4
  var timers = [];
  function clearT() { timers.forEach(clearTimeout); timers = []; }
  function irA(estado) {
    sIni.classList.remove('st-c', 'st-c2', 'st-s', 'st-f');
    sIni.classList.add(estado);
    app.classList.toggle('ini-f', estado === 'st-f');
    if (estado === 'st-f') apoyarConex();
    var k = estado === 'st-s' ? 's' : (estado === 'st-f' ? 'f' : 'c');
    fotos.forEach(function (f) { pos(f, f._p[k]); });
    zonas.forEach(function (z) { z.style.display = estado === 'st-f' ? 'block' : 'none'; });
    setTimeout(zonaVisible, 50);
  }
  function scrollInicial() {
    hscroll.scrollLeft = 0;
    var r1 = hscroll.getBoundingClientRect(), r2 = lienzo.getBoundingClientRect();
    var z = r2.width / 3325.4;
    var x0 = 950.4 - (parseFloat(getComputedStyle(root).getPropertyValue('--ox')) || 0);
    hscroll.scrollLeft = x0 * z / (r1.width / hscroll.clientWidth || 1);
    // corrección por si el navegador mide scrollLeft en otra escala
    var off = (hscroll.getBoundingClientRect().left - lienzo.getBoundingClientRect().left) / z;
    if (off > 1 && Math.abs(off - x0) > 2) hscroll.scrollLeft *= x0 / off;
  }
  var palabra = el('p', 'intro-rastros');
  // el mismo logo de la barra (vector), en grande
  var logoSvg = document.querySelector('.logo .logo-svg');
  if (logoSvg) palabra.appendChild(logoSvg.cloneNode(true));
  palabra.setAttribute('aria-label', 'rastros');
  lienzo.insertBefore(palabra, lienzo.firstChild);
  function armarCirculo() {
    // como en los frames “intro 1 – frase”: primero rastros, después se van revelando las fotos hasta formar el círculo:
    // cada una aparece primero como contorno y se va llenando de a poco con la foto
    sIni.classList.remove('listo', 'armando');
    fotos.forEach(function (f) { f.classList.add('oc'); });
    void sIni.offsetWidth;
    sIni.classList.add('armando');
    var orden = fotos.slice().sort(function (a, b) { return (a._p.st || 8) - (b._p.st || 8); });
    var t = 1100;
    orden.forEach(function (f, i) {
      timers.push(setTimeout(function () { f.classList.remove('oc'); }, t));
      t += Math.max(110, 200 - i * 4);
    });
    timers.push(setTimeout(function () { sIni.classList.add('listo'); }, t + 1200));
    timers.push(setTimeout(function () { sIni.classList.remove('armando'); }, t + 4200));
  }
  function reiniciarIntro() {
    clearT(); st = { lista: null, hover: null, on: {}, btn: {} }; pintar(); marcar(null);
    Object.keys(cards).forEach(function (k) { cards[k].classList.remove('on'); });
    irA('st-c'); requestAnimationFrame(scrollInicial); armarCirculo();
  }
  document.getElementById('empezar').addEventListener('click', function () {
    clearT(); fotos.forEach(function (f) { f.classList.remove('oc'); }); sIni.classList.remove('armando'); irA('st-c2');
    timers.push(setTimeout(function () { irA('st-s'); }, 1000));            // 0.9 s + 0.1 s
    timers.push(setTimeout(function () { irA('st-f'); }, 1000 + 1700));     // 1.6 s + 0.1 s
  });

  /* ================= MAPA: tarjeta del Santuario ================= */
  document.querySelectorAll('.hot[data-pop]').forEach(function (b) {
    b.addEventListener('click', function (ev) { ev.stopPropagation(); document.getElementById(b.dataset.pop).classList.add('open'); });
  });
  document.addEventListener('click', function (ev) {
    document.querySelectorAll('.pop.open').forEach(function (p) { if (!p.contains(ev.target)) p.classList.remove('open'); });
  });

  /* ================= MENÚ ================= */
  var mbtn = document.getElementById('menu-btn'), mpop = document.getElementById('menu-pop');
  mbtn.addEventListener('click', function (ev) { ev.stopPropagation(); var o = !mpop.classList.contains('open'); mpop.classList.toggle('open', o); mbtn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', function (ev) { if (!mpop.contains(ev.target)) { mpop.classList.remove('open'); mbtn.setAttribute('aria-expanded', 'false'); } });

  /* ================= RUTAS ================= */
  var screens = {};
  document.querySelectorAll('.screen').forEach(function (s) { screens[s.dataset.route] = s; });
  var actual = null;
  function ruta() {
    var r = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
    if (!screens[r]) r = 'inicio';
    var s = screens[r];
    mpop.classList.remove('open');
    mpop.querySelectorAll('a').forEach(function (a) { a.classList.toggle('act', a.dataset.r === r); });
    document.querySelectorAll('.pop.open').forEach(function (p) { p.classList.remove('open'); });
    if (actual !== s) {
      if (actual) actual.classList.remove('on', 'fade-in');
      s.classList.add('on', 'fade-in'); actual = s;
      window.scrollTo(0, 0);
    }
    app.setAttribute('data-logo', s.dataset.logo || '');
    rutaActual = s.classList.contains('mem') ? 'ficha' : r; escalar();
    document.body.style.backgroundColor = getComputedStyle(s).backgroundColor;
    if (r === 'inicio') reiniciarIntro(); else app.classList.remove('ini-f');
    document.dispatchEvent(new CustomEvent('ruta', { detail: { r: r, s: s } }));
  }
  window.addEventListener('hashchange', ruta);
  window.RASTROS = { ruta: ruta };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ruta); else setTimeout(ruta, 0);
})();
