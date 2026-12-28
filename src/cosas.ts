/** Lo que distingue a cada área: el mueble de cada pared y lo que hay en su pizarra. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import type { Piezas } from './muebles.ts';

const NEGRO = '#1e2022', METAL = '#8c9193', CLARO = '#f2f1ee', ROBLE = '#b98d5e';
const LOMOS = ['#26282a', '#e8e5de', '#8a8780', '#a4512f', '#26282a', '#c9c5bb', '#3f5a52', '#e8e5de', '#6b6862'];
type Mueble = (p: Piezas, color: string) => void;

// Todos se apoyan en la pared y miran hacia +z: hasta 1,6 de ancho y 0,5 de fondo.
const rack = (luz: string): Mueble => (p) => {
  for (const x of [-0.4, 0.4]) {
    p.caja(0.74, 1.62, 0.5, NEGRO, x, 0, 0, 0.02);
    for (let i = 0; i < 8; i++) { p.caja(0.62, 0.13, 0.02, '#303437', x, 0.12 + i * 0.18, 0.25); for (let k = 0; k < 3; k++) if ((i * 5 + k * 3 + (x > 0 ? 1 : 0)) % 4) p.caja(0.035, 0.035, 0.02, k === 2 ? '#d9a441' : luz, x - 0.24 + k * 0.08, 0.165 + i * 0.18, 0.265); }
  }
};
const estante = (alto = 1.6): Mueble => (p) => {
  const pisos = Math.round(alto / 0.5);
  p.caja(1.5, alto, 0.05, ROBLE, 0, 0, -0.18);
  for (const x of [-0.75, 0.75]) p.caja(0.05, alto, 0.4, ROBLE, x, 0, 0);
  for (let i = 0; i <= pisos; i++) p.caja(1.5, 0.04, 0.4, ROBLE, 0, (i * (alto - 0.04)) / pisos, 0);
  for (let i = 0; i < pisos; i++) for (let k = 0, x = -0.68; x < 0.56; k++) { const w = 0.055 + ((k * 7 + i * 3) % 4) * 0.014, h = 0.25 + ((k * 5 + i) % 5) * 0.03; if ((k + i * 4) % 9 < 7) p.caja(w, h, 0.24, LOMOS[(k + i * 2) % LOMOS.length], x + w / 2, (i * (alto - 0.04)) / pisos + 0.04, 0.02); x += w + 0.006; }
};
const pantalla: Mueble = (p, color) => {
  p.caja(1.5, 0.9, 0.06, NEGRO, 0, 0.72, 0, 0.02).caja(1.4, 0.8, 0.02, '#f7f7f5', 0, 0.77, 0.035);
  [0.16, 0.22, 0.2, 0.34, 0.42, 0.58].forEach((h, i) => p.caja(0.13, h, 0.02, i === 5 ? color : '#b9bcbb', -0.52 + i * 0.21, 0.85, 0.05));
  for (const x of [-0.5, 0.5]) p.caja(0.05, 0.72, 0.05, METAL, x, 0, 0).caja(0.05, 0.04, 0.5, METAL, x, 0, 0);
};
const consola: Mueble = (p, color) => {
  p.caja(1.6, 0.72, 0.5, NEGRO, 0, 0, 0, 0.02).caja(1.6, 0.04, 0.54, CLARO, 0, 0.72, 0);
  for (let i = 0; i < 6; i++) { const x = -0.52 + (i % 3) * 0.52, y = 0.84 + Math.floor(i / 3) * 0.4; p.caja(0.49, 0.36, 0.04, NEGRO, x, y, -0.1).caja(0.44, 0.31, 0.02, '#24302f', x, y + 0.025, -0.08); for (let k = 0; k < 4; k++) p.caja(0.1 + ((i + k * 3) % 4) * 0.07, 0.025, 0.02, k === i % 4 ? color : '#86a39b', x - 0.12, y + 0.07 + k * 0.06, -0.07); }
};
const afiches: Mueble = (p, color) => {
  p.caja(1.6, 1.3, 0.05, CLARO, 0, 0.35, -0.05);
  for (const x of [-0.72, 0.72]) p.caja(0.05, 1.7, 0.05, NEGRO, x, 0, -0.08).caja(0.05, 0.04, 0.5, NEGRO, x, 0, 0);
  p.caja(0.5, 0.74, 0.02, color, -0.46, 0.8, -0.01).caja(0.3, 0.05, 0.02, '#fff', -0.5, 1.36, 0.005).pon(new CylinderGeometry(0.14, 0.14, 0.02, 24), '#fff', -0.46, 1.08, 0.005, Math.PI / 2);
  p.caja(0.42, 0.42, 0.02, NEGRO, 0.06, 1.12, -0.01).caja(0.24, 0.16, 0.02, '#f0b93a', 0.06, 1.25, 0.005).caja(0.42, 0.24, 0.02, '#c9c7c1', 0.06, 0.8, -0.01).caja(0.34, 0.5, 0.02, '#e3dfd6', 0.52, 1.04, -0.01).caja(0.2, 0.3, 0.02, color, 0.52, 1.14, 0.005).caja(0.34, 0.14, 0.02, NEGRO, 0.52, 0.8, -0.01);
};
const foco: Mueble = (p) => {
  for (let i = 0; i < 3; i++) p.pon(new CylinderGeometry(0.015, 0.015, 0.95, 6), NEGRO, Math.sin(i * 2.1) * 0.13 - 0.3, 0.45, Math.cos(i * 2.1) * 0.13, Math.cos(i * 2.1) * -0.28, 0, Math.sin(i * 2.1) * 0.28);
  p.caja(0.3, 0.2, 0.16, NEGRO, -0.3, 0.9, 0, 0.02).pon(new CylinderGeometry(0.06, 0.07, 0.14, 14), '#3a3d40', -0.3, 1, 0.14, Math.PI / 2);
  p.cil(0.018, 0.018, 1.2, NEGRO, 0.4, 0, -0.05, 6).cil(0.17, 0.17, 0.02, NEGRO, 0.4, 0, -0.05).pon(new BoxGeometry(0.5, 0.42, 0.12), '#ffffff', 0.4, 1.3, 0.02, 0.25);
};
const dibujo: Mueble = (p, color) => {
  for (const x of [-0.6, 0.6]) p.caja(0.05, 0.86, 0.05, NEGRO, x, 0, 0).caja(0.05, 0.04, 0.5, NEGRO, x, 0, 0);
  p.pon(new BoxGeometry(1.5, 0.04, 0.72), ROBLE, 0, 0.96, 0.02, 0.5).pon(new BoxGeometry(1.0, 0.01, 0.52), '#ffffff', -0.12, 0.985, 0.03, 0.5);
  p.pon(new BoxGeometry(0.5, 0.012, 0.3), color, -0.26, 0.99, 0.03, 0.5).pon(new CylinderGeometry(0.11, 0.11, 0.012, 24), NEGRO, 0.16, 0.99, 0.03, 0.5);
  p.pon(new BoxGeometry(0.03, 0.02, 0.6), '#d9a441', 0.52, 0.99, 0.03, 0.5);
};
const caballete: Mueble = (p, color) => {
  for (const x of [-0.24, 0.24]) p.pon(new BoxGeometry(0.04, 1.4, 0.04), ROBLE, x, 0.7, 0.05, -0.12, 0, x * -0.3);
  p.pon(new BoxGeometry(0.72, 0.86, 0.03), '#ffffff', 0, 0.92, 0.08, -0.12).pon(new BoxGeometry(0.4, 0.4, 0.035), color, -0.08, 0.98, 0.08, -0.12).pon(new BoxGeometry(0.26, 0.2, 0.04), NEGRO, 0.14, 0.76, 0.1, -0.12);
};
const archivador: Mueble = (p) => {
  for (const x of [-0.5, 0, 0.5]) { p.caja(0.47, 0.96, 0.46, x ? '#d6d5d0' : '#c4c3be', x, 0, 0, 0.015); for (let i = 0; i < 3; i++) p.caja(0.42, 0.27, 0.02, '#e6e5e1', x, 0.04 + i * 0.305, 0.23).caja(0.14, 0.025, 0.03, NEGRO, x, 0.22 + i * 0.305, 0.245); }
  p.caja(0.3, 0.06, 0.22, '#ffffff', -0.45, 0.96, 0, 0, 0.2).cil(0.06, 0.05, 0.12, NEGRO, 0.5, 0.96, 0, 12);
};
const caudal: Mueble = (p) => {
  p.caja(0.84, 0.96, 0.5, '#3b3f42', -0.36, 0, 0, 0.04).caja(0.7, 0.8, 0.03, '#4a4f53', -0.36, 0.08, 0.25, 0.02).pon(new CylinderGeometry(0.11, 0.11, 0.05, 20), '#c8cbcb', -0.3, 0.5, 0.29, Math.PI / 2).caja(0.04, 0.2, 0.05, '#c8cbcb', -0.58, 0.4, 0.29);
  for (let i = 0; i < 3; i++) p.caja(0.62, 0.28, 0.44, '#dedcd6', 0.44, i * 0.3, 0, 0.01).caja(0.16, 0.025, 0.03, NEGRO, 0.44, 0.18 + i * 0.3, 0.23);
};
const vitrina: Mueble = (p) => {
  p.caja(1.5, 0.8, 0.44, NEGRO, 0, 0, 0, 0.02).caja(1.54, 0.04, 0.48, ROBLE, 0, 0.8, 0);
  for (const [x, h] of [[-0.5, 0.2], [0, 0.32], [0.5, 0.16]]) p.caja(0.16, 0.06, 0.16, NEGRO, x, 0.84, 0).cil(0.02, 0.05, h * 0.5, '#d2a03c', x, 0.9, 0, 12).cil(0.1, 0.05, h * 0.7, '#d2a03c', x, 0.9 + h * 0.5, 0, 16);
};
const alta: Mueble = (p) => { p.cil(0.34, 0.34, 0.04, ROBLE, 0, 0.98, 0, 28).cil(0.03, 0.03, 0.98, NEGRO, 0, 0, 0, 10).cil(0.22, 0.24, 0.03, NEGRO, 0, 0, 0, 24).caja(0.2, 0.05, 0.16, NEGRO, 0.05, 1.02, 0, 0.01).caja(0.22, 0.04, 0.05, '#3a3d40', 0.05, 1.08, -0.04, 0.015); };
const cascos: Mueble = (p, color) => {
  p.caja(1.5, 0.8, 0.42, CLARO, 0, 0, 0, 0.02).caja(1.54, 0.04, 0.46, ROBLE, 0, 0.8, 0);
  for (const x of [-0.5, 0, 0.5]) p.cil(0.08, 0.08, 0.02, NEGRO, x, 0.84, 0).cil(0.015, 0.015, 0.3, NEGRO, x, 0.84, 0, 8).pon(new TorusGeometry(0.11, 0.016, 8, 20, Math.PI), NEGRO, x, 1.1, 0).pon(new SphereGeometry(0.045, 12, 8), color, x - 0.11, 1.09, 0).pon(new SphereGeometry(0.045, 12, 8), color, x + 0.11, 1.09, 0);
};
const sillones: Mueble = (p) => { p.caja(1.5, 0.3, 0.56, '#a7774d', 0, 0.1, 0.02, 0.08).caja(1.5, 0.44, 0.16, '#93663f', 0, 0.34, -0.2, 0.06); for (const x of [-0.7, 0.7]) p.caja(0.14, 0.3, 0.56, '#93663f', x, 0.26, 0.02, 0.05); };
const lupa: Mueble = (p, color) => { estante(1.1)(p, color); p.cil(0.1, 0.12, 0.03, NEGRO, 0.35, 1.1, 0).pon(new SphereGeometry(0.17, 20, 14), '#5f8fa3', 0.35, 1.33, 0).pon(new TorusGeometry(0.2, 0.012, 8, 28), METAL, 0.35, 1.33, 0, 0, 0.4); };
const banco: Mueble = (p, color) => {
  p.caja(1.6, 0.05, 0.5, ROBLE, 0, 0.76, 0); for (const x of [-0.74, 0.74]) p.caja(0.05, 0.76, 0.44, NEGRO, x, 0, 0);
  for (let i = 0; i < 5; i++) { const g = i % 2 ? 0.2 : 0.12, x = -0.6 + i * 0.3; p.pon(new BoxGeometry(g, 0.28, 0.02), NEGRO, x, 0.95, -0.02, -0.25).pon(new BoxGeometry(g - 0.03, 0.24, 0.022), i === 2 ? color : '#e9efee', x, 0.952, -0.015, -0.25); }
};
const nada: Mueble = () => {};

const MUEBLES: Record<string, [Mueble, Mueble]> = {
  marketing: [afiches, foco], desarrollo: [rack('#7fd6a4'), estante(0.95)], diseno: [dibujo, caballete], seguridad: [consola, archivador], seo: [pantalla, estante(0.95)],
  ventas: [vitrina, alta], soporte: [cascos, archivador], datos: [pantalla, estante(0.95)], finanzas: [caudal, archivador], legal: [estante(), archivador],
  personas: [sillones, nada], investigacion: [lupa, archivador], calidad: [banco, archivador], ia: [rack('#f4f4f2'), estante(0.95)],
};
export const muebles = (id: string): [Mueble, Mueble] => MUEBLES[id] ?? [estante(1.1), archivador];

/** Contenido de la pizarra, en un plano de 2,2 por 0,96 con el origen abajo al centro. */
export function pizarra(p: Piezas, id: string, color: string) {
  const z = 0.03, c = (w: number, h: number, col: string, x: number, y: number) => p.caja(w, h, 0.012, col, x, y, z);
  if (['desarrollo', 'calidad', 'soporte', 'ventas'].includes(id)) { // tablero de tareas
    for (let k = 0; k < 4; k++) { c(0.44, 0.04, NEGRO, -0.78 + k * 0.52, 0.86); for (let i = 0; i < 4 - k; i++) c(0.42, 0.14, (k + i) % 3 ? '#e4e3de' : k === 1 ? color : '#c9c8c2', -0.78 + k * 0.52, 0.66 - i * 0.19); }
  } else if (['seo', 'datos', 'finanzas'].includes(id)) { // curva que sube
    c(1.9, 0.02, NEGRO, 0, 0.1); c(0.02, 0.76, NEGRO, -0.95, 0.1);
    [0.12, 0.2, 0.17, 0.3, 0.36, 0.5, 0.64].forEach((h, i) => c(0.17, h, i === 6 ? color : '#c9c8c2', -0.76 + i * 0.26, 0.12));
  } else if (['diseno', 'marketing', 'personas'].includes(id)) { // bocetos
    c(0.6, 0.78, '#e4e3de', -0.72, 0.09); c(0.42, 0.3, color, -0.72, 0.46); c(0.42, 0.04, NEGRO, -0.72, 0.34); c(0.3, 0.04, '#9a9893', -0.78, 0.24);
    c(0.5, 0.36, NEGRO, -0.06, 0.51); c(0.5, 0.36, '#d5d3cc', -0.06, 0.09); c(0.62, 0.36, '#d5d3cc', 0.62, 0.51); c(0.62, 0.36, color, 0.62, 0.09); c(0.3, 0.04, '#fff', 0.52, 0.32);
  } else if (['seguridad', 'investigacion', 'ia'].includes(id)) { // red de puntos unidos
    const n = [[-0.8, 0.5], [-0.35, 0.72], [-0.3, 0.24], [0.15, 0.5], [0.6, 0.74], [0.62, 0.22], [0.92, 0.48]];
    for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]]) { const [x1, y1] = n[a], [x2, y2] = n[b]; p.pon(new BoxGeometry(Math.hypot(x2 - x1, y2 - y1), 0.02, 0.008), '#9a9893', (x1 + x2) / 2, (y1 + y2) / 2, z, 0, 0, Math.atan2(y2 - y1, x2 - x1)); }
    n.forEach(([x, y], i) => p.pon(new CylinderGeometry(i === 3 ? 0.11 : 0.07, i === 3 ? 0.11 : 0.07, 0.014, 20), i === 3 ? color : NEGRO, x, y, z + 0.006, Math.PI / 2));
  } else { // notas escritas
    [1.5, 1.1, 1.7, 0.8].forEach((w, i) => c(w, 0.05, i ? '#9a9893' : NEGRO, -0.95 + w / 2, 0.76 - i * 0.16)); c(0.3, 0.3, color, 0.82, 0.14);
  }
}
