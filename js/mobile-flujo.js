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
  function fotoMovil(ff, ancho) {
    var W = px(ff.style.width), H = px(ff.style.height);
    var w = W >= 300 ? ancho : Math.min(ancho, Math.round(W * 1.35));
    var sc = Math.min(w / W, 440 / H);  // las fotos muy altas no ocupan toda la pantalla
    w = Math.round(W * sc);
    var cont = el('div', 'm-foto');
    cont.style.width = w + 'px'; cont.style.height = (H * sc).toFixed(1) + 'px';
    cont.appendChild(ff);
    ff.style.transform = 'scale(' + sc.toFixed(5) + ')';
    ff.classList.add('ya');
    return cont;
  }
  // la ficha original queda intacta (la usan las miniaturas de "Mis guardados");
  // la columna del celu se arma con copias de sus textos y fotos
  function fichar(s) {
    if (!s || s.__flujo) return;
    s.__flujo = true;
    var img = $('.mem-img', s); if (img && !img.getAttribute('src') && img.dataset.src) img.src = img.dataset.src;
    var src = img && (img.getAttribute('src') || img.dataset.src);
    var col = el('div', 'm-flujo m-ficha');
    var ANCHO = Math.min(window.innerWidth || 393, 600) - 32;
    var items = [];
    $$(':scope > .ft', s).forEach(function (ft) {
      if (ft.classList.contains('sm-t')) return;
      if (ft.textContent.replace(/\s+/g, '').length < 3) return; // comillas sueltas y adornos
      items.push({ el: ft, t: px(ft.style.top), l: px(ft.style.left), f: 0 });
    });
    $$(':scope > .ff:not(.sm)', s).forEach(function (ff) { items.push({ el: ff, t: px(ff.style.top), l: px(ff.style.left), f: 1 }); });
    items.sort(function (a, b) { return Math.abs(a.t - b.t) < 45 ? a.l - b.l : a.t - b.t; });
    s.appendChild(col);
    var tit = null;
    items.forEach(function (it) {
      var k = it.el.cloneNode(true);
      if (it.f) {
        var fi = $('.ff-i', k); if (fi && src) fi.style.backgroundImage = 'url("' + src + '")';
        col.appendChild(fotoMovil(k, ANCHO)); return;
      }
      if (k.dataset) k.classList.remove('tw', 'fd', 'pa');
      col.appendChild(k); textoMovil(k);
      if (!tit && (k.classList.contains('tit1') || k.classList.contains('m-t-gr'))) {
        tit = k;
        // guardar e "Ir" debajo del título (los mismos botones, así siguen funcionando)
        var bt = el('div', 'm-botones');
        var g = $(':scope > .guardar', s), ir = $(':scope > .ir-pill', s) || $(':scope > a.ir', s);
        if (g) bt.appendChild(g); if (ir) bt.appendChild(ir);
        if (bt.children.length) col.appendChild(bt);
      }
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
    // "¡Sumate a nuestro archivo colectivo!" como un botón amarillo
    var sm = $(':scope > a.sumate', s);
    if (sm) { var b = sm.cloneNode(false); b.removeAttribute('style'); b.className = 'm-sumate s-med'; b.innerHTML = '¡Sumate a nuestro archivo colectivo!'; col.appendChild(b); }
    seguirAlto(s, col, 120);
  }
  // en las fichas con fotos nuevas, se espera a que estén puestas antes de copiarlas
  function prepararFicha(s) {
    if (!s || s.__flujo) return;
    setTimeout(function () {
      var listo = s.__prom || Promise.resolve();
      var t = setTimeout(function () { fichar(s); }, 4000);
      listo.then(function () { clearTimeout(t); fichar(s); });
    }, 150);
  }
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
})();
