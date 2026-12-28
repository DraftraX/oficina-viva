/** Plano de la oficina: salas a los lados de una zona común, puestos, lugares de descanso y rutas. */
export interface Punto { x: number; z: number }
export interface Puesto extends Punto { giro: number; mesa: Punto }
export interface Sala { id: string; norte: boolean; x0: number; x1: number; z0: number; z1: number; cx: number; cz: number; puestos: Puesto[]; pizarra: Punto & { giro: number } }
export interface Lugar extends Punto { tipo: 'cafe' | 'mesaAlta' | 'sofa' | 'charla' | 'juego' | 'ventana' | 'reunion'; giro: number; grupo: number }
export interface Bloque { x: number; z: number; w: number; d: number }

export const SALA = 7;
export const FONDO = 6;
export const MEDIO = 4.5;
const PASO = 0.5;
const MURO = 0.15;

export interface Plano {
  columnas: number; ancho: number; salas: Sala[]; libres: Sala[]; lugares: Lugar[];
  cafe: Punto; mesasAltas: Punto[]; reunion: Punto; sofa: Punto; juego: Punto; jardines: Punto[];
  ruta: (de: Punto, a: Punto) => Punto[]; libre: (p: Punto) => boolean;
}

const sala = (id: string, col: number, norte: boolean, izq: number): Sala => {
  const x0 = izq + col * SALA, cx = x0 + SALA / 2;
  const en = (u: number, v: number): Punto => ({ x: cx + u, z: norte ? -MEDIO - v : MEDIO + v });
  const giro = norte ? 0 : Math.PI;
  const puestos = [[-1.95, 2.3], [1.95, 2.3], [-1.95, 4.5], [1.95, 4.5]].map(([u, v]) => ({ ...en(u, v + 0.78), giro, mesa: en(u, v) }));
  const z = [en(0, 0).z, en(0, FONDO).z].sort((a, b) => a - b);
  return { id, norte, x0, x1: x0 + SALA, z0: z[0], z1: z[1], cx, cz: (z[0] + z[1]) / 2, puestos, pizarra: { ...en(0, 5.2), giro: norte ? Math.PI : 0 } };
};

