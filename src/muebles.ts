/** Todo lo que no se mueve: piso, muros, escritorios, café, sofá, ping-pong y plantas. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIRECCION, departamento, type Empresa } from './datos.ts';
import { FONDO, MEDIO, SALA, type Plano, type Punto, type Sala } from './plano.ts';

export const mezcla = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;
export const colorDe = (id: string) => (id === 'direccion' ? DIRECCION : departamento(id)).color;

export class Piezas {
  private partes: BufferGeometry[] = [];
  private base = new Matrix4();
  en(p: Punto, giro = 0, y = 0) { this.base.compose(new Vector3(p.x, y, p.z), new Quaternion().setFromEuler(new Euler(0, giro, 0)), new Vector3(1, 1, 1)); return this; }
  pon(g: BufferGeometry, color: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const n = g.index ? g.toNonIndexed() : g.clone();
    n.deleteAttribute('uv');
    n.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(sx, sy, sz)).premultiply(this.base));
    const c = new Color(color), t = n.getAttribute('position').count, a = new Float32Array(t * 3);
    for (let i = 0; i < t; i++) c.toArray(a, i * 3);
    n.setAttribute('color', new BufferAttribute(a, 3));
    this.partes.push(n);
    return this;
  }
  /** Caja apoyada en `y`. Con `r` redondea los cantos. */
  caja(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, r = 0, ry = 0) {
    return this.pon(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d), color, x, y + h / 2, z, 0, ry);
  }
  cil(r1: number, r2: number, h: number, color: string, x = 0, y = 0, z = 0, lados = 20) { return this.pon(new CylinderGeometry(r1, r2, h, lados), color, x, y + h / 2, z); }
  bola(r: number, color: string, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) { return this.pon(new SphereGeometry(r, 14, 10), color, x, y, z, 0, 0, 0, sx, sy, sz); }
  geometria() { const g = mergeGeometries(this.partes); this.partes.forEach((p) => p.dispose()); this.partes = []; return g; }
}

const azarDe = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const VERDES = ['#3f8a5b', '#5aa469', '#2f6f4c', '#7bb661'];
const verde = (n: number) => VERDES[Math.abs(Math.floor(n)) % 4];
const MADERA = '#c99a63', CLARO = '#fbf8f2', TINTA = '#23302e';

const planta = (p: Piezas, x: number, z: number, n: number, alto = 1, maceta = '#e9e2d6') => {
  p.cil(0.2, 0.15, 0.32, maceta, x, 0, z, 16).cil(0.17, 0.17, 0.02, '#5b4636', x, 0.31, z, 16);
  const hojas = 6 + Math.floor(azarDe(n) * 3);
  for (let i = 0; i < hojas; i++) {
    const a = (i / hojas) * Math.PI * 2 + n, inc = 0.35 + azarDe(n + i) * 0.45, l = (0.34 + azarDe(n * 3 + i) * 0.22) * alto;
    p.pon(new SphereGeometry(1, 8, 6), verde(i + n), x + Math.sin(a) * Math.sin(inc) * l, 0.36 + Math.cos(inc) * l, z + Math.cos(a) * Math.sin(inc) * l, inc, 0, 0, 0.075, l, 0.03);
  }
  p.bola(0.2 * alto, verde(n), x, 0.5 + 0.16 * alto, z, 1, 1.25, 1);
};

const silla = (p: Piezas, color: string, z = 0) => p
  .caja(0.46, 0.08, 0.44, color, 0, 0.4, z, 0.04).caja(0.44, 0.44, 0.07, color, 0, 0.5, z - 0.23, 0.035)
  .cil(0.035, 0.035, 0.32, '#8b9391', 0, 0.09, z, 10).caja(0.44, 0.05, 0.07, '#5d6765', 0, 0.04, z, 0.02).caja(0.07, 0.05, 0.44, '#5d6765', 0, 0.04, z, 0.02);

