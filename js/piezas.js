/* rastros — fichas técnicas de las piezas, en 3D: armadas, y despiezadas al pasar el cursor.
   Va al final de "¿Qué es rastros?". Los modelos salen de los archivos de Rhino de cada memorial. */
import * as THREE from './three.module.min.js';

const BASE = 'assets/piezas/';
const PIEZAS = [
  { id: 'luz-activar', lejos: 1.45, nombre: 'Luz de piso Cromañón', inst: 'Activar',
    desc: 'Luz led embutida en el piso con tapa de hierro calada que señala el memorial de Cromañón a 150 mts.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato transparente, módulo led',
    implantacion: 'Embutida 2,8 cm en el piso sobre mortero de asiento; 2 tornillos laterales con tarugos al piso' },
  { id: 'luz-amia', lejos: 1.45, nombre: 'Luz de piso AMIA', inst: 'Activar',
    desc: 'Luz led embutida en el piso con tapa de hierro calada que señala el memorial AMIA a 500 mts.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato transparente, módulo led',
    implantacion: 'Embutida 2,8 cm en el piso sobre mortero de asiento; 2 tornillos laterales con tarugos al piso' },
  { id: 'luz-esma', lejos: 1.45, nombre: 'Luz de piso ESMA', inst: 'Activar',
    desc: 'Luz led embutida en el piso con tapa de hierro calada que señala el sitio de memoria ESMA a 150 mts.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato transparente, módulo led',
    implantacion: 'Embutida 2,8 cm en el piso sobre mortero de asiento; 2 tornillos laterales con tarugos al piso' },
  { id: 'cano-activar', nombre: 'Caños de la parada', inst: 'Activar',
    desc: 'Un caño alto y uno corto, curvos, con luz led detrás de un vidrio en la punta, junto a la parada de colectivo.',
    material: 'Caños de acero galvanizado Ø 8 cm con aro de remate al piso',
    implantacion: 'Encamisados 28 y 53 cm en el andén' },
  { id: 'luz-guiar', lejos: 1.45, nombre: 'Luz guía', inst: 'Guiar',
    desc: 'Luz led embutida en el piso con tapa de hierro calada en forma de flecha que orienta el recorrido.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato transparente, módulo led',
    implantacion: 'Embutida 2,8 cm en el piso sobre mortero de asiento; 2 tornillos laterales con tarugos al piso' },
  { id: 'arbol', nombre: 'Árbol rastros', inst: 'Memorializar',
    medidas: '255 cm de alto - copa de 185 × 177 cm - raíces de 43 cm',
    desc: 'Tres caños que forman un tronco y se abren en ramas con discos; abajo se extienden sobre el piso y se clavan como raíces.',
    material: 'Tres caños de acero galvanizado Ø 6 cm; raíces de barra de acero Ø 3 cm',
    implantacion: 'Las ramas apoyan sobre el piso y 9 barras entran 35 cm encamisadas al suelo' },
  { id: 'cano-chico', nombre: 'Caño chico', inst: 'Memorializar',
    medidas: '300 × 194 cm - 69 cm de ancho con discos',
    desc: 'Caño curvo con luz led en el extremo; sostiene los discos de caras y los discos de luz del recorrido.',
    material: 'Acero galvanizado semi satinado Ø 8 cm, espesor 3 mm',
    implantacion: 'Empotrado en el piso con aro de remate; abrazaderas para los discos' },
  { id: 'canos-altos', nombre: 'Caños altos en par', inst: 'Memorializar',
    medidas: '355 cm de alto - 464 × 180 cm entre apoyos',
    desc: 'Dos caños curvos que se unen arriba con una unión atornillada y forman un arco sobre el recorrido.',
    material: 'Acero galvanizado semi satinado Ø 8 cm, espesor 3 mm',
    implantacion: 'Encamisados 40 cm al piso; unión atornillada Ø 11,6 × 22 cm' },
  { id: 'banco', nombre: 'Banco', inst: 'Memorializar',
    medidas: '123 × 66 × 27 cm, más 5 cm enterrado',
    desc: 'Banco de hormigón de forma orgánica, colado en el lugar, con una franja de hierro y pasaje para el caño.',
    material: 'Hormigón armado visto, franja de hierro de 3 mm, camisa Ø 12,7',
    implantacion: 'Embutido 5 cm con arranques Ø 8; el caño se empotra en un dado de 30 × 30 × 40 cm' },
  { id: 'discos-caras', nombre: 'Discos de caras', inst: 'Memorializar', giro: 75,
    medidas: 'Disco Ø 22,6 cm - 65 × 22 cm (2 discos)',
    desc: 'Discos de chapa calada con el rostro en semitono, que giran dentro de una horquilla tomada al caño.',
    material: 'Chapa de acero galvanizado de 3 mm calada; horquilla, pernos y abrazadera de acero',
    implantacion: 'El disco gira sobre dos pernos; la abrazadera se atornilla al caño Ø 8' },
  { id: 'disco-luz', nombre: 'Discos de luz', inst: 'Memorializar',
    medidas: 'Ø 23,4 × 1 cm - 45 × 23 cm (1 disco)',
    desc: 'Con la misma estructura que los discos de caras: gira dentro de una horquilla tomada al caño, con una tira led que ilumina hacia abajo a través del policarbonato.',
    material: 'Aros de acero galvanizado de 3 mm, tira led cálida, difusor de policarbonato de 3 mm',
    implantacion: 'Abrazadera atornillada al caño Ø 8; las capas se unen con tornillos pasantes' },
  { id: 'luz-piso', lejos: 1.45, nombre: 'Luz de piso con nombre', inst: 'Memorializar',
    medidas: 'Ø 10 × 3,4 cm - sobresale 0,6 cm del piso',
    desc: 'Luz led embutida en el piso con tapa de hierro calada con el nombre y la fecha de nacimiento de cada persona.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato',
    implantacion: 'Embutida 2,8 cm sobre mortero de asiento; 2 tornillos laterales con tarugos' },
  { id: 'luz-nunca', lejos: 1.45, nombre: 'Luz de piso Nunca Más', inst: 'Memorializar',
    desc: 'Luz led embutida en el piso con tapa de hierro calada con la frase Nunca Más y perforaciones, en la vereda de la ex ESMA.',
    material: 'Tapa de hierro calado de 2 mm, carcasa y aro de hierro, lente y difusor de policarbonato transparente, módulo led',
    implantacion: 'Embutida en la vereda sobre mortero de asiento; 2 tornillos laterales con tarugos al piso' },
  { id: 'enredadera', nombre: 'Enredadera', inst: 'Memorializar',
    medidas: 'Cuatro variantes de 26 a 62 cm - sobresalen hasta 16 cm',
    desc: 'Caños curvados que salen de la pared y vuelven a entrar, como una planta que crece sobre el muro.',
    material: 'Caño de acero galvanizado curvado Ø 6 cm',
    implantacion: 'Extremos empotrados 10 cm en la pared, en perforaciones Ø 6,5 rellenas con concreto' }
];
// nombres de las partes que se muestran despiezadas (si la ficha usa otros nombres que los de las capas)
const NOMBRES = { 'luz-piso': { 'disco de luz': 'módulo led', 'tapa calada y carcasa': 'tapa calada', 'carcasa': 'carcasa de empotrar' } };