export function creaPlano(ids: string[]): Plano {
  const total = ids.length + 1;
  const columnas = Math.max(3, Math.ceil(total / 2));
  const ancho = columnas * SALA, izq = -ancho / 2, der = ancho / 2;
  // Dirección va al centro del lado norte; el resto se reparte alternando para que crezca parejo.
  const centro = Math.floor((columnas - 1) / 2);
  const orden: [number, boolean][] = [];
  const cols = [...Array(columnas).keys()].sort((a, b) => Math.abs(a - centro) - Math.abs(b - centro) || a - b);
  for (const c of cols) { if (c !== centro) orden.push([c, true]); orden.push([c, false]); }
  const salas = [sala('direccion', centro, true, izq), ...ids.map((id, i) => sala(id, orden[i][0], orden[i][1], izq))];
  const libres = orden.slice(ids.length).map(([c, n], i) => sala(`libre-${i}`, c, n, izq));

  const cafe = { x: izq + 0.7, z: 0 };
  const mesasAltas = [{ x: izq + 3.9, z: -2.1 }, { x: izq + 3.9, z: 2.1 }];
  const reunion = { x: izq + (columnas / 2) * SALA, z: 0 };
  const sofa = { x: der - 2.2, z: -1.7 };
  const juego = { x: der - 2.6, z: 2.4 };
  const jardines: Punto[] = [];
  for (let c = 1; c < columnas; c++) { const x = izq + c * SALA; if (Math.abs(x - reunion.x) > 2.6) jardines.push({ x, z: 0 }); }

  const lugares: Lugar[] = [];
  let g = 0;
  const pon = (tipo: Lugar['tipo'], x: number, z: number, hacia: Punto, grupo = g) => lugares.push({ tipo, x, z, giro: Math.atan2(hacia.x - x, hacia.z - z), grupo });
  for (const z of [-1.2, 0, 1.2]) { pon('cafe', cafe.x + 1.05, z, { x: cafe.x, z }); g++; }
  for (const m of mesasAltas) { pon('mesaAlta', m.x - 0.75, m.z, m); pon('mesaAlta', m.x + 0.75, m.z, m); g++; }
  for (const [dx, dz] of [[-1, -1.05], [0, -1.05], [1, -1.05], [-1, 1.05], [0, 1.05], [1, 1.05]]) pon('reunion', reunion.x + dx, dz, { x: reunion.x + dx, z: 0 });
  g++;
  for (const dx of [-0.8, 0, 0.8]) { pon('sofa', sofa.x + dx, sofa.z - 0.62, { x: sofa.x + dx, z: 5 }); }
  g++;
  pon('juego', juego.x - 1.75, juego.z, juego); pon('juego', juego.x + 1.75, juego.z, juego); g++;
  for (const j of jardines) { pon('charla', j.x - 0.55, j.z + 1.75, { x: j.x + 1, z: j.z + 1.75 }); pon('charla', j.x + 0.55, j.z + 1.75, { x: j.x - 1, z: j.z + 1.75 }); g++; }
  const px = reunion.x + 0; pon('charla', px - 0.55, 3.2, { x: px + 1, z: 3.2 }); pon('charla', px + 0.55, 3.2, { x: px - 1, z: 3.2 }); g++;
  pon('charla', px - 0.55, -3.2, { x: px + 1, z: -3.2 }); pon('charla', px + 0.55, -3.2, { x: px - 1, z: -3.2 }); g++;
  for (const l of libres.filter((s) => s.norte)) { pon('ventana', l.cx, l.z0 + 1.1, { x: l.cx, z: l.z0 - 3 }); g++; }

  const bloques: Bloque[] = [
    { ...cafe, w: 1.1, d: 4.4 }, ...mesasAltas.map((m) => ({ ...m, w: 0.7, d: 0.7 })), { ...reunion, w: 3.4, d: 1.1 },
    { x: sofa.x, z: sofa.z + 0.75, w: 1.3, d: 0.6 }, { x: sofa.x, z: sofa.z - 1.1, w: 2.9, d: 0.35 }, { ...juego, w: 2.5, d: 1.3 }, ...jardines.map((j) => ({ ...j, w: 1.1, d: 2.2 })),
  ];
  for (const s of salas) {
    for (const p of s.puestos) bloques.push({ ...p.mesa, w: 1.7, d: 0.8 });
    for (const x of [s.x0 + 0.36, s.x1 - 0.36]) bloques.push({ x, z: s.cz + (s.norte ? -0.3 : 0.3), w: 0.4, d: 1.4 });
    const zp = s.norte ? s.z1 : s.z0;
    for (const lado of [-1, 1]) bloques.push({ x: s.cx + lado * (SALA / 4 + 0.5), z: zp, w: SALA / 2 - 1, d: MURO });
  }
  for (const s of [...salas, ...libres]) for (const x of [s.x0, s.x1]) bloques.push({ x, z: s.cz, w: MURO, d: FONDO });

  const nx = Math.round(ancho / PASO) + 1, medioZ = MEDIO + FONDO, nz = Math.round((medioZ * 2) / PASO) + 1;
  const tapado = new Uint8Array(nx * nz);
  const aire = 0.16;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = izq + i * PASO, z = -medioZ + j * PASO;
    const borde = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
    if (borde || bloques.some((b) => Math.abs(x - b.x) < b.w / 2 + aire && Math.abs(z - b.z) < b.d / 2 + aire)) tapado[j * nx + i] = 1;
  }
  const libre = (p: Punto) => {
    const i = Math.round((p.x - izq) / PASO), j = Math.round((p.z + medioZ) / PASO);
    return i >= 0 && j >= 0 && i < nx && j < nz && !tapado[j * nx + i];
  };
  const celda = (p: Punto): number => {
    const i0 = Math.round((p.x - izq) / PASO), j0 = Math.round((p.z + medioZ) / PASO);
    for (let r = 0; r < 8; r++) {
      let mejor = -1, d = Infinity;
      for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) {
        if (i < 0 || j < 0 || i >= nx || j >= nz || tapado[j * nx + i]) continue;
        const dd = (izq + i * PASO - p.x) ** 2 + (-medioZ + j * PASO - p.z) ** 2;
        if (dd < d) { d = dd; mejor = j * nx + i; }
      }
      if (mejor >= 0) return mejor;
    }
    return -1;
  };
  const punto = (c: number): Punto => ({ x: izq + (c % nx) * PASO, z: -medioZ + Math.floor(c / nx) * PASO });
  const seVe = (a: Punto, b: Punto) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.12);
    for (let k = 1; k < n; k++) if (!libre({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n })) return false;
    return true;
  };

  const ruta = (de: Punto, a: Punto): Punto[] => {
    const ini = celda(de), fin = celda(a);
    if (ini < 0 || fin < 0) return [];
    const coste = new Map<number, number>([[ini, 0]]), viene = new Map<number, number>(), cerrado = new Set<number>();
    const meta = punto(fin);
    const h = (c: number) => { const p = punto(c); return Math.hypot(p.x - meta.x, p.z - meta.z) / PASO; };
    const abiertos: [number, number][] = [[h(ini), ini]];
    while (abiertos.length) {
      let k = 0;
      for (let n = 1; n < abiertos.length; n++) if (abiertos[n][0] < abiertos[k][0]) k = n;
      const [, c] = abiertos.splice(k, 1)[0];
      if (c === fin) break;
      if (cerrado.has(c)) continue;
      cerrado.add(c);
      const ci = c % nx, cj = Math.floor(c / nx);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di, j = cj + dj;
        if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
        const n = j * nx + i;
        if (tapado[n] || cerrado.has(n) || (di && dj && (tapado[cj * nx + i] || tapado[j * nx + ci]))) continue;
        const g2 = coste.get(c)! + (di && dj ? 1.414 : 1);
        if (g2 < (coste.get(n) ?? Infinity)) { coste.set(n, g2); viene.set(n, c); abiertos.push([g2 + h(n), n]); }
      }
    }
    if (ini !== fin && !viene.has(fin)) return [];
    const celdas = [fin];
    while (celdas[0] !== ini) celdas.unshift(viene.get(celdas[0])!);
    const pts = celdas.map(punto), corto = [pts[0]];
    for (let k = 0; k < pts.length - 1;) {
      let s = pts.length - 1;
      while (s > k + 1 && !seVe(pts[k], pts[s])) s--;
      corto.push(pts[s]); k = s;
    }
    corto.push({ x: a.x, z: a.z });
    return corto.slice(1);
  };
  return { columnas, ancho, salas, libres, lugares, cafe, mesasAltas, reunion, sofa, juego, jardines, ruta, libre };
}
