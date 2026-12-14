/* rastros — "¿Qué es rastros?" armado según el Figma (cuadro WEB 1440 × 2870).
   Al final va "Sistema rastros" con las piezas en 3D (js/piezas.js). */
(function () {
  'use strict';
  var qs = document.getElementById('s-quienes');
  if (!qs) return;

  // nube de círculos con borde (como las etiquetas del Figma)
  function nube(x, y, d, xs, alto, texto, tam, tx, ty, conBorde) {
    var w = Math.max.apply(null, xs) - x + d, cs = xs.map(function (cx) { return '<circle cx="' + (cx - x + d / 2) + '" cy="' + (d / 2) + '" r="' + (d / 2) + '"/>'; }).join('');
    return '<svg class="abs" style="left:' + x + 'px;top:' + y + 'px;overflow:visible" width="' + w + '" height="' + d + '" aria-hidden="true">' +
      (conBorde ? '<g fill="none" stroke="#1b1b1b" stroke-width="2">' + cs + '</g>' : '') + '<g fill="#fde58b">' + cs + '</g></svg>' +
      '<p class="abs s-med nowrap" style="left:' + tx + 'px;top:' + ty + 'px;font-size:' + tam + 'px;line-height:1.15;color:#1b1b1b">' + texto + '</p>';
  }
  function numero(x, y, n, tx, ty) {
    return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:62px;height:62px;border-radius:50%;background:#fde58b;border:1.06px solid #1b1b1b"></div>' +
      '<p class="abs s-semi" style="left:' + tx + 'px;top:' + ty + 'px;width:19px;font-size:42.28px;line-height:1.15;text-align:center;color:#000">' + n + '</p>';
  }
  function pregunta(x, y, tam, texto, w, color) {
    color = color || '#1b1b1b';
    return '<p class="abs s-med" style="left:' + x + 'px;top:' + y + 'px;font-size:' + tam + 'px;width:' + w + 'px;line-height:1.15;color:' + color + ';white-space:pre">  ' + texto + '</p>' +
      '<p class="abs s-med" style="left:' + (x + 1) + 'px;top:' + y + 'px;font-size:' + tam + 'px;line-height:1.15;color:' + color + '"><span class="espejo">¿</span></p>';
  }

  var h = '';
  // encabezado: degradé gris y título
  h += '<img class="abs" src="assets/img/nuevas/qs-hero.webp" alt="Pasaje de los Pibes de Cromañón: arcos con luces" decoding="async" style="left:calc(-1 * var(--ox, 0px));top:67px;width:calc(1440px + 2 * var(--ox, 0px));height:316px;object-fit:cover;object-position:50% 0%;max-width:none">';
  h += '<div class="abs" style="left:calc(-1 * var(--ox, 0px));top:67px;width:calc(1440px + 2 * var(--ox, 0px));height:316px;background:linear-gradient(to bottom,rgba(27,27,27,0),rgba(27,27,27,.75))"></div>';
  h += '<div class="abs s-med" style="left:50px;top:219px;font-size:62.01px;color:#f7f7f7"><p style="margin:0;line-height:1.15;white-space:pre">  QUÉ ES</p><p style="margin:0;line-height:.9">RASTROS?</p></div>';
  h += '<p class="abs s-med" style="left:52px;top:219px;font-size:62.01px;line-height:1.15;color:#f7f7f7"><span class="espejo">¿</span></p>';
  // recuadro violeta
  h += '<p class="abs s-med" style="left:762px;top:936px;width:619px;font-size:17.73px;line-height:1.35;color:#1b1b1b">Rastros se despliega en la ciudad mediante intervenciones de distintas escalas que acompañan al usuario desde el descubrimiento de una memoria hasta el encuentro con sus historias. Cada intervención forma parte de una experiencia que articula el territorio, las personas y el archivo digital.</p>';
  // propuesta
  h += '<p class="abs s-reg" style="left:387px;top:434px;width:615px;text-align:center;font-size:48.66px;line-height:.94;color:#1b1b1b">Proponemos una nueva forma de encontrarnos con la memoria en la ciudad.</p>';
  // nuestra misión
  h += '<div class="abs" style="left:calc(-1 * var(--ox, 0px));top:663px;width:calc(1440px + 2 * var(--ox, 0px));height:193px;background:#fde58b"></div>';
  h += nube(582, 635, 57, [582, 617, 657, 694, 729, 767, 801], 57, 'Nuestra misión', 33.34, 606, 643, true);
  h += '<p class="abs g-l" style="left:249px;top:701px;width:1021px;text-align:center;font-size:30px;line-height:1.3;color:#1b1b1b">Buscamos recuperar historias que muchas veces pasan desapercibidas, acercándolas a las personas a través de experiencias que invitan a descubrir, reconocer y conectar con las huellas del pasado.</p>';
  // ¿qué hacemos?
  h += pregunta(52, 928, 59.64, 'QUÉ HACEMOS?', 519);
  h += '<img class="abs" src="assets/img/nuevas/qs-activar.webp" alt="Activar: parada de colectivo con el cartel “Estás en zona de memorial”" decoding="async" loading="lazy" style="left:52px;top:1087px;width:461px;height:461px;border-radius:50%">';
  h += '<img class="abs" src="assets/img/nuevas/qs-memorializar.webp" alt="Memorializar: Pasaje de los Pibes de Cromañón con arcos de luces" decoding="async" loading="lazy" style="left:930px;top:1087px;width:461px;height:461px;border-radius:50%">';
  h += '<img class="abs" src="assets/img/nuevas/qs-guiar.webp" alt="Guiar: luz en el piso con forma de flecha" decoding="async" loading="lazy" style="left:487px;top:1096px;width:461px;height:461px;border-radius:50%">';
  // las tres instancias
  [[100, 122, 279, 'En las zonas de llegada más frecuentes del barrio, generamos curiosidad por los hechos y comunicamos la cercanía de los memoriales presentes.'],
   [571, 593, 237, 'A través de señalización en el piso, guiamos a las personas que transiten a 500 metros del memorial hacia el.'],
   [1020, 1042, 237, 'Intervenimos memoriales con la propuesta objetual de Rastros para generar recorridos más sensibles que conecten a las personas con la memoria.']]
    .forEach(function (b) {
      h += '<div class="abs" style="left:' + b[0] + 'px;top:1661px;width:315px;height:167px;background:#fde58b;border:1px solid #000"></div>';
      h += '<p class="abs g-xl" style="left:' + b[1] + 'px;top:1695px;width:' + b[2] + 'px;font-size:16px;line-height:1.15;color:#1b1b1b">' + b[3] + '</p>';
    });
  h += nube(183, 1619, 60, [183, 220, 263, 298], 60, 'Activar', 42.28, 203, 1624, true);
  h += nube(645, 1619, 60, [645, 682, 726], 60, 'Guiar', 42.28, 665, 1624, true);
  h += nube(1084, 1618, 60, [1084, 1121, 1165, 1204, 1241, 1281, 1318], 60, 'Memorializar', 42.28, 1104, 1623, true);
  h += numero(88, 1618, 1, 110, 1625) + numero(547, 1618, 2, 569, 1625) + numero(986, 1617, 3, 1008, 1624);
  // ¿cómo lo hacemos?
  h += '<div class="abs" style="left:calc(-1 * var(--ox, 0px));top:1938px;width:calc(1440px + 2 * var(--ox, 0px));height:367px;background:#f9e697"></div>';
  h += pregunta(81, 1998, 29.82, 'CÓMO LO HACEMOS?', 331);
  h += '<p class="abs g-l" style="left:80px;top:2053px;width:1100px;font-size:40px;line-height:1.25;color:#1b1b1b">A través de la luz y la sombra, hacemos presentes a las personas que conmemoramos, generando una experiencia que invita a detenernos, permanecer y conectar con ellas.</p>';
  // ¿para qué? / ¿para quién?
  h += '<div class="abs" style="left:80px;top:2378px;width:620px;height:2px;background:#1b1b1b"></div><div class="abs" style="left:740px;top:2378px;width:620px;height:2px;background:#1b1b1b"></div>';
  h += pregunta(81, 2402, 40, 'Para qué?', 291) + pregunta(740, 2402, 40, 'Para quién?', 291);
  h += '<p class="abs g-l" style="left:81px;top:2468px;width:530px;font-size:25px;line-height:1.25;color:#1b1b1b">Que perdure en el tiempo, sobre todo para las generaciones futuras.</p>';
  h += '<p class="abs g-l" style="left:740px;top:2468px;width:616px;font-size:25px;line-height:1.25;color:#1b1b1b">Acercarse a lo que conmemora un memorial de modo accesible y sensible, para despertar una conexión emocional que perdure.</p>';
  // sistema rastros (debajo van las piezas)
  h += '<h2 class="abs s-med nowrap" style="left:80px;top:2615px;margin:0;font-size:59.64px;line-height:1.15;font-weight:500;color:#1b1b1b">SISTEMA RASTROS</h2>';

  var st = document.createElement('style'); st.textContent = '#s-quienes p,#s-quienes h2{margin:0}'; document.head.appendChild(st);
  qs.innerHTML = h;
  qs.style.height = '2870px';
  qs.setAttribute('data-piezas-top', '2715');
})();
