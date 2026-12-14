/* rastros — celular: "¿Qué es rastros?", las fichas de cada memorial y "Mis guardados"
   se rearman en una sola columna a tamaño de celu (en la compu no cambia nada).
   Lo que en la compu pasa con el mouse encima (hover) acá pasa con un toque. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('mob')) return;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function zAct() { return parseFloat(getComputedStyle(root).getPropertyValue('--z')) || 1; }
  function px(v) { return parseFloat(v) || 0; }

  // alto de la pantalla = alto de la columna (en px del diseño)
  function seguirAlto(s, col, extra) {
    function medir() {
      if (!s.classList.contains('on')) return;
      var h = col.getBoundingClientRect().height;
      s.style.setProperty('height', ((h + (extra || 90)) / zAct()).toFixed(0) + 'px', 'important');
    }
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(col);
    document.addEventListener('ruta', function () { setTimeout(medir, 40); });
    setTimeout(medir, 60); setTimeout(medir, 1200);
  }

  /* ======================= FICHAS ======================= */
  // tamaño de letra en el celu según el tamaño en el diseño
  function tam(d) {
    if (d >= 55) return 26; if (d >= 40) return 21; if (d >= 29) return 16.5; if (d >= 23) return 15;
    if (d >= 18) return 12.5; if (d >= 13) return 11; if (d >= 9) return 10; return 9;
  }
  function textoMovil(ft) {
    var st = ft.getAttribute('style') || '';
    var k = /scale\(0?\.25\)/.test(st) ? 0.25 : 1;
    var base = px(ft.style.fontSize) || px(getComputedStyle(ft).fontSize) || 16;
    var r = tam(base * k) / base;
    $$('[style*="font-size"]', ft).concat([ft]).forEach(function (n) {
      var f = px(n.style.fontSize); if (f) n.style.fontSize = (f * r).toFixed(2) + 'px';
    });
    ft.classList.add('m-t');
    if (base * k >= 40) ft.classList.add('m-t-gr');
  }
  function listaImg(img) {
    return new Promise(function (ok) {
      if (img.complete && img.naturalWidth) return ok(img);
      img.addEventListener('load', function () { ok(img); }, { once: true });
      img.addEventListener('error', function () { ok(null); }, { once: true });
    });
  }
  // dónde hay dibujo dentro del recuadro (sin el margen del color de fondo) y cuánto ocupa
  function medir(img, k, L, T, W, H) {
    // filas y columnas donde la mitad o más es foto: así quedan afuera las líneas y los puntitos de adorno
    var w = Math.max(8, Math.round(W / 2)), h = Math.max(8, Math.round(H / 2));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.drawImage(img, L * k, T * k, W * k, H * k, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, fil = new Array(h).fill(0), col = new Array(w).fill(0), X, Y;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      var p = (Y * w + X) * 4;
      if (Math.abs(d[p] - 247) + Math.abs(d[p + 1] - 247) + Math.abs(d[p + 2] - 247) > 30) { fil[Y]++; col[X]++; }
    }
    var y0 = -1, y1 = -1, x0 = -1, x1 = -1;
    for (Y = 0; Y < h; Y++) if (fil[Y] >= w * 0.45) { if (y0 < 0) y0 = Y; y1 = Y; }
    for (X = 0; X < w; X++) if (col[X] >= h * 0.45) { if (x0 < 0) x0 = X; x1 = X; }
    var f = W / w;
    if (y0 < 0 || x0 < 0) return { foto: false };
    var r = { l: x0 * f, t: y0 * f, w: (x1 - x0 + 1) * f, h: (y1 - y0 + 1) * f };
    r.foto = r.w * r.h >= W * H * 0.3;
    return r;
  }
  // la foto se dibuja una sola vez en un lienzo del tamaño justo (así el scroll no se traba)
  function lienzo(img, k, L, T, W, H, ancho) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var c = document.createElement('canvas'); c.className = 'm-lienzo';
    c.width = Math.round(ancho * dpr); c.height = Math.round(ancho * H / W * dpr);
    c.getContext('2d').drawImage(img, L * k, T * k, W * k, H * k, 0, 0, c.width, c.height);
    return c;
  }
  // la ficha original queda intacta (la usan las miniaturas de "Mis guardados");
  // en el celu: una sola foto (la del principio, chica y nítida, con guardar e Ir sobre la franja) y los textos centrados
  function fichar(s) {
    if (!s || s.__flujo) return;
    s.__flujo = true;
    var id = (s.id || '').replace(/^s-/, '');
    var col = el('div', 'm-flujo m-ficha');
    var g = $(':scope > .guardar', s), ir = $(':scope > .ir-pill', s) || $(':scope > a.ir', s);
    var gTop = g ? px(g.style.top) : null, heroT = null, heroL = 0;
    $$(':scope > .ff:not(.sm)', s).forEach(function (ff) {
      var t = px(ff.style.top), h = px(ff.style.height);
      if (heroT == null && gTop != null && gTop > t - 20 && gTop < t + h) { heroT = t; heroL = px(ff.style.left); }
    });
    var items = [];
    $$(':scope > .ft', s).forEach(function (ft) {
      if (ft.classList.contains('sm-t')) return;
      if (ft.textContent.replace(/\s+/g, '').length < 3) return; // comillas sueltas y adornos
      items.push({ el: ft, t: px(ft.style.top), l: px(ft.style.left) });
    });
    if (heroT != null) items.push({ hero: 1, t: heroT, l: heroL });
    // una segunda foto, nítida (las demás no van en el celu)
    var SEG = {"santuario-cromanon":[30,738,1.7188],"plaza-rabino-marshall-meyer":[34,882,1.7268],"plazoleta-lucila-yaconis":[38,786,1.5714],"museo-sitio-de-memoria-esma":[30,818,1.7296],"parque-de-la-memoria":[268,1756,1.5417],"cenotafio-malvinas":[30,790,1.7378],"plaza-embajada-de-israel":[30,790,1.7296],"plaza-amia":[30,710,1.735],"mural-hospital-de-clinicas":[30,810,1.7405],"estacion-pasteur-amia":[22,790,1.7433],"mural-52-corazones":[30,746,1.7544],"el-atletico":[30,750,1.5988],"automotores-orletti":[30,798,1.6012],"el-olimpo":[306,762,0.8622],"esquina-charly-garcia":[30,842,1.7323],"fundacion-borges":[30,766,1.7323],"museo-de-la-inmigracion":[30,822,1.7268],"luca-prodan":[30,790,1.8771],"paseo-de-la-diversidad":[30,782,1.7268],"casa-museo-quinquela-martin":[30,814,1.746],"casa-papa-francisco":[30,838,1.7405],"plaza-de-la-shoa":[30,754,1.9366],"memorial-atentado-amia":[30,746,1.7405],"estacion-once":[30,782,1.7188],"casa-victoria-ocampo":[30,782,1.735],"estacion-carlos-jauregui":[30,782,1.7323],"museo-casa-gardel":[34,786,1.6975],"mural-clics-modernos":[30,782,1.5873],"casa-federico-moura":[398,798,0.7097],"la-casa-de-d10s":[30,678,1.735]};
    if (SEG[id]) items.push({ seg: 1, t: SEG[id][1], l: SEG[id][0], r: SEG[id][2] });
    items.sort(function (a, b) { return Math.abs(a.t - b.t) < 45 ? a.l - b.l : a.t - b.t; });
    s.appendChild(col);
    items.forEach(function (it) {
      if (it.seg) {
        var c2 = el('div', 'm-hero m-seg'), i2 = document.createElement('img');
        i2.alt = ''; i2.decoding = 'async'; i2.loading = 'lazy'; i2.style.aspectRatio = it.r; i2.src = 'assets/img/mem-foto/' + id + '.webp';
        c2.appendChild(i2); col.appendChild(c2); return;
      }
      if (!it.hero) { var k2 = it.el.cloneNode(true); k2.classList.remove('tw', 'fd', 'pa'); col.appendChild(k2); textoMovil(k2); return; }
      var cont = el('div', 'm-hero');
      var im = document.createElement('img'); im.alt = ''; im.decoding = 'async';
      im.src = 'assets/img/mem-hero/' + id + '.webp';
      cont.appendChild(im);
      if (g || ir) {
        // guardar e "Ir" adentro de la franja amarilla (arriba de la foto, 53/318 del alto), a la derecha
        var bt = el('div', 'm-botones m-sobre');
        if (g) bt.appendChild(g); if (ir) bt.appendChild(ir);
        cont.appendChild(bt);
      }
      col.appendChild(cont);
    });
    // testimonios: en la compu suben flotando; en el celu, uno debajo del otro (sin repetir)
    var vistos = {}, mfs = $$('.mem-flota .mf-in', s).filter(function (m) {
      var t = m.textContent.replace(/\s+/g, ' ').trim(); if (vistos[t]) return false; vistos[t] = 1; return true;
    });
    if (mfs.length) {
      var tl = el('div', 'm-testis');
      tl.appendChild(el('p', 'm-testis-t dm', 'Testimonios'));
      var mc = getComputedStyle($('.mem-flota', s)).getPropertyValue('--mc') || '#769f92';
      mfs.forEach(function (m) { var c = el('div', 'm-testi'); c.style.setProperty('--mc', mc); c.innerHTML = m.innerHTML; tl.appendChild(c); });
      col.appendChild(tl);
    }
    var sm = $(':scope > a.sumate', s);
    if (sm) { var b = sm.cloneNode(false); b.removeAttribute('style'); b.className = 'm-sumate s-med'; b.innerHTML = '¡Sumate a nuestro archivo colectivo!'; col.appendChild(b); }
    seguirAlto(s, col, 120);
  }
  function prepararFicha(s) { fichar(s); }
  function verFicha() {
    var r = (location.hash || '').replace(/^#\/?/, ''), s = r && document.getElementById('s-' + r);
    if (s && s.classList.contains('mem')) prepararFicha(s);
  }
  document.addEventListener('ruta', verFicha);
  verFicha();

  /* ======================= ¿QUÉ ES RASTROS? ======================= */
  var qs = document.getElementById('s-quienes');
  if (qs) {
    // nube de círculos con borde, igual que en la compu (js/qs.js), achicada con k
    var nube = function (t, xs, d, tam, dx, dy, k) {
      var x0 = xs[0], w = (xs[xs.length - 1] - x0 + d) * k, h = d * k, r = d * k / 2;
      var cs = xs.map(function (x) { return '<circle cx="' + ((x - x0) * k + r).toFixed(2) + '" cy="' + r.toFixed(2) + '" r="' + r.toFixed(2) + '"/>'; }).join('');
      return '<span class="m-nube" style="width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px">' +
        '<svg width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" style="overflow:visible" aria-hidden="true"><g fill="none" stroke="#1b1b1b" stroke-width="1">' + cs + '</g><g fill="#fde58b">' + cs + '</g></svg>' +
        '<b class="s-med" style="left:' + (dx * k).toFixed(1) + 'px;top:' + (dy * k).toFixed(1) + 'px;font-size:' + (tam * k).toFixed(2) + 'px">' + t + '</b></span>';
    };
    var preg = function (t) { return '<span class="espejo">¿</span>' + t; };
    var c = el('div', 'm-flujo m-qs');
    c.innerHTML =
      '<div class="mq-hero"><img src="assets/img/nuevas/qs-hero.webp" alt="Pasaje de los Pibes de Cromañón: arcos con luces"><i></i>' +
        '<h1 class="s-med">' + preg('QUÉ ES<br>RASTROS?') + '</h1></div>' +
      '<p class="mq-texto s-med">Rastros se despliega en la ciudad mediante intervenciones de distintas escalas que acompañan al usuario desde el descubrimiento de una memoria hasta el encuentro con sus historias. Cada intervención forma parte de una experiencia que articula el territorio, las personas y el archivo digital.</p>' +
      '<p class="mq-prop s-reg">Proponemos una nueva forma de encontrarnos con la memoria en la ciudad.</p>' +
      '<div class="mq-banda mq-mision">' + nube('Nuestra misión', [582, 617, 657, 694, 729, 767, 801], 57, 33.34, 24, 8, .5) + '<p class="g-l">Buscamos recuperar historias que muchas veces pasan desapercibidas, acercándolas a las personas a través de experiencias que invitan a descubrir, reconocer y conectar con las huellas del pasado.</p></div>' +
      '<h2 class="s-med">' + preg('QUÉ HACEMOS?') + '</h2>' +
      [['1', 'Activar', 'qs-activar', 'Activar: parada de colectivo con el cartel “Estás en zona de memorial”', 'En las zonas de llegada más frecuentes del barrio, generamos curiosidad por los hechos y comunicamos la cercanía de los memoriales presentes.', [183, 220, 263, 298]],
       ['2', 'Guiar', 'qs-guiar', 'Guiar: luz en el piso con forma de flecha', 'A través de señalización en el piso, guiamos a las personas que transiten a 500 metros del memorial hacia el.', [645, 682, 726]],
       ['3', 'Memorializar', 'qs-memorializar', 'Memorializar: Pasaje de los Pibes de Cromañón con arcos de luces', 'Intervenimos memoriales con la propuesta objetual de Rastros para generar recorridos más sensibles que conecten a las personas con la memoria.', [1084, 1121, 1165, 1204, 1241, 1281, 1318]]]
        .map(function (x) {
          return '<div class="mq-inst"><img src="assets/img/nuevas/' + x[2] + '.webp" alt="' + x[3] + '" loading="lazy">' +
            '<div class="mq-inst-t"><b class="s-semi">' + x[0] + '</b>' + nube(x[1], x[5], 60, 42.28, 20, 5, .42) + '</div><p class="g-xl">' + x[4] + '</p></div>';
        }).join('') +
      '<div class="mq-banda mq-como"><p class="s-med mq-chico">' + preg('CÓMO LO HACEMOS?') + '</p><p class="g-l">A través de la luz y la sombra, hacemos presentes a las personas que conmemoramos, generando una experiencia que invita a detenernos, permanecer y conectar con ellas.</p></div>' +
      '<div class="mq-para"><h3 class="s-med">' + preg('Para qué?') + '</h3><p class="g-l">Que perdure en el tiempo, sobre todo para las generaciones futuras.</p></div>' +
      '<div class="mq-para"><h3 class="s-med">' + preg('Para quién?') + '</h3><p class="g-l">Acercarse a lo que conmemora un memorial de modo accesible y sensible, para despertar una conexión emocional que perdure.</p></div>' +
      '<h2 class="s-med mq-sistema">SISTEMA RASTROS</h2><div class="mq-piezas"></div>';
    qs.appendChild(c);
    // las piezas 3D (las arma js/piezas.js) pasan a la columna, una debajo de la otra
    var lugar = $('.mq-piezas', c);
    function moverPiezas() {
      var pz = $(':scope > .pz', qs); if (pz) lugar.appendChild(pz);
      var cue = $('.pz-cue', lugar); if (cue) cue.textContent = 'Tocá una pieza para verla despiezada - deslizala de costado para girarla';
    }
    moverPiezas();
    new MutationObserver(moverPiezas).observe(qs, { childList: true });
    seguirAlto(qs, c, 60);
  }

  /* ======================= MIS GUARDADOS ======================= */
  var gd = document.getElementById('s-guardados');
  if (gd) {
    function altoGd() {
      if (!gd.classList.contains('on')) return;
      var g = $('.gd-grilla', gd); if (!g) return;
      var h = g.getBoundingClientRect().height + g.getBoundingClientRect().top - gd.getBoundingClientRect().top;
      gd.style.setProperty('height', ((h + 60) / zAct()).toFixed(0) + 'px', 'important');
    }
    document.addEventListener('ruta', function () { setTimeout(altoGd, 80); });
    document.addEventListener('guardados', function () { setTimeout(altoGd, 80); });
  }

  /* ======================= POP-UPS: la página de atrás no se mueve ======================= */
  // con un aporte, el formulario o una explicación abiertos, el fondo queda quieto hasta cerrarlos
  var app = document.getElementById('app'), trabado = false, yTrabado = 0;
  function abierto() {
    return (app && app.hasAttribute('data-capa')) || !!document.querySelector('.q-pop.open,.mp-fpop.open,.gd-conf.open');
  }
  function trabar() {
    var t = abierto();
    if (t === trabado) return;
    trabado = t;
    var b = document.body;
    if (t) {
      yTrabado = window.scrollY;
      b.style.position = 'fixed'; b.style.top = -yTrabado + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.overflow = 'hidden';
    } else {
      b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = ''; b.style.overflow = '';
      window.scrollTo(0, yTrabado);
    }
  }
  if (app) new MutationObserver(trabar).observe(app, { attributes: true, attributeFilter: ['data-capa'] });
  $$('.q-pop,.mp-fpop,.gd-conf,.ar-modal,.ar-form').forEach(function (p) { new MutationObserver(trabar).observe(p, { attributes: true, attributeFilter: ['class'] }); });
  document.addEventListener('click', function () { setTimeout(trabar, 50); });

  /* ======================= HOVER → TOQUE ======================= */
  // archivo colectivo: primer toque en una luz muestra sus palabras (como el hover); el segundo abre el aporte.
  // Se decide al soltar el dedo: así el iPhone no se queda en "hover" y no hacen falta tres toques.
  var movio = false, t0 = null;
  document.addEventListener('touchstart', function (e) { movio = false; t0 = e.touches[0] && { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (t0 && e.touches[0] && Math.hypot(e.touches[0].clientX - t0.x, e.touches[0].clientY - t0.y) > 10) movio = true; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (movio) return;
    var l = e.target.closest && e.target.closest('#s-comunidad .luz');
    if (!l) { if (!(e.target.closest && e.target.closest('.ar-modal'))) $$('#s-comunidad .luz.m-on').forEach(function (x) { x.classList.remove('m-on'); }); return; }
    if (l.classList.contains('m-on')) return; // segundo toque: sigue el click y se abre el aporte
    e.preventDefault(); // primer toque: no hay click, solo se muestran las palabras
    $$('#s-comunidad .luz.m-on').forEach(function (x) { x.classList.remove('m-on'); });
    l.classList.add('m-on');
  }, { passive: false });
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('#s-comunidad .luz');
    if (l) setTimeout(function () { l.classList.remove('m-on'); }, 400);
  });
  document.addEventListener('ruta', function () { $$('#s-comunidad .luz.m-on').forEach(function (x) { x.classList.remove('m-on'); }); });

  // archivo colectivo: al tocar una luz se muestra su texto un momento y se abre el aporte
  // (el click ya abre el aporte; acá solo se evita que quede "pegado" el hover)
  document.addEventListener('touchend', function () {
    var a = document.activeElement; if (a && a.blur && a.closest && a.closest('.luz,.pz-card')) a.blur();
  }, { passive: true });

  /* ======================= MAPA: grande, centrado y para recorrer ======================= */
  function rutaAhora() { return (location.hash || '').replace(/^#\/?/, '') || 'inicio'; }
  function armarMapa() {
    if (rutaAhora() !== 'mapa') return;
    var vh = window.innerHeight, vw = root.clientWidth || window.innerWidth, z = zAct();
    var arriba = 52, abajo = 112;                               // barra arriba; filtros abajo
    // el dibujo del mapa ocupa más o menos de y 120 a 520 del diseño: se centra eso en el espacio libre
    var y0 = arriba + Math.max(10, (vh - arriba - abajo - 400 * z) / 2 - 50) - 120 * z;
    root.style.setProperty('--mp-top', y0.toFixed(1) + 'px');
    root.style.setProperty('--mp-ctrl', (vh - abajo + 8).toFixed(1) + 'px');
    var vis = vw / z;                                          // ancho del diseño que entra en la pantalla
    window.mapaVista = { L: 720 - vis / 2, R: 720 + vis / 2 };
    if (window.mapaCentrar) window.mapaCentrar(870); else if (window.mapaRepintar) window.mapaRepintar();
  }
  document.addEventListener('ruta', function () { setTimeout(armarMapa, 30); });
  window.addEventListener('resize', function () { setTimeout(armarMapa, 60); });
  setTimeout(armarMapa, 80);

  /* ======================= ARCHIVO COLECTIVO: se recorre con el dedo y se acerca con dos dedos ======================= */
  var luces = document.getElementById('ar-luces'), sComA = document.getElementById('s-comunidad');
  if (luces && sComA) {
    var LS = 0.6, LX = 0, LY = 0, base = null;
    // con zoom real (no se agranda una imagen): las luces y las palabras se redibujan nítidas
    function pintarL() { luces.style.transform = 'none'; luces.style.zoom = LS.toFixed(3); luces.style.left = (LX / LS).toFixed(1) + 'px'; luces.style.top = (LY / LS).toFixed(1) + 'px'; }
    function centrarL() {
      var ls = $$('.luz', luces); if (!ls.length) return;
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      ls.forEach(function (b) { var x = px(b.style.left), y = px(b.style.top); x0 = Math.min(x0, x); x1 = Math.max(x1, x + 37); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 37); });
      base = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      LS = 0.6; LX = base.cx - base.cx * LS; LY = base.cy - base.cy * LS + 10; pintarL();
    }
    document.addEventListener('ruta', function () { if (rutaAhora() === 'comunidad') setTimeout(centrarL, 120); });
    setTimeout(centrarL, 500);
    function enDiseno(cx, cy) { var r = sComA.getBoundingClientRect(), z = zAct(); return [(cx - r.left) / z, (cy - r.top) / z]; }
    var g = null;
    luces.addEventListener('touchstart', function (e) {
      var t = e.touches;
      if (t.length === 1) g = { m: 1, p: enDiseno(t[0].clientX, t[0].clientY), lx: LX, ly: LY };
      else if (t.length === 2) {
        var c = enDiseno((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
        g = { m: 2, c: c, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1, ls: LS, lx: LX, ly: LY };
      }
    }, { passive: true });
    luces.addEventListener('touchmove', function (e) {
      if (!g) return;
      var t = e.touches; e.preventDefault();
      if (g.m === 1 && t.length === 1) {
        var p = enDiseno(t[0].clientX, t[0].clientY); LX = g.lx + p[0] - g.p[0]; LY = g.ly + p[1] - g.p[1];
      } else if (t.length === 2) {
        if (g.m !== 2) { g = { m: 2, c: enDiseno((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2), d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1, ls: LS, lx: LX, ly: LY }; return; }
        var d = Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
        var ns = Math.max(0.45, Math.min(3, g.ls * d / g.d));
        var c = enDiseno((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
        // el punto entre los dedos queda quieto
        LX = c[0] - (g.c[0] - g.lx) * (ns / g.ls); LY = c[1] - (g.c[1] - g.ly) * (ns / g.ls); LS = ns;
      }
      pintarL();
    }, { passive: false });
    luces.addEventListener('touchend', function (e) { if (!e.touches.length) g = null; }, { passive: true });
  }
})();

/* pie: en el celu el negro llega hasta abajo de la pantalla (sin franja clara debajo) */
(function () {
  if (!document.documentElement.classList.contains('mob')) return;
  var pie = document.getElementById('pie'); if (!pie) return;
  var base = null;
  function marcar() {
    // lo claro de la página llega hasta donde empieza el pie; de ahí para abajo, todo negro
    var y = pie.getBoundingClientRect().top + window.scrollY - document.body.getBoundingClientRect().top - window.scrollY;
    document.body.style.setProperty('--pie-top', Math.max(0, Math.round(y)) + 'px');
    document.body.style.setProperty('--pagina', document.body.style.backgroundColor || '#f7f7f7');
  }
  function pegar() {
    marcar();
    pie.style.paddingBottom = '';
    if (base == null) base = parseFloat(getComputedStyle(pie).paddingBottom) || 0;
    var r = pie.getBoundingClientRect(), fin = r.bottom + window.scrollY;
    var alto = Math.max(document.documentElement.scrollHeight, fin);
    var falta = window.innerHeight - fin;
    if (falta <= 1 || alto > fin + 1 && falta <= 0) return;
    // cuánto crece el pie en pantalla por cada px de relleno (el pie está escalado)
    pie.style.paddingBottom = (base + 100) + 'px';
    var k = (pie.getBoundingClientRect().height - r.height) / 100 || 1;
    pie.style.paddingBottom = (base + falta / k) + 'px';
  }
  function luego() { setTimeout(pegar, 60); setTimeout(pegar, 600); }
  document.addEventListener('ruta', luego);
  window.addEventListener('resize', luego);
  window.addEventListener('load', luego);
  luego();
  if (window.ResizeObserver) new ResizeObserver(function () { marcar(); }).observe(document.body);
})();