const css = `
.pz{position:absolute;left:0;width:1440px;color:#1b1b1b}
.pz-cab{position:relative;margin:0 80px;padding:0 0 22px}
.pz-et{font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 18px}
.pz-tit{font-size:96px;line-height:.95;margin:0;letter-spacing:-.02em}
.pz-sub{font-size:20px;line-height:1.35;margin:16px 0 0;max-width:720px;opacity:.8}
.pz-cue{margin:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.65}
.pz-grilla{margin:0 80px;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(27,27,27,.25);border-left:1px solid rgba(27,27,27,.25)}
.pz-card{position:relative;border-right:1px solid rgba(27,27,27,.25);border-bottom:1px solid rgba(27,27,27,.25);padding:14px 18px 22px;display:flex;flex-direction:column;cursor:pointer;transition:background-color .35s}
.pz-card:hover,.pz-card.abierta{background:#fbf6dc}
.pz-top{display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.pz-inst i{display:inline-block;width:8px;height:8px;margin-right:6px;background:var(--c);vertical-align:0}
.pz-tabla{display:grid;grid-template-columns:max-content 1fr;column-gap:0;margin:10px 0 0;font-size:12px;line-height:1.35;color:#1b1b1b}
.pz-tabla dt{margin:0;padding:7px 18px 7px 0;border-top:1px solid rgba(27,27,27,.25);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:rgba(27,27,27,.7);line-height:1.7}
.pz-tabla dd{margin:0;padding:7px 0;border-top:1px solid rgba(27,27,27,.25)}
.pz-vis{position:relative;height:300px;margin:6px -8px 4px}
.pz-vis canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;touch-action:pan-y}
.pz-carga{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.5}
.pz-est{position:absolute;right:4px;bottom:2px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.65}
.pz-lab{position:absolute;left:0;top:0;font-size:10.5px;line-height:1.15;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .3s;padding:2px 5px;background:rgba(247,247,247,.9);border:1px dashed rgba(27,27,27,.55);color:#1b1b1b}
.pz-lead{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;transition:opacity .3s}
.pz-lead path{fill:none;stroke:#1b1b1b;stroke-width:.8;stroke-dasharray:2.5 2.5}
.pz-lead circle{fill:#1b1b1b}
.pz-nom{font-size:26px;line-height:1.05;margin:4px 0 6px}
.pz-desc{font-size:14px;line-height:1.4;margin:0 0 14px}
`;

