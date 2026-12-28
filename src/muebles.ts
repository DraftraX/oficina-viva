/** Todo lo que no se mueve: piso, muros, escritorios, café, sofá, ping-pong y plantas. */
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIRECCION, departamento, type Empresa } from './datos.ts';
import { muebles, pizarra } from './cosas.ts';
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
const VERDES = ['#3d6b4c', '#56825c', '#2f5a41', '#6f9562'];
const verde = (n: number) => VERDES[Math.abs(Math.floor(n)) % 4];
const MADERA = '#b98d5e', CLARO = '#f2f1ee', TINTA = '#1e2022', METAL = '#8c9193', FUENTE = '"Schibsted Grotesk Variable", sans-serif';
const luma = (hex: string) => { const c = new Color(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
/** El color de marca, aclarado lo justo para que un negro se siga leyendo como volumen. */
const solido3d = (hex: string) => (luma(hex) < 0.02 ? mezcla(hex, '#ffffff', 0.035) : hex);

const planta = (p: Piezas, x: number, z: number, n: number, alto = 1, maceta = '#dddbd5') => {
  p.cil(0.2, 0.15, 0.32, maceta, x, 0, z, 16).cil(0.17, 0.17, 0.02, '#5b4636', x, 0.31, z, 16);
  const hojas = 6 + Math.floor(azarDe(n) * 3);
  for (let i = 0; i < hojas; i++) {
    const a = (i / hojas) * Math.PI * 2 + n, inc = 0.35 + azarDe(n + i) * 0.45, l = (0.34 + azarDe(n * 3 + i) * 0.22) * alto;
    p.pon(new SphereGeometry(1, 8, 6), verde(i + n), x + Math.sin(a) * Math.sin(inc) * l, 0.36 + Math.cos(inc) * l, z + Math.cos(a) * Math.sin(inc) * l, inc, 0, 0, 0.075, l, 0.03);
  }
  p.bola(0.2 * alto, verde(n), x, 0.5 + 0.16 * alto, z, 1, 1.25, 1);
};

const silla = (p: Piezas, z = 0) => p
  .caja(0.46, 0.07, 0.44, '#2b2e30', 0, 0.4, z, 0.035).caja(0.44, 0.44, 0.06, '#2b2e30', 0, 0.5, z - 0.23, 0.03)
  .cil(0.03, 0.03, 0.32, METAL, 0, 0.09, z, 10).caja(0.44, 0.04, 0.06, METAL, 0, 0.04, z, 0.02).caja(0.06, 0.04, 0.44, METAL, 0, 0.04, z, 0.02);

function escritorio(p: Piezas, mesa: Punto, giro: number, color: string, n: number, doble: boolean) {
  // Quien se sienta mira hacia +z local; su silla queda detrás.
  p.en(mesa, giro);
  p.caja(1.62, 0.05, 0.76, '#d9bf9b', 0, 0.71, 0, 0.012);
  for (const x of [-0.74, 0.74]) p.caja(0.05, 0.71, 0.05, TINTA, x, 0, -0.3).caja(0.05, 0.71, 0.05, TINTA, x, 0, 0.3).caja(0.05, 0.05, 0.6, TINTA, x, 0.64, 0);
  p.caja(1.42, 0.3, 0.025, '#e6e5e1', 0, 0.38, 0.32);
  p.caja(0.66, 0.4, 0.04, TINTA, 0, 0.86, 0.2, 0.012).caja(0.05, 0.12, 0.05, METAL, 0, 0.76, 0.2).caja(0.26, 0.015, 0.16, METAL, 0, 0.76, 0.2);
  if (doble) p.caja(0.42, 0.34, 0.035, TINTA, 0.56, 0.88, 0.14, 0.01, -0.42).caja(0.04, 0.14, 0.04, METAL, 0.56, 0.76, 0.16);
  p.caja(0.44, 0.015, 0.15, CLARO, 0, 0.76, -0.12).caja(0.07, 0.02, 0.1, CLARO, 0.33, 0.76, -0.12);
  const k = azarDe(n);
  if (k < 0.35) p.cil(0.045, 0.038, 0.1, color, -0.56, 0.76, -0.1, 14);
  else if (k < 0.7) p.caja(0.22, 0.035, 0.3, '#ffffff', -0.55, 0.76, 0, 0, 0.2).caja(0.18, 0.03, 0.24, TINTA, -0.55, 0.795, 0, 0, -0.1);
  else if (!doble) p.cil(0.07, 0.05, 0.1, CLARO, 0.62, 0.76, 0.15, 14).bola(0.11, verde(n), 0.62, 0.92, 0.15);
  if (azarDe(n + 5) > 0.5) p.cil(0.08, 0.08, 0.015, TINTA, -0.6, 0.76, 0.22, 16).cil(0.01, 0.01, 0.36, TINTA, -0.6, 0.77, 0.22, 6).pon(new CylinderGeometry(0.04, 0.1, 0.09, 16), TINTA, -0.55, 1.13, 0.18, 0.4);
  silla(p, -0.8);
}

const lienzo = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) => {
  const l = document.createElement('canvas'); l.width = w; l.height = h;
  pinta(l.getContext('2d')!);
  const t = new CanvasTexture(l); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
};

/** Parquet de roble claro en espiga. */
const parquet = (w: number, d: number) => {
  const t = lienzo(512, 512, (c) => {
    c.fillStyle = '#cdb999'; c.fillRect(0, 0, 512, 512);
    const L = 128, A = 32;
    for (let f = -5; f < 21; f++) for (let k = -3; k < 5; k++) {
      const x = k * L * 2 + f * A, y = f * A;
      for (const v of [0, 1]) {
        c.fillStyle = mezcla('#dac8ab', '#c8b390', azarDe((((f % 16) + 16) % 16) * 7 + v * 31 + 3));
        if (v) c.fillRect(x + L + 0.7, y + 0.7, A - 1.4, L - 1.4); else c.fillRect(x + 0.7, y + 0.7, L - 1.4, A - 1.4);
      }
    }
  });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(w / 3.4, d / 3.4);
  return t;
};

const LOGO_CLARO = new WeakMap<HTMLImageElement, boolean>();
/** Un logo casi blanco necesita un fondo oscuro para verse. */
const esClaro = (i: HTMLImageElement) => {
  let v = LOGO_CLARO.get(i);
  if (v === undefined) {
    const l = document.createElement('canvas'); l.width = l.height = 40;
    const c = l.getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0, 40, 40);
    const d = c.getImageData(0, 0, 40, 40).data; let s = 0, n = 0;
    for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 120) { s += (d[k] + d[k + 1] + d[k + 2]) / 765; n++; }
    v = n > 0 && s / n > 0.82; LOGO_CLARO.set(i, v);
  }
  return v;
};

