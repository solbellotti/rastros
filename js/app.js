/* rastros — navegación, menú e interacciones (traducción del prototipo de Figma) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var root = document.documentElement;

  /* ---------- escala: el diseño mide 1440 px de ancho ---------- */
  function escalar() {
    var w = document.documentElement.clientWidth || window.innerWidth;
    root.style.setProperty('--z', (w / 1440).toFixed(5));
  }
  escalar();
  window.addEventListener('resize', escalar);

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
    var img = el('img'); img.src = 'home/' + p.img.replace('.png', '.webp'); img.alt = ''; img.decoding = 'async';
    f.appendChild(img); pos(f, p.c); f._p = p; lienzo.appendChild(f); fotos.push(f);
  });

  // tarjetas al pasar el mouse
  var cards = {};
  function card(name) {
    if (cards[name]) return cards[name];
    var sz = H.cards[name];
    var c = el('div', 'card', 'width:' + sz[0] + 'px;height:' + sz[1] + 'px');
    var img = el('img'); img.src = 'home/card_' + name + '.webp'; img.alt = name.replace(/_/g, ' ');
    c.appendChild(img); lienzo.appendChild(c); cards[name] = c; return c;
  }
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
    lienzo.appendChild(z); return z;
  }
  var zonas = [];
  H.photos.forEach(function (p, i) { if (p.card) zonas.push(hoverZona(p.f[0], p.f[1], p.f[2], p.f[3], p.card, p.rel, [i])); });
  var ob = H.olimpo.box; var zo = hoverZona(ob[0], ob[1], ob[2], ob[3], 'el_olimpo', H.olimpo.rel, [24, 25, 26, 27]); zo.style.borderRadius = '0'; zonas.push(zo);
  zonas.forEach(function (z) { z.style.display = 'none'; });

  // mini mapa guía: cada punto es un círculo del explorador; la franja muestra la zona visible
  var minimapa = document.getElementById('minimapa');
  var ventana = document.getElementById('ventana');
  var MM = { w: 271, h: 132, px: 10, py: 12 };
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
      }
      pintar();
    });
    c.addEventListener('mouseenter', function () { st.hover = g; pintar(); });
    c.addEventListener('mouseleave', function () { st.hover = null; pintar(); });
  });
  document.querySelectorAll('.item').forEach(function (it) {
    it.addEventListener('click', function () { var i = it.dataset.item; st.on[i] = !st.on[i]; pintar(); });
  });

  // secuencia de intro: intro 1 → 2 → 3 → 4
  var timers = [];
  function clearT() { timers.forEach(clearTimeout); timers = []; }
  function irA(estado) {
    sIni.classList.remove('st-c', 'st-c2', 'st-s', 'st-f');
    sIni.classList.add(estado);
    var k = estado === 'st-s' ? 's' : (estado === 'st-f' ? 'f' : 'c');
    fotos.forEach(function (f) { pos(f, f._p[k]); });
    zonas.forEach(function (z) { z.style.display = estado === 'st-f' ? 'block' : 'none'; });
    setTimeout(zonaVisible, 50);
  }
  function scrollInicial() {
    hscroll.scrollLeft = 0;
    var r1 = hscroll.getBoundingClientRect(), r2 = lienzo.getBoundingClientRect();
    var z = r2.width / 3325.4;
    hscroll.scrollLeft = 950.4 * z / (r1.width / hscroll.clientWidth || 1);
    // corrección por si el navegador mide scrollLeft en otra escala
    var off = (hscroll.getBoundingClientRect().left - lienzo.getBoundingClientRect().left) / z;
    if (off > 1 && Math.abs(off - 950.4) > 2) hscroll.scrollLeft *= 950.4 / off;
  }
  function reiniciarIntro() {
    clearT(); st = { lista: null, hover: null, on: {}, btn: {} }; pintar(); marcar(null);
    Object.keys(cards).forEach(function (k) { cards[k].classList.remove('on'); });
    irA('st-c'); requestAnimationFrame(scrollInicial);
  }
  document.getElementById('empezar').addEventListener('click', function () {
    clearT(); irA('st-c2');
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
    document.querySelectorAll('.pop.open').forEach(function (p) { p.classList.remove('open'); });
    if (actual !== s) {
      if (actual) actual.classList.remove('on', 'fade-in');
      s.classList.add('on', 'fade-in'); actual = s;
      window.scrollTo(0, 0);
    }
    app.setAttribute('data-logo', s.dataset.logo || '');
    if (r === 'inicio') reiniciarIntro();
    document.dispatchEvent(new CustomEvent('ruta', { detail: { r: r, s: s } }));
  }
  window.addEventListener('hashchange', ruta);
  window.RASTROS = { ruta: ruta };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ruta); else setTimeout(ruta, 0);
})();
