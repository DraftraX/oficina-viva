/** Un personaje: cuerpo sencillo con brazos y piernas que se mueven según lo que hace. */
import { CapsuleGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry, TorusGeometry } from 'three';
import { Piezas, colorDe, mezcla } from './muebles.ts';
import type { Persona, Postura } from './equipo.ts';

const PIEL = ['#f3cfb3', '#d9a37c', '#a86f49', '#7a4a2e', '#e8b894', '#c58a5f'];
const PELO = ['#2a1c17', '#5a3620', '#8a5a2b', '#1c1a1f', '#c08a3e', '#3a2a4a', '#6e2f23'];
const PANTALON = ['#34405a', '#3b3b3b', '#6d5b48', '#274b4a'];
const mat = new MeshLambertMaterial({ vertexColors: true });

export class Personaje {
  grupo = new Group();
  private cuerpo = new Group();
  private brazos: Mesh[] = [];
  private piernas: Mesh[] = [];
  private cabeza: Mesh;
  private taza: Mesh;
  private pala: Mesh;
  private s = new Map<string, number>();

  constructor(p: Persona) {
    const n = p.aspecto, jefe = p.dep === 'direccion';
    const piel = PIEL[(n * 5 + 1) % PIEL.length], pelo = PELO[(n * 3 + 2) % PELO.length];
    const ropa = jefe ? '#d97757' : mezcla(colorDe(p.dep), ['#ffffff', '#23302e', '#ffffff'][n % 3], [0, 0.18, 0.3][n % 3]);
    const q = new Piezas(), o = { x: 0, z: 0 };
    const malla = (sombra = true) => { const m = new Mesh(q.geometria(), mat); m.castShadow = sombra; m.receiveShadow = true; return m; };

    q.en(o).pon(new CapsuleGeometry(0.2, 0.26, 4, 12), ropa, 0, 0.72, 0, 0, 0, 0, 1, 1, 0.82).cil(0.075, 0.075, 0.1, piel, 0, 0.98, 0, 10);
    if (n % 4 === 1) q.caja(0.2, 0.18, 0.02, mezcla(ropa, '#ffffff', 0.5), 0, 0.68, 0.16);
    if (jefe) q.caja(0.1, 0.26, 0.02, '#fff7ee', 0, 0.74, 0.165).caja(0.045, 0.22, 0.025, '#23302e', 0, 0.74, 0.17);
    this.cuerpo.add(malla());

    q.en(o).pon(new SphereGeometry(0.225, 20, 16), piel).bola(0.028, '#1b1b1f', -0.078, 0.01, 0.208).bola(0.028, '#1b1b1f', 0.078, 0.01, 0.208).bola(0.03, mezcla(piel, '#b4553a', 0.25), 0, -0.04, 0.224);
    const casco = (hasta: number, r = 0.242) => q.pon(new SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, hasta), pelo, 0, 0.012, -0.018, -0.42);
    const estilo = jefe ? 0 : n % 6;
    casco(Math.PI * 0.5);
    if (estilo === 1) q.pon(new CapsuleGeometry(0.17, 0.16, 4, 12), pelo, 0, -0.1, -0.12, 0, 0, 0, 1.15, 1, 0.55);
    if (estilo === 2) q.bola(0.1, pelo, 0, 0.23, -0.1);
    if (estilo === 3) for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; q.bola(0.095, pelo, Math.sin(a) * 0.17, 0.12 + (i % 3) * 0.045, Math.cos(a) * 0.16 - 0.05); }
    if (estilo === 4) q.bola(0.08, pelo, -0.24, 0.02, -0.05).bola(0.08, pelo, 0.24, 0.02, -0.05);
    if (estilo === 5) q.pon(new SphereGeometry(0.25, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), ropa, 0, 0.03, -0.01, -0.2).caja(0.24, 0.02, 0.16, ropa, 0, 0.1, 0.25, 0.01);
    if (n % 3 === 1) for (const x of [-0.08, 0.08]) q.pon(new TorusGeometry(0.06, 0.012, 6, 16), '#23302e', x, 0.01, 0.222);
    if (jefe) { q.pon(new TorusGeometry(0.25, 0.022, 8, 24, Math.PI), '#23302e', 0, 0.02, -0.01); for (const x of [-1, 1]) q.bola(0.07, '#23302e', x * 0.24, 0, 0, 0.6, 1, 1); q.caja(0.03, 0.03, 0.16, '#23302e', -0.23, -0.1, 0.1); }
    this.cabeza = malla(); this.cabeza.position.y = 1.2; this.cuerpo.add(this.cabeza);

    for (const l of [-1, 1]) {
      q.en(o).pon(new CapsuleGeometry(0.062, 0.2, 4, 8), ropa, 0, -0.13, 0).bola(0.066, piel, 0, -0.3, 0);
      const b = malla(); b.position.set(l * 0.235, 0.88, 0); this.brazos.push(b); this.cuerpo.add(b);
      q.en(o).pon(new CapsuleGeometry(0.08, 0.24, 4, 8), PANTALON[(n * 7) % 4], 0, -0.18, 0).caja(0.15, 0.1, 0.23, n % 2 ? '#f4f0e8' : '#23302e', 0, -0.42, 0.035, 0.04);
      const g = malla(); g.position.set(l * 0.095, 0.43, 0); this.piernas.push(g); this.cuerpo.add(g);
    }
    q.en(o).cil(0.05, 0.04, 0.1, '#ffffff', 0, -0.36, 0.05, 12).cil(0.044, 0.044, 0.01, '#5b3a24', 0, -0.265, 0.05, 12);
    this.taza = malla(); this.brazos[1].add(this.taza);
    q.en(o).cil(0.1, 0.1, 0.02, '#d64545', 0, -0.48, 0, 16).caja(0.03, 0.12, 0.02, '#c99a63', 0, -0.42, 0);
    this.pala = malla(); this.pala.rotation.x = 0; this.brazos[1].add(this.pala);
    this.grupo.add(this.cuerpo);
  }

  /** Acerca un valor a su destino con suavidad, para que no salte al cambiar de postura. */
  private a(k: string, v: number, r: number) { const n = (this.s.get(k) ?? v) + (v - (this.s.get(k) ?? v)) * r; this.s.set(k, n); return n; }

  anima(p: Persona, t: number, dt: number, quieta: boolean) {
    const f = quieta ? 0 : t + p.aspecto * 1.7, r = quieta ? 1 : Math.min(1, dt * 10), z: Postura = p.postura;
    let y = 0, izq = 0.06, der = 0.06, pi = 0, pd = 0, ab = 0.1, mira = 0, incl = 0, cabeceo = 0;
    if (z === 'camina') { const k = Math.sin(f * 9.5); izq = k * 0.6; der = -k * 0.6; pi = -k * 0.62; pd = k * 0.62; y = Math.abs(Math.cos(f * 9.5)) * 0.035; }
    else if (z === 'teclea') { izq = -1.18 + Math.sin(f * 13) * (p.tarea ? 0.1 : 0.03); der = -1.18 + Math.cos(f * 11) * (p.tarea ? 0.1 : 0.03); pi = pd = -1.42; y = 0.05; ab = -0.12; cabeceo = 0.1 + Math.sin(f * 0.9) * 0.05; mira = Math.sin(f * 0.6) * (p.tarea ? 0.06 : 0.35); }
    else if (z === 'sofa') { izq = der = -0.55; pi = pd = -1.3; y = 0.02; incl = -0.16; mira = Math.sin(f * 0.5) * 0.4; }
    else if (z === 'cafe') { const s = Math.max(0, Math.sin(f * 0.9)); der = -0.95 - s * 0.95; mira = Math.sin(f * 0.4) * 0.4; cabeceo = -s * 0.12; }
    else if (z === 'habla') { izq = -0.55 - Math.sin(f * 4) * 0.35; der = -0.7 + Math.sin(f * 3.1) * 0.4; ab = 0.3; cabeceo = Math.sin(f * 5) * 0.06; }
    else if (z === 'juega') { der = -1.1 + Math.sin(f * 5.4) * 0.7; ab = 0.35; pi = -0.15; pd = 0.15; mira = Math.sin(f * 2.7) * 0.15; y = Math.abs(Math.sin(f * 2.7)) * 0.03; }
    else if (z === 'escribe') { der = -2.0 + Math.sin(f * 5) * 0.16; ab = 0.18 + Math.sin(f * 1.3) * 0.16; cabeceo = -0.12; }
    else if (z === 'celebra') { izq = der = -2.85; ab = 0.35; y = Math.abs(Math.sin(f * 7)) * 0.16; }
    else if (z === 'pide') { der = -2.9 + Math.sin(f * 4) * 0.12; pi = pd = 0; cabeceo = -0.1; }
    else { mira = Math.sin(f * 0.7) * 0.35; y = Math.sin(f * 1.8) * 0.006; }
    this.grupo.position.set(p.x, this.a('y', y, r), p.z); this.grupo.rotation.y = p.giro;
    this.brazos[0].rotation.set(this.a('i', izq, r), 0, -this.a('ab', ab, r)); this.brazos[1].rotation.set(this.a('d', der, r), 0, this.a('ab', ab, r));
    this.piernas[0].rotation.x = this.a('pi', pi, r); this.piernas[1].rotation.x = this.a('pd', pd, r);
    this.cabeza.rotation.set(this.a('cb', cabeceo, r), this.a('m', mira, r), 0); this.cuerpo.rotation.x = this.a('in', incl, r);
    this.taza.visible = z === 'cafe'; this.pala.visible = z === 'juega';
  }

  libera() { this.grupo.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(); }); }
}