/** Logo y nombre de la empresa puestos directamente sobre la pared. */
export function cartel(e: Empresa, logo: HTMLImageElement | null, ancho: number, alto: number) {
  const t = lienzo(1280, Math.round((1280 * alto) / ancho), (c) => {
    const W = c.canvas.width, H = c.canvas.height, nombre = e.nombre.trim() || 'Tu empresa', oscuro = !!logo && esClaro(logo);
    let s = H * 0.5; const pon = () => { c.font = `700 ${s}px ${FUENTE}`; return c.measureText(nombre).width; };
    const lw = logo ? Math.min(W * 0.36, (logo.width / logo.height) * H * 0.62) : 0, lh = logo ? (lw * logo.height) / logo.width : 0, aire = logo ? H * 0.2 : 0, cabe = W - lw - aire - 80;
    if (pon() > cabe) { s = Math.max(34, (s * cabe) / pon()); pon(); }
    const tw = Math.min(cabe, c.measureText(nombre).width), x0 = (W - tw - lw - aire) / 2;
    if (oscuro) { c.fillStyle = '#1e2022'; c.fillRect(x0 - 50, 0, tw + lw + aire + 100, H); }
    if (logo) c.drawImage(logo, x0, (H - lh) / 2, lw, lh);
    c.textBaseline = 'middle'; c.fillStyle = oscuro ? '#ffffff' : luma(e.color) < 0.3 ? e.color : '#1e2022';
    c.fillText(nombre, x0 + lw + aire, H / 2 + s * 0.04, cabe);
  });
  return new Mesh(new PlaneGeometry(ancho, alto), new MeshBasicMaterial({ map: t, transparent: true }));
}
/** El nombre en el canto de la base, como en una maqueta. */
const canto = (e: Empresa, base: string) => new Mesh(new PlaneGeometry(9, 0.5), new MeshBasicMaterial({ transparent: true, map: lienzo(1800, 100, (c) => {
  c.font = `650 80px ${FUENTE}`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = luma(base) > 0.35 ? '#1e2022' : '#ffffff'; c.fillText(e.nombre.trim() || 'Tu empresa', 1780, 53, 1700);
}) }));

