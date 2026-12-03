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
    p.addEventListener('click', function (e) { e.stopPropagation(); mostrar(i); });
  });
  cards.forEach(function (c, i) {
    c.addEventListener('mouseenter', function () { clearTimeout(tCerrar); });
    c.addEventListener('mouseleave', function () { ocultar(); });
  });
  mapa.addEventListener('click', function (e) { if (!e.target.closest('.mp-card,.mp-pt')) ocultar(true); });

  $$('.mp-cat', mapa).forEach(function (b) {
    b.addEventListener('mouseenter', function () { mapa.setAttribute('data-cat', b.dataset.cat); });
    b.addEventListener('mouseleave', function () { mapa.removeAttribute('data-cat'); });
  });

  var slugPunto = {};
  cards.forEach(function (c, i) { slugPunto[c.querySelector('.vi').getAttribute('href').slice(1)] = i; });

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

  /* ================= ARCHIVO COLECTIVO ================= */
  var A = window.ARCHIVO || [];
  var com = $('#s-comunidad');
  var cont = $('#ar-luces');
  var luces = [];
  A.forEach(function (d, i) {
    var b = el('button', 'luz', 'left:' + d.x + 'px;top:' + d.y + 'px');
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
  function abrirModal(i) { llenar(modal, A[i], 'aportes/a' + (i < 10 ? '0' : '') + i + '.webp'); }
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

  /* ================= newsletter del pie ================= */
  // no hay servidor: se arma un mail a rastros@gmail.com con el pedido de suscripción
  var news = document.getElementById('pie-news');
  news.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = document.getElementById('pie-mail');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value)) { m.focus(); return; }
    location.href = 'mailto:rastros@gmail.com?subject=' + encodeURIComponent('Suscripción a la newsletter') + '&body=' + encodeURIComponent('Quiero suscribirme a la newsletter de rastros con este mail: ' + m.value);
  });

  /* ================= al cambiar de pantalla ================= */
  document.addEventListener('ruta', function (e) {
    var r = e.detail.r, s = e.detail.s;
    enQS = r === 'quienes-somos'; logoQS();
    if (r === 'mapa') animarMapa();
    cerrarModal(); cerrarForm();
    if (r === 'comunidad') {
      if (pendiente.memorial) { var n = pendiente.memorial; pendiente.memorial = null; setTimeout(function () { abrirForm(n); }, 250); }
    }
    if (s.classList.contains('mem')) {
      var img = $('.mem-img', s);
      if (img && !img.getAttribute('src')) img.src = img.dataset.src;
    }
  });
})();