function escritorio(p: Piezas, mesa: Punto, giro: number, color: string, n: number) {
  // Quien se sienta mira hacia +z local; su silla queda detrás.
  p.en(mesa, giro);
  p.caja(1.62, 0.06, 0.76, '#eed9b8', 0, 0.7, 0, 0.03);
  for (const x of [-0.72, 0.72]) p.caja(0.06, 0.7, 0.6, CLARO, x, 0, 0);
  p.caja(1.4, 0.34, 0.03, color, 0, 0.34, 0.3);
  p.caja(0.66, 0.4, 0.045, TINTA, 0, 0.86, 0.2, 0.02).caja(0.06, 0.12, 0.05, '#9aa3a1', 0, 0.76, 0.2).caja(0.26, 0.02, 0.16, '#9aa3a1', 0, 0.76, 0.2);
  p.caja(0.44, 0.02, 0.15, '#f4f4f1', 0, 0.76, -0.12).caja(0.08, 0.025, 0.11, '#f4f4f1', 0.33, 0.76, -0.12);
  const k = azarDe(n);
  if (k < 0.35) p.cil(0.05, 0.04, 0.1, color, -0.56, 0.76, -0.1, 12);
  else if (k < 0.7) p.caja(0.24, 0.05, 0.3, '#ffffff', -0.55, 0.76, 0, 0, 0.2).caja(0.2, 0.05, 0.26, mezcla(color, '#ffffff', 0.4), -0.55, 0.81, 0, 0, -0.1);
  else p.cil(0.07, 0.05, 0.1, '#ffffff', 0.62, 0.76, 0.15, 12).bola(0.11, verde(n), 0.62, 0.92, 0.15);
  if (azarDe(n + 5) > 0.5) p.cil(0.08, 0.08, 0.02, TINTA, -0.6, 0.76, 0.22, 14).cil(0.012, 0.012, 0.34, TINTA, -0.6, 0.78, 0.22, 6).pon(new CylinderGeometry(0.05, 0.11, 0.1, 14), color, -0.55, 1.12, 0.18, 0.4);
  silla(p, mezcla(color, '#23302e', 0.35), -0.8);
}

const lienzo = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) => {
  const l = document.createElement('canvas'); l.width = w; l.height = h;
  pinta(l.getContext('2d')!);
  const t = new CanvasTexture(l); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
};

const tablas = (w: number, d: number) => {
  const t = lienzo(512, 512, (c) => {
    for (let f = 0; f < 8; f++) for (let k = -1; k < 3; k++) {
      const x = k * 256 + (f % 2) * 128 + (f % 3) * 40;
      c.fillStyle = mezcla('#e7cda6', '#d6b588', azarDe(f * 7 + k * 3));
      c.fillRect(x, f * 64, 255, 63);
      c.fillStyle = 'rgba(120,80,40,.05)'; for (let v = 0; v < 3; v++) c.fillRect(x + 8, f * 64 + 12 + v * 18, 230, 1.5);
    }
  });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(w / 4, d / 4);
  return t;
};