const COL = { Memorializar: '#00855d', Guiar: '#8594ff', Activar: '#fde58b' };

function armarSeccion() {
  const qs = document.getElementById('s-quienes');
  if (!qs || qs.querySelector('.pz')) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const alto0 = parseFloat(qs.getAttribute('data-piezas-top')) || parseFloat(qs.style.height) || 2973;
  const pz = document.createElement('div');
  pz.className = 'pz g-l';
  pz.style.top = alto0 + 'px';
  pz.innerHTML = `
    <div class="pz-cab"><p class="pz-cue g-r">Pasá el cursor por una pieza para verla despiezada - arrastrá para girarla</p></div>
    <div class="pz-grilla"></div>`;
  qs.appendChild(pz);
  const grilla = pz.querySelector('.pz-grilla');
  PIEZAS.forEach((p, i) => {
    const c = document.createElement('article');
    c.className = 'pz-card';
    c.innerHTML = `
      <div class="pz-top g-r"><span>Pieza ${String(i + 1).padStart(2, '0')}</span><span class="pz-inst" style="--c:${COL[p.inst]}"><i></i>${p.inst}</span></div>
      <div class="pz-vis"><div class="pz-carga g-r">cargando</div></div>
      <h3 class="pz-nom g-m">${p.nombre}</h3>
      <p class="pz-desc g-l">${p.desc}</p>
      <dl class="pz-tabla">
        <dt class="g-r">Material</dt><dd class="g-l">${p.material}</dd>
        <dt class="g-r">Implantación</dt><dd class="g-l">${p.implantacion}</dd>
      </dl>`;
    grilla.appendChild(c);
    new Visor(c, p);
  });
  const ajustar = () => { qs.style.height = (alto0 + pz.offsetHeight + 110) + 'px'; };
  ajustar(); setTimeout(ajustar, 300);
  window.addEventListener('resize', ajustar);
  // si la página arrancó en otra pantalla, "¿Qué es rastros?" estaba oculta y las piezas medían 0:
  // se vuelve a medir al entrar y cada vez que cambia el alto de las piezas
  document.addEventListener('ruta', () => { setTimeout(ajustar, 30); setTimeout(ajustar, 600); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (pz.offsetHeight) ajustar(); }).observe(pz);
}

function inyectar(mat, u, ds) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = u; sh.uniforms.uDs = { value: ds };
    sh.vertexShader = 'attribute vec3 aDir;\nuniform float uT;\nuniform float uDs;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += aDir * (uT * uDs);');
  };
}