export interface Fijo { grupo: Group; pantallas: { sala: string; puesto: number; malla: Mesh<PlaneGeometry, MeshBasicMaterial> }[]; ventanas: MeshBasicMaterial; pelota: Mesh }

export function construye(plano: Plano, e: Empresa, logo: HTMLImageElement | null): Fijo {
  const grupo = new Group(), p = new Piezas(), vidrio = new Piezas(), cielo = new Piezas(), O = { x: 0, z: 0 };
  const { ancho } = plano, izq = -ancho / 2, der = ancho / 2, N = -MEDIO - FONDO, S = MEDIO + FONDO;
  const MURO = '#f1f0ed', BAJO = 0.95, ALTO = 2.55, marca = solido3d(e.color);
  p.en(O).caja(ancho + 1, 0.74, S * 2 + 1, marca, 0, -0.8, 0);

  const piso = new Mesh(new PlaneGeometry(ancho, S * 2), new MeshLambertMaterial({ map: parquet(ancho, S * 2) }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -0.05; piso.receiveShadow = true; grupo.add(piso);

  // Muros altos al fondo (norte y oeste) y bajos por delante, para ver todo por dentro.
  p.caja(ancho + 0.36, ALTO, 0.2, MURO, 0, -0.05, N - 0.1).caja(0.2, ALTO, S * 2 + 0.2, MURO, izq - 0.1, -0.05, 0);
  p.caja(ancho + 0.36, 0.05, 0.22, TINTA, 0, ALTO - 0.05, N - 0.1).caja(0.22, 0.05, S * 2 + 0.2, TINTA, izq - 0.1, ALTO - 0.05, 0);
  p.caja(ancho + 0.36, 0.36, 0.2, MURO, 0, -0.05, S + 0.1).caja(0.2, 0.36, S * 2 + 0.2, MURO, der + 0.1, -0.05, 0);
  p.caja(ancho + 0.36, 0.04, 0.22, TINTA, 0, 0.31, S + 0.1).caja(0.22, 0.04, S * 2 + 0.2, TINTA, der + 0.1, 0.31, 0);
  const n = plano.columnas * 2, paso = ancho / n;
  for (let i = 0; i < n; i++) { // ventanas con perfil negro
    const u = izq + (i + 0.5) * paso, w = paso * 0.76;
    p.caja(w, 1.3, 0.04, TINTA, u, 0.9, N + 0.02); cielo.en(O);
    for (const k of [-1, 0, 1]) cielo.caja(w / 3 - 0.06, 1.2, 0.03, '#ffffff', u + (k * w) / 3, 0.95, N + 0.035);
  }

  const pantallas: Fijo['pantallas'] = [];
  const muroLado = new Set<string>();
  /** Mampara de vidrio con perfil negro. */
  const mampara = (w: number, x: number, z: number) => {
    p.en(O).caja(w, 0.05, 0.07, TINTA, x, 1.12, z).caja(w, 0.06, 0.07, TINTA, x, 0, z); vidrio.en(O).caja(w, 1.06, 0.02, '#ffffff', x, 0.06, z);
    const k = Math.round(w / 0.85); for (let i = 0; i <= k; i++) p.caja(0.045, 1.12, 0.06, TINTA, x - w / 2 + (i * w) / k, 0, z);
  };
  const habitacion = (s: Sala, viva: boolean) => {
    const color = viva ? colorDe(s.id) : '#8aa79b', id = departamento(s.id).id, v = s.norte ? 1 : -1;
    p.en(O).caja(SALA - 0.1, 0.05, FONDO - 0.1, viva ? mezcla('#c4c5c3', color, 0.08) : '#b9c2b2', s.cx, -0.045, s.cz);
    for (const x of [s.x0, s.x1]) {
      const k = `${x.toFixed(1)}|${s.norte}`;
      if (muroLado.has(k) || Math.abs(x - izq) < 0.01 || Math.abs(x - der) < 0.01) continue;
      muroLado.add(k);
      p.en(O).caja(0.12, BAJO, FONDO, MURO, x, 0, s.cz).caja(0.14, 0.04, FONDO, TINTA, x, BAJO, s.cz);
    }
    if (!viva) {
      planta(p, s.x0 + 0.7, s.cz - v * 2.1, s.cx + 3, 1.5); planta(p, s.x1 - 0.7, s.cz - v * 2.2, s.cx + 7, 1.2); planta(p, s.x1 - 0.8, s.cz + v * 1.9, s.cx + 9, 0.9); planta(p, s.x0 + 0.8, s.cz + v * 1.8, s.cx + 4, 1);
      return;
    }
    const zp = s.norte ? s.z1 : s.z0;
    for (const l of [-1, 1]) mampara(SALA / 2 - 1, s.cx + l * (SALA / 4 + 0.5), zp);
    p.en(O).caja(1.96, 0.02, 0.16, color, s.cx, 0.001, zp);
    const puestos = s.id === 'direccion' ? s.puestos.slice(0, 1) : s.puestos;
    puestos.forEach((q, i) => {
      escritorio(p, q.mesa, q.giro, color, i + Math.round(s.cx * 3) + (s.norte ? 0 : 40), ['desarrollo', 'seguridad', 'datos', 'ia'].includes(id));
      const m = new Mesh(new PlaneGeometry(0.61, 0.35), new MeshBasicMaterial({ color: '#33383a' }));
      const d = q.giro === 0 ? 1 : -1;
      m.position.set(q.mesa.x, 1.06, q.mesa.z + d * 0.176); m.rotation.y = q.giro === 0 ? Math.PI : 0;
      grupo.add(m); pantallas.push({ sala: s.id, puesto: i, malla: m });
    });
    const zf = s.norte ? s.z0 + 0.16 : s.z1 - 0.16;
    if (s.norte) p.en(O).caja(2.32, 1.08, 0.05, TINTA, s.cx, 0.96, zf - 0.03).caja(2.24, 1, 0.03, '#fbfbfa', s.cx, 1, zf);
    else { vidrio.en(O).caja(2.3, 1, 0.03, '#ffffff', s.cx, 0.7, zf); for (const l of [-1.15, 1.15]) p.en(O).caja(0.05, 1.72, 0.05, TINTA, s.cx + l, 0, zf); }
    p.en({ x: s.cx, z: zf }, s.norte ? 0 : Math.PI, s.norte ? 1.02 : 0.72); pizarra(p, id, color);
    p.en(O); planta(p, s.x0 + 0.5, zf + v * 0.4, s.cx + 2, 1.1); planta(p, s.x1 - 0.5, zf + v * 0.4, s.cx + 5, 1.35, '#2b2e30');
    if (s.id === 'direccion') {
      p.en(O).cil(1.35, 1.35, 0.02, mezcla(marca, '#dcdbd7', 0.72), s.cx + 1.7, 0.01, s.cz - 0.5, 44);
      p.en({ x: s.cx + 1.95, z: s.cz - 1.1 }).caja(1.6, 0.3, 0.7, '#a7774d', 0, 0.1, 0, 0.09).caja(1.6, 0.42, 0.2, '#93663f', 0, 0.36, -0.3, 0.07);
      p.en({ x: s.cx + 1.95, z: s.cz + 0.05 }).cil(0.34, 0.34, 0.04, TINTA, 0, 0.32, 0, 28).cil(0.03, 0.03, 0.32, TINTA).caja(0.24, 0.03, 0.18, '#ffffff', 0, 0.36, 0, 0, 0.4);
      p.en({ x: s.x0 + 0.34, z: s.cz + 0.4 }, Math.PI / 2); muebles('legal')[0](p, color);
    } else {
      const [a, b] = muebles(id), z = s.cz + (s.norte ? -0.3 : 0.3);
      p.en({ x: s.x0 + 0.36, z }, Math.PI / 2); a(p, color); p.en({ x: s.x1 - 0.36, z }, -Math.PI / 2); b(p, color);
    }
  };
  plano.salas.forEach((s) => habitacion(s, true)); plano.libres.forEach((s) => habitacion(s, false));

  // Barra de café
  const { cafe } = plano;
  p.en(cafe).caja(0.96, 0.98, 4.3, marca, 0, 0, 0, 0.02).caja(1.12, 0.06, 4.44, '#d9bf9b', 0, 0.98, 0, 0.015);
  for (let i = 0; i < 21; i++) p.caja(0.03, 0.86, 0.07, mezcla(marca, '#ffffff', 0.13), 0.49, 0.06, -2.05 + i * 0.205);
  p.caja(0.5, 0.46, 0.72, '#c9cccc', -0.1, 1.04, 0, 0.03).caja(0.3, 0.05, 0.66, TINTA, 0.16, 1.04, 0).caja(0.3, 0.1, 0.6, TINTA, 0.12, 1.35, 0, 0.02).cil(0.025, 0.025, 0.12, METAL, 0.22, 1.23, -0.14, 8).cil(0.025, 0.025, 0.12, METAL, 0.22, 1.23, 0.14, 8);
  for (let i = 0; i < 5; i++) p.cil(0.055, 0.042, 0.1, i % 2 ? TINTA : '#ffffff', -0.2 + (i % 2) * 0.16, 1.04, 0.9 + i * 0.15, 14);
  p.cil(0.17, 0.17, 0.03, '#ffffff', 0.05, 1.04, -1.2).cil(0.16, 0.16, 0.13, '#8a5a35', 0.05, 1.07, -1.2);
  p.cil(0.13, 0.09, 0.12, '#ffffff', 0, 1.04, -1.75, 16); for (const [x, z] of [[-0.05, -1.8], [0.06, -1.74], [0, -1.68]]) p.bola(0.065, '#c98a2b', x, 1.18, z);
  p.en({ x: izq + 0.15, z: 3.35 }).caja(0.28, 0.04, 1.5, MADERA, 0, 1.45, 0); for (let i = 0; i < 5; i++) p.cil(0.06, 0.06, 0.18 + (i % 3) * 0.05, ['#e8e5de', TINTA, '#a4512f', '#e8e5de', '#8a8780'][i], 0.02, 1.49, -0.52 + i * 0.26, 14);

  for (const m of plano.mesasAltas) p.en(m).cil(0.38, 0.38, 0.04, '#d9bf9b', 0, 1.01, 0, 32).cil(0.03, 0.03, 1, TINTA, 0, 0, 0, 10).cil(0.24, 0.25, 0.03, TINTA, 0, 0, 0, 28);

  // Mesa de reunión
  p.en(plano.reunion).caja(4.6, 0.015, 3.1, mezcla(marca, '#dcdbd7', 0.72), 0, 0, 0).caja(3.3, 0.06, 1.05, MADERA, 0, 0.72, 0, 0.015);
  for (const x of [-1.2, 1.2]) p.caja(0.06, 0.72, 0.8, TINTA, x, 0, 0).caja(0.3, 0.03, 0.8, TINTA, x, 0, 0);
  p.caja(0.34, 0.015, 0.24, '#b9bdbd', -1, 0.78, -0.25).caja(0.34, 0.22, 0.015, '#b9bdbd', -1, 0.79, -0.12).caja(0.3, 0.02, 0.4, '#ffffff', 0.4, 0.78, 0.1, 0, 0.3).cil(0.1, 0.08, 0.14, CLARO, 0, 0.78, 0, 16).bola(0.15, VERDES[1], 0, 1.0, 0);
  for (const l of plano.lugares.filter((x) => x.tipo === 'reunion')) p.en(l, l.giro).cil(0.2, 0.2, 0.06, TINTA, 0, 0.41, 0, 22).cil(0.03, 0.03, 0.41, METAL, 0, 0, 0, 10).cil(0.16, 0.17, 0.02, METAL, 0, 0, 0, 22);

  // Descanso
  p.en(plano.sofa).cil(1.7, 1.7, 0.015, '#d8d6d0', 0, 0, 0.2, 48);
  p.caja(2.9, 0.34, 0.8, '#a7774d', 0, 0.06, -0.75, 0.09).caja(2.9, 0.5, 0.24, '#93663f', 0, 0.36, -1.1, 0.08).caja(0.24, 0.32, 0.8, '#93663f', -1.42, 0.3, -0.75, 0.07).caja(0.24, 0.32, 0.8, '#93663f', 1.42, 0.3, -0.75, 0.07);
  p.caja(0.34, 0.3, 0.12, CLARO, -1.05, 0.46, -0.9, 0.05).caja(0.34, 0.3, 0.12, TINTA, 1.05, 0.46, -0.9, 0.05);
  p.caja(1.2, 0.05, 0.5, TINTA, 0, 0.35, 0.78, 0.01).caja(0.05, 0.35, 0.4, TINTA, -0.5, 0, 0.78).caja(0.05, 0.35, 0.4, TINTA, 0.5, 0, 0.78).caja(0.26, 0.03, 0.2, '#ffffff', 0.2, 0.4, 0.78, 0, 0.3).cil(0.05, 0.04, 0.09, '#fff', -0.25, 0.4, 0.8, 14);

  p.en(plano.juego).caja(2.4, 0.05, 1.25, '#2f5a4c', 0, 0.71, 0).caja(2.4, 0.055, 0.025, '#ffffff', 0, 0.71, 0).caja(0.02, 0.15, 1.35, '#ffffff', 0, 0.76, 0);
  for (const x of [-0.95, 0.95]) for (const z of [-0.45, 0.45]) p.caja(0.05, 0.71, 0.05, TINTA, x, 0, z);

  for (const j of plano.jardines) {
    p.en(j).caja(1.0, 0.42, 2.1, TINTA, 0, 0, 0, 0.02).caja(0.9, 0.03, 2, '#4b3a2e', 0, 0.41, 0);
    for (let i = 0; i < 12; i++) p.bola(0.17 + azarDe(j.x + i) * 0.13, VERDES[i % 4], (azarDe(i * 3 + j.x) - 0.5) * 0.52, 0.56 + azarDe(i + j.x * 2) * 0.3, -0.85 + i * 0.155, 1, 1.25, 1);
  }

  const solido = new Mesh(p.geometria(), new MeshLambertMaterial({ vertexColors: true }));
  solido.castShadow = solido.receiveShadow = true; grupo.add(solido);
  const ventanas = new MeshBasicMaterial({ color: '#e4edf0' });
  grupo.add(new Mesh(cielo.geometria(), ventanas));
  grupo.add(new Mesh(vidrio.geometria(), new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide })));

  const letrero = cartel(e, logo, 5.2, 1.0);
  letrero.position.set(izq + 0.02, 1.95, 0); letrero.rotation.y = Math.PI / 2; grupo.add(letrero);
  const nombre = canto(e, marca); nombre.position.set(der + 0.51, -0.43, -S + 4.4); nombre.rotation.y = Math.PI / 2; grupo.add(nombre);
  const pelota = new Mesh(new SphereGeometry(0.045, 10, 8), new MeshBasicMaterial({ color: '#ffffff' })); pelota.visible = false; grupo.add(pelota);
  return { grupo, pantallas, ventanas, pelota };
}