/** Cartel con el logo y el nombre de la empresa. */
export function cartel(e: Empresa, logo: HTMLImageElement | null, ancho: number, alto: number) {
  const t = lienzo(1024, Math.round((1024 * alto) / ancho), (c) => {
    const W = c.canvas.width, H = c.canvas.height;
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0, 0, W, H, 44); c.fill();
    c.fillStyle = e.color; c.fillRect(0, H - 22, W, 22);
    const lado = H * 0.62, x0 = 56, y0 = (H - lado) / 2 - 8;
    let tx = x0;
    if (logo) {
      const k = Math.min((logo.width > logo.height * 1.6 ? W * 0.42 : lado) / logo.width, lado / logo.height);
      const w = logo.width * k, h = logo.height * k;
      c.drawImage(logo, x0, (H - h) / 2 - 8, w, h); tx = x0 + w + 44;
    } else {
      c.fillStyle = e.color; c.beginPath(); c.roundRect(x0, y0, lado, lado, lado * 0.24); c.fill();
      c.fillStyle = '#fff'; c.font = `800 ${lado * 0.62}px "Bricolage Grotesque Variable", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText((e.nombre.trim()[0] ?? 'O').toUpperCase(), x0 + lado / 2, y0 + lado / 2 + lado * 0.04); tx = x0 + lado + 44;
    }
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#14211f';
    const nombre = e.nombre.trim() || 'Tu empresa';
    let s = H * 0.44; c.font = `700 ${s}px "Bricolage Grotesque Variable", sans-serif`;
    const cabe = W - tx - 40, m = c.measureText(nombre).width;
    if (m > cabe) { s = Math.max(30, (s * cabe) / m); c.font = `700 ${s}px "Bricolage Grotesque Variable", sans-serif`; }
    c.fillText(nombre, tx, H / 2 - 4, cabe);
  });
  return new Mesh(new PlaneGeometry(ancho, alto), new MeshBasicMaterial({ map: t, transparent: true }));
}

export interface Fijo { grupo: Group; pantallas: { sala: string; puesto: number; malla: Mesh<PlaneGeometry, MeshBasicMaterial> }[]; ventanas: MeshBasicMaterial; pelota: Mesh }

export function construye(plano: Plano, e: Empresa, logo: HTMLImageElement | null): Fijo {
  const grupo = new Group(), p = new Piezas(), vidrio = new Piezas(), cielo = new Piezas();
  const { ancho } = plano, izq = -ancho / 2, der = ancho / 2, N = -MEDIO - FONDO, S = MEDIO + FONDO;
  const MURO = '#f5f1ea', BAJO = 0.95, ALTO = 2.55;
  p.en({ x: 0, z: 0 });
  p.caja(ancho + 0.9, 0.5, S * 2 + 0.9, '#b9aa95', 0, -0.56, 0, 0.2);

  const piso = new Mesh(new PlaneGeometry(ancho, S * 2), new MeshLambertMaterial({ map: tablas(ancho, S * 2) }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -0.05; piso.receiveShadow = true; grupo.add(piso);

  // Muros altos al fondo (norte y oeste) y bajos por delante, para ver todo por dentro.
  const alfeizar = (n: number, largo: number, pon: (u: number, y: number, w: number, h: number, c: string, q: Piezas) => void) => {
    const paso = largo / n;
    for (let i = 0; i < n; i++) { const u = -largo / 2 + (i + 0.5) * paso; pon(u, 0.95, paso * 0.72, 1.18, '#d7cfc2', p); pon(u, 1.01, paso * 0.72 - 0.12, 1.06, '#ffffff', cielo); }
  };
  p.caja(ancho + 0.36, ALTO, 0.2, MURO, 0, -0.05, N - 0.1);
  alfeizar(plano.columnas * 2, ancho, (u, y, w, h, c, q) => q.en({ x: 0, z: 0 }).caja(w, h, q === p ? 0.05 : 0.03, c, u, y, N + (q === p ? 0.02 : 0.045)));
  p.en({ x: 0, z: 0 }).caja(0.2, ALTO, S * 2 + 0.2, MURO, izq - 0.1, -0.05, 0);
  p.caja(ancho + 0.36, 0.42, 0.2, MURO, 0, -0.05, S + 0.1).caja(0.2, 0.42, S * 2 + 0.2, MURO, der + 0.1, -0.05, 0);

  const pantallas: Fijo['pantallas'] = [];
  const muroLado = new Set<string>();
  const habitacion = (s: Sala, viva: boolean) => {
    const color = viva ? colorDe(s.id) : '#8aa79b';
    p.en({ x: 0, z: 0 });
    p.caja(SALA - 0.1, 0.05, FONDO - 0.1, viva ? mezcla(color, '#ffffff', 0.7) : '#cfe0cd', s.cx, -0.045, s.cz);
    for (const x of [s.x0, s.x1]) {
      const k = `${x.toFixed(1)}|${s.norte}`;
      if (muroLado.has(k) || Math.abs(x - izq) < 0.01 || Math.abs(x - der) < 0.01) continue;
      muroLado.add(k);
      p.caja(0.14, BAJO, FONDO, MURO, x, 0, s.cz).caja(0.18, 0.05, FONDO, '#ffffff', x, BAJO, s.cz);
    }
    if (!viva) {
      const v = s.norte ? 1 : -1;
      planta(p, s.x0 + 0.7, s.cz - v * 2.1, s.cx + 3, 1.5); planta(p, s.x1 - 0.7, s.cz - v * 2.2, s.cx + 7, 1.2); planta(p, s.x1 - 0.8, s.cz + v * 1.9, s.cx + 9, 0.9); planta(p, s.x0 + 0.8, s.cz + v * 1.8, s.cx + 4, 1);
      return;
    }
    const zp = s.norte ? s.z1 : s.z0;
    for (const l of [-1, 1]) p.caja(SALA / 2 - 1, BAJO, 0.14, MURO, s.cx + l * (SALA / 4 + 0.5), 0, zp).caja(SALA / 2 - 1, 0.07, 0.19, color, s.cx + l * (SALA / 4 + 0.5), BAJO, zp);
    p.caja(1.9, 0.02, 0.8, mezcla(color, '#ffffff', 0.25), s.cx, 0.005, zp + (s.norte ? -0.55 : 0.55));
    const puestos = s.id === 'direccion' ? s.puestos.slice(0, 1) : s.puestos;
    puestos.forEach((q, i) => {
      escritorio(p, q.mesa, q.giro, color, i + Math.round(s.cx * 3) + (s.norte ? 0 : 40));
      const m = new Mesh(new PlaneGeometry(0.6, 0.34), new MeshBasicMaterial({ color: '#33413f' }));
      const d = q.giro === 0 ? 1 : -1;
      m.position.set(q.mesa.x, 1.06, q.mesa.z + d * 0.174); m.rotation.y = q.giro === 0 ? Math.PI : 0;
      grupo.add(m); pantallas.push({ sala: s.id, puesto: i, malla: m });
    });
    const zf = s.norte ? s.z0 + 0.16 : s.z1 - 0.16, v = s.norte ? 1 : -1;
    if (s.norte) p.en({ x: 0, z: 0 }).caja(2.3, 1.06, 0.06, '#c8cfcc', s.cx, 0.92, zf - 0.02, 0.02).caja(2.2, 0.96, 0.03, '#ffffff', s.cx, 0.97, zf + 0.02);
    else { vidrio.en({ x: 0, z: 0 }).caja(2.2, 0.9, 0.03, '#ffffff', s.cx, 0.7, zf); for (const l of [-1.1, 1.1]) p.en({ x: 0, z: 0 }).caja(0.05, 1.62, 0.05, '#8b9391', s.cx + l, 0, zf); }
    if (s.norte) {
      const y = [1.72, 1.56, 1.4, 1.24], w = [1.1, 0.7, 1.3, 0.5];
      y.forEach((h, i) => p.caja(w[i], 0.045, 0.012, i % 2 ? color : '#7d8a87', s.cx - 0.9 + w[i] / 2, h, zf + 0.04));
      p.caja(0.34, 0.34, 0.012, mezcla(color, '#ffffff', 0.35), s.cx + 0.72, 1.4, zf + 0.04);
    }
    planta(p, s.x0 + 0.55, zf + v * 0.45, s.cx + 2, 1.1); planta(p, s.x1 - 0.55, zf + v * 0.45, s.cx + 5, 1.35, mezcla(color, '#ffffff', 0.45));
    if (s.id === 'direccion') {
      p.en({ x: s.cx + 1.95, z: s.cz + v * -1.1 });
      p.caja(1.5, 0.3, 0.7, '#e8573f', 0, 0.1, 0, 0.1).caja(1.5, 0.42, 0.2, '#e8573f', 0, 0.36, -0.3, 0.08);
      p.en({ x: 0, z: 0 }).cil(1.35, 1.35, 0.02, mezcla(e.color, '#ffffff', 0.45), s.cx + 1.7, 0.01, s.cz + v * 0.6, 40);
      p.en({ x: s.x0 + 0.45, z: s.cz + 0.8 }).caja(0.42, 1.1, 1.3, MADERA, 0, 0, 0, 0.03);
      ['#e8573f', '#2f6fde', '#e0a100', '#1f8f6b', '#fff', '#a457d6'].forEach((c, i) => p.caja(0.2, 0.26, 0.12, c, 0.02, 1.1, -0.5 + i * 0.14));
    } else {
      p.en({ x: s.x0 + 0.36, z: s.cz + v * 0.4 }).caja(0.4, 0.82, 1.1, CLARO, 0, 0, 0, 0.03).caja(0.41, 0.02, 1.02, color, 0.01, 0.4, 0);
    }
  };
  plano.salas.forEach((s) => habitacion(s, true)); plano.libres.forEach((s) => habitacion(s, false));

  // Barra de café
  const { cafe } = plano;
  p.en(cafe).caja(1, 0.98, 4.3, mezcla(e.color, '#23302e', 0.15), 0, 0, 0, 0.06).caja(1.14, 0.07, 4.44, '#f3e7d3', 0, 0.98, 0, 0.03);
  for (let i = 0; i < 10; i++) p.caja(0.03, 0.8, 0.3, mezcla(e.color, '#ffffff', 0.12), 0.5, 0.08, -1.9 + i * 0.42);
  p.caja(0.5, 0.46, 0.72, '#d5dbd9', -0.1, 1.05, 0, 0.06).caja(0.3, 0.05, 0.66, TINTA, 0.16, 1.05, 0).caja(0.3, 0.1, 0.6, TINTA, 0.12, 1.36, 0, 0.03).cil(0.025, 0.025, 0.12, '#8b9391', 0.22, 1.24, -0.14, 8).cil(0.025, 0.025, 0.12, '#8b9391', 0.22, 1.24, 0.14, 8);
  for (let i = 0; i < 5; i++) p.cil(0.055, 0.042, 0.1, ['#fff', e.color, '#fff', '#e0a100', '#fff'][i], -0.2 + (i % 2) * 0.16, 1.05, 0.9 + i * 0.15, 12);
  p.cil(0.17, 0.17, 0.03, '#ffffff', 0.05, 1.05, -1.2).cil(0.16, 0.16, 0.13, '#8a5a35', 0.05, 1.08, -1.2).bola(0.04, '#d64545', 0.05, 1.24, -1.2);
  p.cil(0.12, 0.09, 0.2, '#ffffff', 0, 1.05, -1.75, 14); for (const [x, z] of [[-0.04, -1.8], [0.05, -1.72], [0, -1.68]]) p.bola(0.065, '#e0a100', x, 1.27, z);
  for (const y of [1.55]) p.en({ x: izq + 0.13, z: 3.35 }).caja(0.26, 0.05, 1.5, MADERA, 0, y, 0);

  for (const m of plano.mesasAltas) p.en(m).cil(0.38, 0.38, 0.05, '#ffffff', 0, 1, 0, 28).cil(0.04, 0.04, 1, '#8b9391', 0, 0, 0, 10).cil(0.24, 0.26, 0.04, '#8b9391');

  // Mesa de reunión
  p.en(plano.reunion).caja(4.6, 0.015, 3.1, mezcla(e.color, '#ffffff', 0.62), 0, 0.0, 0).caja(3.3, 0.08, 1.05, MADERA, 0, 0.7, 0, 0.04).caja(0.5, 0.7, 0.5, CLARO, -1, 0, 0, 0.04).caja(0.5, 0.7, 0.5, CLARO, 1, 0, 0, 0.04);
  p.caja(0.34, 0.02, 0.24, '#c5cccb', -1, 0.78, -0.25).caja(0.34, 0.22, 0.02, '#c5cccb', -1, 0.79, -0.12).caja(0.3, 0.02, 0.4, '#ffffff', 0.4, 0.78, 0.1, 0, 0.3).cil(0.1, 0.08, 0.14, e.color, 0, 0.78, 0, 14).bola(0.14, VERDES[1], 0, 1.0, 0);
  for (const l of plano.lugares.filter((x) => x.tipo === 'reunion')) { p.en(l, l.giro).cil(0.2, 0.2, 0.08, '#eed9b8', 0, 0.4, 0, 18).cil(0.04, 0.12, 0.4, '#8b9391', 0, 0, 0, 10); }

  // Descanso
  p.en(plano.sofa).cil(1.7, 1.7, 0.015, '#f2dcc4', 0, 0, 0.2, 44);
  p.caja(2.9, 0.34, 0.8, '#5b86c9', 0, 0.06, -0.75, 0.12).caja(2.9, 0.5, 0.26, '#4c76b8', 0, 0.36, -1.1, 0.1).caja(0.26, 0.34, 0.8, '#4c76b8', -1.42, 0.3, -0.75, 0.1).caja(0.26, 0.34, 0.8, '#4c76b8', 1.42, 0.3, -0.75, 0.1);
  p.caja(0.34, 0.3, 0.12, '#f0c14b', -1.05, 0.46, -0.9, 0.05).caja(0.34, 0.3, 0.12, '#f4f0e8', 1.05, 0.46, -0.9, 0.05);
  p.caja(1.2, 0.06, 0.5, MADERA, 0, 0.34, 0.78, 0.03).caja(0.06, 0.34, 0.4, TINTA, -0.45, 0, 0.78).caja(0.06, 0.34, 0.4, TINTA, 0.45, 0, 0.78).caja(0.26, 0.03, 0.2, e.color, 0.2, 0.4, 0.78, 0, 0.3).cil(0.05, 0.04, 0.09, '#fff', -0.25, 0.4, 0.8, 12);

  p.en(plano.juego).caja(2.4, 0.06, 1.25, '#2d7a68', 0, 0.7, 0, 0.02).caja(2.4, 0.065, 0.03, '#ffffff', 0, 0.7, 0).caja(0.02, 0.17, 1.35, '#ffffff', 0, 0.76, 0);
  for (const x of [-0.95, 0.95]) for (const z of [-0.45, 0.45]) p.caja(0.06, 0.7, 0.06, TINTA, x, 0, z);

  for (const j of plano.jardines) {
    p.en(j).caja(1.0, 0.42, 2.1, CLARO, 0, 0, 0, 0.06).caja(0.86, 0.03, 1.96, '#5b4636', 0, 0.41, 0);
    for (let i = 0; i < 9; i++) p.bola(0.2 + azarDe(j.x + i) * 0.14, VERDES[i % 4], (azarDe(i * 3 + j.x) - 0.5) * 0.5, 0.58 + azarDe(i + j.x * 2) * 0.24, -0.8 + i * 0.2, 1, 1.2, 1);
    for (let i = 0; i < 4; i++) p.bola(0.05, ['#f0c14b', '#e8573f', '#ffffff', '#d9488b'][i], (azarDe(i + 30) - 0.5) * 0.5, 0.95, -0.7 + i * 0.45);
  }

  const solido = new Mesh(p.geometria(), new MeshLambertMaterial({ vertexColors: true }));
  solido.castShadow = solido.receiveShadow = true; grupo.add(solido);
  const ventanas = new MeshBasicMaterial({ color: '#cfe9f5' });
  grupo.add(new Mesh(cielo.geometria(), ventanas));
  if (plano.salas.some((s) => !s.norte)) grupo.add(new Mesh(vidrio.geometria(), new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false, side: DoubleSide })));

  const letrero = cartel(e, logo, 4.6, 1.15);
  letrero.position.set(izq + 0.04, 1.86, 0); letrero.rotation.y = Math.PI / 2; grupo.add(letrero);
  const pelota = new Mesh(new SphereGeometry(0.045, 10, 8), new MeshBasicMaterial({ color: '#ffffff' })); pelota.visible = false; grupo.add(pelota);
  return { grupo, pantallas, ventanas, pelota };
}