class Visor {
  constructor(card, p) {
    this.card = card; this.p = p; this.vis = card.querySelector('.pz-vis');
    this.t = 0; this.obj = 0; this.rot = 0; this.listo = false;
    this.u = { value: 0 };
    const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); this.cargar(); } }, { rootMargin: '400px' });
    io.observe(card);
    const abrir = (v) => { this.obj = v ? 1 : 0; card.classList.toggle('abierta', !!v); this.anim(); };
    card.addEventListener('mouseenter', () => abrir(1));
    card.addEventListener('mouseleave', () => abrir(0));
    // en pantallas táctiles: tocar arma / desarma
    card.addEventListener('click', (e) => { if (matchMedia('(hover: none)').matches && !this.arrastro) abrir(this.obj ? 0 : 1); });
    // arrastrar para girar
    let x0 = null, r0 = 0;
    this.vis.addEventListener('pointerdown', (e) => { x0 = e.clientX; r0 = this.rot; this.arrastro = false; });
    window.addEventListener('pointermove', (e) => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) this.arrastro = true; this.rot = r0 + dx * 0.01; this.pintar(); });
    window.addEventListener('pointerup', () => { x0 = null; setTimeout(() => { this.arrastro = false; }, 0); });
  }
  async cargar() {
    const [meta, bin] = await Promise.all([
      fetch(BASE + this.p.id + '.json').then(r => r.json()),
      fetch(BASE + this.p.id + '.txt').then(async (r) => {
        // los datos de la malla vienen en base64 (comprimidos con gzip)
        const txt = (await r.text()).trim(), bin = atob(txt), b = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
        const crudo = b.buffer;
        if (b[0] !== 0x1f || b[1] !== 0x8b) return crudo; // ya viene descomprimido
        return await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      })]);
    this.meta = meta;
    const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.ren = ren; this.vis.prepend(ren.domElement);
    const esc = new THREE.Scene(); this.esc = esc;
    esc.add(new THREE.HemisphereLight(0xffffff, 0xd9d6cc, 1.6));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(-2, 4, 3); esc.add(dl);
    const g = new THREE.Group(); g.scale.setScalar(meta.qs); this.g = g; esc.add(g);
    let rmax = 1, ramax = 1;
    for (const ch of meta.chunks) {
      const [col, op] = meta.mats[ch.mat];
      const pos = new Int16Array(bin, ch.pos, ch.nv * 3), dir = new Int8Array(bin, ch.dir, ch.nv * 3), ds = meta.ds;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, ch.idx, ch.ni), 1));
      const m = new THREE.MeshLambertMaterial({ color: col, flatShading: true, side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1,
        emissive: ch.mat === 'luz' ? 0x6b5a10 : 0x000000, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      inyectar(m, this.u, ds); g.add(new THREE.Mesh(geo, m));
      if (ch.ne) {
        const eg = new THREE.BufferGeometry();
        eg.setAttribute('position', new THREE.BufferAttribute(new Int16Array(bin, ch.epos, ch.ne * 3), 3));
        eg.setAttribute('aDir', new THREE.BufferAttribute(new Int8Array(bin, ch.edir, ch.ne * 3), 3));
        const lm = new THREE.LineBasicMaterial({ color: ch.mat === 'luz' ? 0x8f7c2c : 0x2b2b2b, transparent: true, opacity: ch.mat === 'vidrio' ? 0.35 : ch.mat === 'luz' ? 0.35 : 0.6 });
        inyectar(lm, this.u, ds); g.add(new THREE.LineSegments(eg, lm));
      }
      for (let i = 0; i < ch.nv * 3; i += 3) {
        const a = Math.hypot(pos[i], pos[i + 1], pos[i + 2]), b = Math.hypot(pos[i] + dir[i] * ds, pos[i + 1] + dir[i + 1] * ds, pos[i + 2] + dir[i + 2] * ds);
        if (a > ramax) ramax = a; if (b > rmax) rmax = b;
      }
    }
    this.radA = ramax * meta.qs; this.rad = Math.max(rmax, ramax) * meta.qs; this.az = ((meta.az || 45) + (this.p.giro || 0)) * Math.PI / 180;
    // líneas punteadas de guía y etiquetas de las partes
    const lg = new THREE.BufferGeometry(), lp = [];
    this.labs = meta.labels.map((l) => {
      lp.push(...l.a, ...l.b);
      const d = document.createElement('span'); d.className = 'pz-lab g-r';
      d.textContent = ((NOMBRES[this.p.id] || {})[l.t] || l.t).replace(/\s*Ø\s*[\d,]+/g, '').trim(); this.vis.appendChild(d);
      return { el: d, b: new THREE.Vector3(...l.b) };
    });
    // líneas punteadas desde cada parte hasta su nombre (en una columna aparte, sin tapar la pieza)
    this.lead = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.lead.setAttribute('class', 'pz-lead');
    this.vis.appendChild(this.lead);
    // cámara isométrica
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -this.rad * 10, this.rad * 10); this.cam = cam;
    this.vis.querySelector('.pz-carga').remove();
    this.listo = true;
    new ResizeObserver(() => this.medir()).observe(this.vis); this.medir();
  }
  medir() {
    if (!this.listo) return;
    const w = this.vis.clientWidth, h = this.vis.clientHeight; if (!w || !h) return;
    this.ren.setSize(w, h, false);
    this.asp = w / h; this.pintar();
  }
  anim() {
    if (!this.listo || this.corriendo) return;
    this.corriendo = true;
    const paso = () => {
      this.t += (this.obj - this.t) * 0.12;
      if (Math.abs(this.obj - this.t) < 0.002) this.t = this.obj;
      this.pintar();
      if (this.t !== this.obj) requestAnimationFrame(paso); else this.corriendo = false;
    };
    requestAnimationFrame(paso);
  }
  // nombres de las partes: cada uno en un lugar libre (sin pieza debajo), cerca de su parte y dentro del recuadro
  ubicar() {
    const W = this.vis.clientWidth, H = this.vis.clientHeight, C = 4;
    const gw = Math.ceil(W / C), gh = Math.ceil(H / C), occ = new Uint8Array(gw * gh);
    const gl = this.ren.getContext(), bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight;
    const px = new Uint8Array(bw * bh * 4);
    gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const kx = bw / W, ky = bh / H;
    for (let y = 0; y < bh; y += 2) for (let x = 0; x < bw; x += 2) {
      if (px[(y * bw + x) * 4 + 3] > 16) { const gx = Math.floor(x / kx / C), gy = Math.floor((bh - 1 - y) / ky / C); if (gx < gw && gy < gh) occ[gy * gw + gx] = 1; }
    }
    // la pieza ocupa también un poco alrededor
    const ocu = occ.slice();
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (occ[y * gw + x]) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < gw && Y < gh) ocu[Y * gw + X] = 1; }
    const v = new THREE.Vector3(), puestos = [];
    const pos = this.labs.map((l) => { v.copy(l.b).project(this.cam); return { l, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, w: l.el.offsetWidth, h: l.el.offsetHeight }; })
      .sort((p, q) => p.y - q.y);
    const tapa = (L, T, w, h) => {
      let n = 0;
      for (let y = Math.floor(T / C); y <= Math.floor((T + h) / C); y++) for (let x = Math.floor(L / C); x <= Math.floor((L + w) / C); x++) if (x >= 0 && y >= 0 && x < gw && y < gh && ocu[y * gw + x]) n++;
      return n;
    };
    let svg = '';
    pos.forEach((p) => {
      let mejor = null;
      for (const r of [16, 26, 38, 52, 68, 86, 106, 130, 160]) for (let k = 0; k < 24; k++) {
        const t = k / 24 * Math.PI * 2, cx = p.x + Math.cos(t) * (r + p.w / 2), cy = p.y + Math.sin(t) * (r + p.h / 2);
        const L = cx - p.w / 2, T = cy - p.h / 2;
        if (L < 2 || T < 2 || L + p.w > W - 2 || T + p.h > H - 2) continue;
        let c = tapa(L, T, p.w, p.h) * 40 + r * 0.6;
        for (const q of puestos) if (L < q.L + q.w + 4 && L + p.w + 4 > q.L && T < q.T + q.h + 4 && T + p.h + 4 > q.T) c += 100000;
        if (!mejor || c < mejor.c) mejor = { c, L, T };
      }
      if (!mejor) mejor = { L: Math.min(W - p.w - 2, Math.max(2, p.x + 10)), T: Math.min(H - p.h - 2, Math.max(2, p.y - p.h / 2)) };
      puestos.push({ L: mejor.L, T: mejor.T, w: p.w, h: p.h });
      p.l.el.style.transform = `translate(${mejor.L.toFixed(1)}px,${mejor.T.toFixed(1)}px)`;
      const ex = Math.min(Math.max(p.x, mejor.L), mejor.L + p.w), ey = Math.min(Math.max(p.y, mejor.T), mejor.T + p.h);
      svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="1.8"/><path d="M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
    });
    this.lead.innerHTML = '';
  }
  pintar() {
    if (!this.listo) return;
    const e = this.t * this.t * (3 - 2 * this.t); // suave
    this.u.value = e;
    const sc = (this.radA + (this.rad - this.radA) * e) * 0.98 * (this.p.lejos || 1), a = this.asp || 1;
    Object.assign(this.cam, { left: -sc * a, right: sc * a, top: sc, bottom: -sc }); this.cam.updateProjectionMatrix();
    const ang = this.az + this.rot, d = this.rad * 3;
    this.cam.position.set(Math.sin(ang) * d, d * 0.82, Math.cos(ang) * d); this.cam.lookAt(0, 0, 0);
    this.ren.render(this.esc, this.cam);
    const vis = e > 0.85 ? 1 : 0;
    if (vis && this.labs.length) this.ubicar(); else this.lead.innerHTML = '';
    this.labs.forEach((l) => { l.el.style.opacity = vis; });
    this.lead.style.opacity = vis;
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armarSeccion); else armarSeccion();
