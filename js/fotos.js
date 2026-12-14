/* rastros — fotos nuevas de algunas fichas y de "¿Qué es rastros?"
   Las fotos de cada ficha están dentro de una sola imagen de fondo. Para cambiar una foto
   se busca, dentro de esa imagen, el recuadro (.ff) que la contiene y se le pone encima la nueva.
   Los recuadros amarillos (o sin foto) no se tocan nunca. */
(function () {
  'use strict';
  var FICHAS = {
    // la foto vieja (la de la escultura con el edificio de vidrio) se cambia:
    // donde aparece primero va la placa con los nombres; donde se repite, la pasarela
    'plaza-amia': { poner: [], cajas: [
      { left: 889, top: 255, src: 'assets/img/nuevas/amia-muro.webp' },
      { left: 268, top: 1645, src: 'assets/img/nuevas/amia-pasarela.webp' },
      { left: 820, top: 2126, src: 'assets/img/nuevas/amia-muro.webp' }] },
    // la primera foto de la ficha (sin contar los recuadros amarillos) pasa a ser la nueva
    // la foto grande de arriba (la de los botones guardar / Ir) pasa a ser la del muro "Memoria y Justicia"
    'memorial-atentado-amia': { poner: [], cajas: [{ left: 889, top: 329, principal: true, src: 'assets/img/nuevas/memorial-amia.webp' }] },
    'parque-de-la-memoria': { primera: true, poner: ['assets/img/nuevas/parque-1.webp'],
      // la foto del camino con bancos verdes (al lado del texto "El Parque de la Memoria…")
      cajas: [{ left: 268, top: 1756, junto: 'El Parque de la Memoria se encuentra', src: 'assets/img/nuevas/parque-2.webp' }] }
  };

  function cargar(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function listaImg(img) {
    return new Promise(function (ok) {
      if (img.complete && img.naturalWidth) return ok(img);
      img.addEventListener('load', function () { ok(img); }, { once: true });
    });
  }
  // histograma de color (4 × 4 × 4) y datos de la zona
  function datos(img, sx, sy, sw, sh) {
    var c = document.createElement('canvas'); c.width = c.height = 24;
    var x = c.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, 24, 24);
    var d = x.getImageData(0, 0, 24, 24).data, h = new Array(64).fill(0), n = d.length / 4, r = 0, g = 0, b = 0, l = [], i;
    for (i = 0; i < d.length; i += 4) {
      h[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)]++;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; l.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
    }
    var m = l.reduce(function (a, v) { return a + v; }, 0) / n;
    var sd = Math.sqrt(l.reduce(function (a, v) { return a + (v - m) * (v - m); }, 0) / n);
    return { h: h.map(function (v) { return v / n; }), r: r / n, g: g / n, b: b / n, sd: sd };
  }
  function parecido(a, b) { var s = 0; for (var i = 0; i < 64; i++) s += Math.min(a.h[i], b.h[i]); return s; }
  function esAmarilloOVacio(z) { return z.sd < 14 || (z.r > 200 && z.g > 175 && z.b < 175 && z.r - z.b > 50); }
  // dónde está la foto dentro del recuadro (el recuadro puede tener margen del color de fondo)
  function limites(img, k, L, T, W, H) {
    var w = Math.max(1, Math.round(W)), h = Math.max(1, Math.round(H));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.drawImage(img, L * k, T * k, W * k, H * k, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data;
    function distinto(p) { return Math.abs(d[p] - 247) + Math.abs(d[p + 1] - 247) + Math.abs(d[p + 2] - 247) > 30; }
    var x0 = w, x1 = -1, y0 = h, y1 = -1, X, Y;
    for (Y = 0; Y < h; Y += 2) {
      var n = 0; for (X = 0; X < w; X += 3) if (distinto((Y * w + X) * 4)) n++;
      if (n > w / 3 * 0.5) { if (Y < y0) y0 = Y; y1 = Y; }
    }
    for (X = 0; X < w; X += 2) {
      var m = 0; for (Y = 0; Y < h; Y += 3) if (distinto((Y * w + X) * 4)) m++;
      if (m > h / 3 * 0.5) { if (X < x0) x0 = X; x1 = X; }
    }
    if (x1 < 0 || y1 < 0 || x1 - x0 < W * 0.5 || y1 - y0 < H * 0.5) return { l: 0, t: 0, w: W, h: H };
    return { l: x0, t: y0, w: Math.min(W - x0, x1 - x0 + 2), h: Math.min(H - y0, y1 - y0 + 2) };
  }
  function poner(caja, src, r, conFranja) {
    if (caja.querySelector('.ff-nueva')) return;
    var sec = caja.closest('.screen');
    if (sec) (sec.__reg = sec.__reg || []).push({ l: (parseFloat(caja.style.left) || 0) + r.l, t: (parseFloat(caja.style.top) || 0) + r.t, w: r.w, h: r.h, src: src, franja: !!conFranja });
    var dentro = caja.querySelector('.ff-i') || caja;
    var im = document.createElement('img');
    im.className = 'ff-nueva'; im.src = src; im.alt = ''; im.decoding = 'async';
    im.style.cssText = 'position:absolute;left:' + r.l + 'px;top:' + r.t + 'px;width:' + r.w + 'px;height:' + r.h + 'px;object-fit:cover;max-width:none';
    dentro.appendChild(im);
    if (conFranja) { // la franja amarilla de la foto principal (como en el Figma: 53 px de 318, amarilla al 70 %, borde punteado)
      var f = document.createElement('i');
      f.className = 'ff-franja';
      f.style.cssText = 'position:absolute;left:' + r.l + 'px;top:' + r.t + 'px;width:' + r.w + 'px;height:' + Math.round(r.h * 53 / 318) + 'px;background:rgba(253,229,139,.7);outline:.9px dashed #000;outline-offset:-.9px;pointer-events:none';
      dentro.appendChild(f);
    }
  }
  var hechas = {};
  function procesar(slug, sec) {
    var cfg = FICHAS[slug], s = sec || document.getElementById('s-' + slug);
    if (!cfg || !s || s.__fotos) return;
    var fondo = s.querySelector('.mem-img'); if (!fondo) return;
    if (!fondo.getAttribute('src') && fondo.getAttribute('data-src')) fondo.src = fondo.getAttribute('data-src');
    s.__fotos = true;
    return s.__prom = Promise.all([listaImg(fondo), cfg.buscar ? cargar(cfg.buscar) : Promise.resolve(null)]).then(function (r) {
      var img = r[0], ref = r[1];
      var k = img.naturalWidth / 1440;
      var gb = s.querySelector('.guardar'), gTop = gb ? parseFloat(gb.style.top) : null;
      var cajas = Array.prototype.slice.call(s.querySelectorAll('.ff:not(.sm)')).map(function (c) {
        var L = parseFloat(c.style.left) || 0, T = parseFloat(c.style.top) || 0, W = parseFloat(c.style.width) || 0, H = parseFloat(c.style.height) || 0;
        var z = null, r = null;
        try { r = limites(img, k, L, T, W, H); z = datos(img, (L + r.l) * k, (T + r.t) * k, r.w * k, r.h * k); } catch (e) { z = null; }
        return { c: c, top: T, z: z, r: r, franja: gTop != null && gTop > T - 20 && gTop < T + H };
      }).filter(function (o) { return o.z && !esAmarilloOVacio(o.z); })
        .sort(function (a, b) { return a.top - b.top; });
      var elegidas;
      if (cfg.buscar && ref) {
        var zr = datos(ref, 0, 0, ref.naturalWidth, ref.naturalHeight);
        cajas.forEach(function (o) { o.p = parecido(o.z, zr); });
        var mejor = Math.max.apply(null, cajas.map(function (o) { return o.p; }).concat([0]));
        elegidas = cajas.filter(function (o) { return o.p >= 0.55 && o.p >= mejor - 0.3; }).slice(0, cfg.poner.length);
      } else {
        elegidas = cajas.slice(0, cfg.poner.length);
      }
      elegidas.forEach(function (o, i) { poner(o.c, cfg.poner[i], o.r, o.franja); });
      (cfg.cajas || []).forEach(function (q) {
        var mejor = null, dm = 140, ql = q.left, qt = q.top, lim = null;
        if (q.principal) { // la caja que tiene los botones guardar / Ir
          var gp = s.querySelector('.guardar');
          if (gp) { var gy = parseFloat(gp.style.top);
            Array.prototype.forEach.call(s.querySelectorAll('.ff:not(.sm)'), function (c) {
              var T = parseFloat(c.style.top) || 0, H = parseFloat(c.style.height) || 0;
              if (gy > T - 20 && gy < T + H && (!mejor || H > (parseFloat(mejor.style.height) || 0))) mejor = c;
            });
            if (mejor) dm = -1;
          }
        }
        if (q.junto) { // la foto que está al lado de un texto: se busca la caja a la izquierda de ese texto
          Array.prototype.some.call(s.querySelectorAll('.ft, p, div'), function (t) {
            if (t.children.length > 3 || (t.textContent || '').replace(/\s+/g, ' ').indexOf(q.junto) < 0) return false;
            var e = t; while (e && e !== s && !e.style.top) e = e.parentElement;
            if (!e || e === s) return false;
            qt = parseFloat(e.style.top) || qt; lim = parseFloat(e.style.left) || null; return true;
          });
        }
        Array.prototype.forEach.call(s.querySelectorAll('.ff:not(.sm)'), function (c) {
          var L = parseFloat(c.style.left) || 0, T = parseFloat(c.style.top) || 0, W = parseFloat(c.style.width) || 0;
          var d = lim != null ? (L + W <= lim + 30 ? Math.abs(T - qt) + Math.max(0, lim - (L + W)) * 0.3 : 1e9) : Math.hypot(L - ql, T - qt);
          if (dm >= 0 && d < dm) { dm = d; mejor = c; }
        });
        if (!mejor) return;
        var L = parseFloat(mejor.style.left) || 0, T = parseFloat(mejor.style.top) || 0, W = parseFloat(mejor.style.width) || 0, H = parseFloat(mejor.style.height) || 0, r;
        try { r = limites(img, k, L, T, W, H); } catch (e) { r = { l: 0, t: 0, w: W, h: H }; }
        var gb2 = s.querySelector('.guardar'), gT = gb2 ? parseFloat(gb2.style.top) : null;
        poner(mejor, q.src, r, gT != null && gT > T - 20 && gT < T + H);
      });
    });
  }
  function ver() {
    var r = (location.hash || '').replace(/^#\/?/, '');
    if (FICHAS[r]) setTimeout(function () { procesar(r); }, 50);
  }
  document.addEventListener('ruta', ver);
  ver();

  // las miniaturas de "Mis guardados" son copias de las fichas (sin las cajas de fotos):
  // se les pegan encima las mismas fotos nuevas que lleva la ficha
  function copias() {
    Array.prototype.forEach.call(document.querySelectorAll('.gd-item'), function (a) {
      var slug = (a.getAttribute('href') || '').replace(/^#\/?/, ''), c = a.querySelector('.gd-mini > .screen');
      if (!c || c.__fotos) return;
      c.__fotos = true;
      var orig = document.getElementById('s-' + slug); if (!orig) return;
      // la franja amarilla de la foto principal lleva el globito "Ir" y el marcador de guardado, como en la ficha
      function botones() {
        Array.prototype.forEach.call(orig.querySelectorAll('.guardar, .ir-pill'), function (b) {
          var k = b.cloneNode(true); k.removeAttribute('id');
          Array.prototype.forEach.call(k.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
          if (k.classList.contains('guardar')) k.classList.add('gs');
          k.style.pointerEvents = 'none'; k.style.zIndex = '3'; k.setAttribute('tabindex', '-1'); k.setAttribute('aria-hidden', 'true');
          c.appendChild(k);
        });
      }
      if (!FICHAS[slug]) { botones(); return; }
      if (!orig.__prom) procesar(slug);
      (orig.__prom || Promise.resolve()).then(function () {
        (orig.__reg || []).forEach(function (p) {
          var im = document.createElement('img');
          im.className = 'ff-nueva'; im.src = p.src; im.alt = '';
          im.style.cssText = 'position:absolute;z-index:2;left:' + p.l + 'px;top:' + p.t + 'px;width:' + p.w + 'px;height:' + p.h + 'px;object-fit:cover;max-width:none';
          c.appendChild(im);
          if (p.franja) {
            var f = document.createElement('i');
            f.style.cssText = 'position:absolute;z-index:2;left:' + p.l + 'px;top:' + p.t + 'px;width:' + p.w + 'px;height:' + Math.round(p.h * 53 / 318) + 'px;background:rgba(253,229,139,.7);outline:.9px dashed #000;outline-offset:-.9px';
            c.appendChild(f);
          }
        });
        botones();
      });
    });
  }
  var pend = null;
  new MutationObserver(function () { clearTimeout(pend); pend = setTimeout(copias, 60); })
    .observe(document.body, { childList: true, subtree: true });
  copias();

  // "¡Sumate al archivo colectivo!": el texto queda centrado en el globito amarillo
  // (en el Figma el texto termina con un espacio y queda corrido a la izquierda)
  function centrarSumate(s) {
    if (!s || s.__sumate) return;
    var fondo = s.querySelector('.mem-img'), cajas = s.querySelectorAll('.ff.sm'), textos = s.querySelectorAll('.ft.sm-t');
    if (!fondo || !cajas.length || !textos.length) return;
    s.__sumate = true;
    listaImg(fondo).then(function (img) {
      var k = img.naturalWidth / 1440;
      Array.prototype.forEach.call(cajas, function (c) {
        var L = parseFloat(c.style.left) || 0, T = parseFloat(c.style.top) || 0, W = parseFloat(c.style.width) || 0, H = parseFloat(c.style.height) || 0, r;
        try { r = limites(img, k, L, T, W, H); } catch (e) { r = { l: 0, t: 0, w: W, h: H }; }
        // el texto que va sobre este globito
        var ft = null, dm = 1e9;
        Array.prototype.forEach.call(textos, function (t) {
          var d = Math.abs((parseFloat(t.style.top) || 0) - (T + H / 2)) + Math.abs((parseFloat(t.style.left) || 0) - L) * 0.2;
          if (d < dm) { dm = d; ft = t; }
        });
        if (!ft) return;
        // tal cual el Figma: globito de 272 × 83; caja de texto de 217,16 × 43,8 a 27,6 / 12,1 del borde del globito,
        // Seismic Medium 25,22 px, interlineado 100 %, centrado, subrayado, texto "¡Sumate a nuestro ⏎ archivo colectivo!"
        // el globito y su texto se dibujan de nuevo, copiados del Figma (grupo de 271 × 82,4 con 19 círculos
        // de 50,5 px #fde58b y el texto en una caja de 217,16 px a 26,98 / 11,82 del borde del grupo)
        var sc = r.w / 271;
        var CIRC = [[34.29,28.25],[55.27,31.9],[14.21,30.07],[109.1,28.25],[79.91,31.9],[0,0],[77.02,3.32],[170.45,3.32],[182.1,28.25],[25.25,0],[102.27,0],[195.7,0],[206.73,26.43],[136.47,28.25],[220.5,0],[50.33,0],[153.76,0],[160.2,26.43],[127.35,0]];
        var g = document.createElement('div');
        g.className = 'sm-figma';
        g.style.cssText = 'position:absolute;z-index:7;pointer-events:none;left:' + (L + r.l).toFixed(2) + 'px;top:' + (T + r.t).toFixed(2) + 'px;width:' + (271 * sc).toFixed(2) + 'px;height:' + (82.4 * sc).toFixed(2) + 'px';
        CIRC.forEach(function (p) {
          var o = document.createElement('i');
          o.style.cssText = 'position:absolute;border-radius:50%;background:#fde58b;left:' + (p[0] * sc).toFixed(2) + 'px;top:' + (p[1] * sc).toFixed(2) + 'px;width:' + (50.5 * sc).toFixed(2) + 'px;height:' + (50.5 * sc).toFixed(2) + 'px';
          g.appendChild(o);
        });
        var tx = document.createElement('p');
        tx.className = 's-med';
        tx.textContent = '¡Sumate a nuestro \narchivo colectivo!';
        tx.style.cssText = 'position:absolute;margin:0;left:' + (26.98 * sc).toFixed(2) + 'px;top:' + (11.82 * sc).toFixed(2) + 'px;width:' + (217.16 * sc).toFixed(2) + 'px;font-size:' + (25.22 * sc).toFixed(2) + 'px;line-height:1;letter-spacing:0;text-align:center;white-space:pre;color:#1b1b1b;text-decoration:underline;text-decoration-thickness:from-font;text-underline-position:from-font';
        g.appendChild(tx);
        s.appendChild(g);
        // el globito y el texto de antes quedan ocultos (el botón para hacer clic sigue igual)
        c.style.visibility = 'hidden';
        ft.style.visibility = 'hidden';
      });
    });
  }
  function sumates() {
    var r = (location.hash || '').replace(/^#\/?/, ''), s = r && document.getElementById('s-' + r);
    if (s && s.classList.contains('mem')) setTimeout(function () { centrarSumate(s); }, 60);
  }
  document.addEventListener('ruta', sumates);
  sumates();

  // archivo colectivo: botón "+" en la franja amarilla, alineado a la derecha, para sumar un aporte
  (function () {
    var com = document.getElementById('s-comunidad'), tit = com && com.querySelector('.ar-tit'), form = document.getElementById('ar-form');
    if (!tit || !form || tit.querySelector('.ar-mas')) return;
    var st = document.createElement('style');
    st.textContent = '#s-comunidad .ar-tit{display:flex;align-items:center;gap:16px;box-sizing:border-box;padding-right:calc(56px + var(--ox,0px))!important}' +
      '#s-comunidad .ar-tit .ar-mas{margin-left:auto}' +
      '.ar-mas{position:relative;width:34px;height:34px;flex:none;border-radius:50%;background:#1b1b1b;cursor:pointer;padding:0;border:0;transition:transform .3s var(--e-out),background-color .25s}' +
      '.ar-mas i{position:absolute;left:50%;top:50%;background:#fde58b;transform:translate(-50%,-50%)}' +
      '.ar-mas i:first-child{width:14px;height:1.6px}.ar-mas i:last-child{width:1.6px;height:14px}' +
      '.ar-mas:hover{transform:scale(1.08)}.ar-mas:focus-visible{outline:1.5px solid #1b1b1b;outline-offset:3px}';
    document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ar-mas'; b.title = 'Sumá tu aporte al archivo colectivo';
    b.setAttribute('aria-label', 'Sumá tu aporte al archivo colectivo');
    b.innerHTML = '<i></i><i></i>';
    tit.appendChild(b);
    b.addEventListener('click', function () {
      // abre el mismo formulario "Sumá tu aporte", vacío
      var fm = form.querySelector('.fm'); if (fm) fm.reset();
      var foto = form.querySelector('.fm-foto'), prev = form.querySelector('.fm-prev'), cnt = form.querySelector('.fm-cont');
      if (foto) foto.classList.remove('con'); if (prev) prev.removeAttribute('src'); if (cnt) cnt.textContent = '0 / 600';
      Array.prototype.forEach.call(form.querySelectorAll('.fm-op'), function (q) { q.classList.remove('on'); });
      Array.prototype.forEach.call(form.querySelectorAll('.fm-tags .tag'), function (t) { t.remove(); });
      form.classList.add('open'); form.setAttribute('aria-hidden', 'false');
      document.getElementById('app').setAttribute('data-capa', 'form');
    });
  })();

  // "¿Qué es rastros?": foto grande arriba, debajo del degradé y del título
  // (el render del Pasaje va ahora en el círculo de Memorializar, ver js/qs.js)
})();
