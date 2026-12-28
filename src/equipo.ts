/** La vida de la oficina: quién trabaja, quién va por un café y quién conversa. Sin DOM ni 3D. */
import { DIRECCION, departamento } from './datos.ts';
import { creaPlano, type Lugar, type Plano, type Punto } from './plano.ts';

export type Postura = 'parado' | 'camina' | 'teclea' | 'sofa' | 'cafe' | 'habla' | 'juega' | 'escribe' | 'pide' | 'celebra';
export interface Tarea { id: string; titulo: string; texto: string; dura?: number; hecho: number; vivo: boolean; desde: number; inicio?: number; dep?: string }
interface Paso { ir?: Punto; giro?: number; hace?: Postura; seg?: number; dice?: string; espera?: string; al?: () => void }
export interface Persona {
  id: string; nombre: string; rol: string; dep: string; puesto: number; aspecto: number; x: number; z: number; giro: number;
  postura: Postura; haciendo: string; tarea?: Tarea; globo?: { texto: string; hasta: number }; cola: Paso[]; camino: Punto[]; hasta: number; lugar?: Lugar; llego: boolean;
}

const NOMBRES = 'Lía Teo Nora Bruno Iris Gael Vera Hugo Alma Ciro Rita Dante Noa Saúl Mara Iván Olga Luca Pía Rafa Zoe Joel Inés Aldo Eva Leo Cata Nico Sol Abel Uma Kai Elsa Tito Mía Otto Ada Beto Luz Enzo'.split(' ');
const CHARLAS = [
  ['¿Un café?', 'Siempre.', 'Hoy invitas tú.'], ['¿Cómo va tu parte?', 'Casi lista.', 'Luego la reviso.'], ['Tengo una idea.', 'Cuéntame.', 'Mejor en la pizarra.'],
  ['¿Almorzamos juntos?', 'A la una.', 'Perfecto.'], ['La impresora otra vez…', '¿Papel atascado?', 'Como siempre.'], ['Me gustó tu propuesta.', '¿En serio?', 'Mucho.'],
  ['¿Viste el partido?', 'No me cuentes.', 'Está bien, no digo nada.'], ['¿Quién regó las plantas?', 'Yo, ayer.', 'Gracias, estaban tristes.'],
];
const VELOCIDAD = 1.75;
const FIN = 3600 * 24;

export class Oficina {
  plano: Plano;
  gente: Persona[] = [];
  t = 0;
  quieta = false;
  private n = 0;
  private azar: () => number;
  constructor(ids: string[], azar: () => number = Math.random) {
    this.azar = azar;
    this.plano = creaPlano(ids);
    this.contrata('direccion', 1);
    for (const id of ids) this.contrata(id, 2);
    this.gente.forEach((p) => { if (this.azar() < 0.55) this.ponEnSitio(p); });
  }

  get ids() { return this.plano.salas.map((s) => s.id).filter((i) => i !== 'direccion'); }

  /** Cambia las salas conservando a la gente que sigue. */
  cambia(ids: string[]) {
    this.plano = creaPlano(ids);
    this.gente = this.gente.filter((p) => p.dep === 'direccion' || ids.includes(p.dep));
    for (const p of this.gente) { const tarea = p.tarea; this.suelta(p); this.ponEnSitio(p); if (tarea) { this.sienta(p); p.haciendo = tarea.texto; } }
    for (const id of ids) { const hay = this.gente.filter((p) => p.dep === id).length; if (hay < 2) this.contrata(id, 2 - hay); }
  }

  private ponEnSitio(p: Persona) { const s = this.sitio(p); p.x = s.x; p.z = s.z; p.giro = s.giro; p.postura = 'teclea'; p.haciendo = 'En su puesto'; p.hasta = this.t + 3 + this.azar() * 14; }

  contrata(dep: string, cuantas: number): Persona[] {
    const roles = (dep === 'direccion' ? DIRECCION : departamento(dep)).roles;
    const nuevas: Persona[] = [];
    for (let k = 0; k < cuantas; k++) {
      const ya = this.gente.filter((p) => p.dep === dep).length;
      const i = this.n++;
      const s = this.plano.salas.find((x) => x.id === dep) ?? this.plano.salas[0];
      const p: Persona = {
        id: `p${i}`, nombre: dep === 'direccion' ? 'Claude' : NOMBRES[(i - 1 + NOMBRES.length) % NOMBRES.length], rol: roles[ya % roles.length], dep, puesto: ya, aspecto: i,
        x: s.cx + (this.azar() - 0.5) * 1.2, z: s.norte ? s.z1 + 0.9 : s.z0 - 0.9, giro: 0, postura: 'parado', haciendo: 'Recién llega', cola: [], camino: [], hasta: 0, llego: false,
      };
      this.gente.push(p); nuevas.push(p);
    }
    return nuevas;
  }

  private sitio(p: Persona) {
    const s = this.plano.salas.find((x) => x.id === p.dep) ?? this.plano.salas[0];
    if (p.dep === 'direccion') return s.puestos[p.puesto % 4];
    if (p.puesto < 4) return s.puestos[p.puesto];
    const r = this.plano.lugares.filter((l) => l.tipo === 'reunion');
    return r[(p.puesto + p.aspecto) % r.length];
  }

  private suelta(p: Persona) { p.cola = []; p.camino = []; p.lugar = undefined; p.llego = false; p.hasta = 0; }
  private sienta(p: Persona) { const s = this.sitio(p); p.cola = [{ ir: s, giro: s.giro }, { hace: 'teclea', giro: s.giro, seg: FIN }]; }

  /** Entrega una tarea a alguien libre del departamento, o llama a una persona más. */
  encarga(dep: string, tarea: Tarea): Persona {
    const suyos = this.gente.filter((p) => p.dep === dep);
    const p = suyos.find((x) => !x.tarea) ?? this.contrata(dep, 1)[0];
    this.suelta(p);
    p.tarea = tarea;
    p.haciendo = tarea.texto;
    p.globo = { texto: '¡Voy!', hasta: this.t + 2 };
    this.sienta(p);
    return p;
  }

  termina(p: Persona, texto = '¡Listo!') {
    if (!p.tarea) return;
    p.tarea = undefined;
    this.suelta(p);
    p.globo = { texto, hasta: this.t + 3.5 };
    p.cola = [{ hace: 'celebra', seg: 2.2 }];
    p.haciendo = 'Terminó su parte';
  }

  private libres(tipo: Lugar['tipo']) { const usados = new Set(this.gente.map((p) => p.lugar)); return this.plano.lugares.filter((l) => l.tipo === tipo && !usados.has(l)); }
  private uno<T>(l: T[]): T | undefined { return l[Math.floor(this.azar() * l.length)]; }
  private reserva(p: Persona, l: Lugar): Paso { p.lugar = l; return { ir: l, giro: l.giro }; }

  private descansa(p: Persona) {
    p.lugar = undefined;
    const r = this.azar();
    const libreYa = (o: Persona) => o !== p && !o.tarea && !o.lugar && !o.cola.some((c) => c.espera) && o.postura !== 'celebra';
    if (r < 0.3) {
      const l = this.uno(this.libres('cafe'));
      if (l) {
        p.haciendo = 'Va por un café';
        p.cola = [this.reserva(p, l), { hace: 'parado', giro: l.giro, seg: 2.5, al: () => { p.haciendo = 'Se sirve un café'; } }, { al: () => {
          const m = this.uno(this.libres('mesaAlta'));
          p.haciendo = 'Toma su café';
          p.cola.unshift(...(m ? [this.reserva(p, m), { hace: 'cafe' as const, giro: m.giro, seg: 7 + this.azar() * 6 }] : [{ hace: 'cafe' as const, seg: 6 }]));
        } }];
        return;
      }
    }
    if (r < 0.62) {
      const otro = this.uno(this.gente.filter(libreYa));
      const juega = this.azar() < 0.25;
      const pares = this.libres(juega ? 'juego' : 'charla');
      const a = this.uno(pares), b = a && pares.find((l) => l !== a && l.grupo === a.grupo);
      if (otro && a && b) {
        this.suelta(otro);
        const lineas = this.uno(CHARLAS)!;
        const nombra = (x: Persona, y: Persona) => { x.haciendo = juega ? `Juega ping-pong con ${y.nombre}` : `Conversa con ${y.nombre}`; };
        const hace: Postura = juega ? 'juega' : 'habla';
        p.haciendo = `Busca a ${otro.nombre}`; otro.haciendo = `Va con ${p.nombre}`;
        const total = juega ? 12 + this.azar() * 6 : 9;
        p.cola = [this.reserva(p, a), { espera: otro.id, giro: a.giro, seg: 12 },
          ...(juega ? [{ hace, giro: a.giro, seg: total, al: () => nombra(p, otro) }]
            : [{ hace, giro: a.giro, seg: 3, dice: lineas[0], al: () => nombra(p, otro) }, { hace: 'parado' as const, giro: a.giro, seg: 3 }, { hace, giro: a.giro, seg: 3, dice: lineas[2] }])];
        otro.cola = [this.reserva(otro, b), { espera: p.id, giro: b.giro, seg: 12 },
          ...(juega ? [{ hace, giro: b.giro, seg: total, al: () => nombra(otro, p) }]
            : [{ hace: 'parado' as const, giro: b.giro, seg: 3, al: () => nombra(otro, p) }, { hace, giro: b.giro, seg: 3, dice: lineas[1] }, { hace: 'parado' as const, giro: b.giro, seg: 3 }])];
        return;
      }
    }
    if (r < 0.74) {
      const l = this.uno(this.libres('sofa'));
      if (l) { p.haciendo = 'Va al sofá'; p.cola = [this.reserva(p, l), { hace: 'sofa', giro: l.giro, seg: 9 + this.azar() * 8, al: () => { p.haciendo = 'Descansa en el sofá'; } }]; return; }
    }
    const s = this.plano.salas.find((x) => x.id === p.dep);
    if (r < 0.84 && s && !this.gente.some((o) => o !== p && o.dep === p.dep && o.postura === 'escribe')) {
      p.haciendo = 'Va a la pizarra';
      p.cola = [{ ir: s.pizarra, giro: s.pizarra.giro }, { hace: 'escribe', giro: s.pizarra.giro, seg: 6 + this.azar() * 5, al: () => { p.haciendo = 'Anota ideas en la pizarra'; } }];
      return;
    }
    const v = r < 0.9 ? this.uno(this.libres('ventana')) : undefined;
    if (v) { p.haciendo = 'Mira por la ventana'; p.cola = [this.reserva(p, v), { hace: 'parado', giro: v.giro, seg: 8 }]; return; }
    const st = this.sitio(p);
    p.haciendo = 'Ordena su puesto';
    p.cola = [{ ir: st, giro: st.giro }, { hace: 'teclea', giro: st.giro, seg: 8 + this.azar() * 10 }];
  }

  private gira(p: Persona, a: number, dt: number) { const d = Math.atan2(Math.sin(a - p.giro), Math.cos(a - p.giro)); p.giro += d * Math.min(1, dt * 9); }

  paso(dt: number) {
    this.t += dt;
    for (const p of this.gente) {
      if (p.globo && this.t > p.globo.hasta) p.globo = undefined;
      if (p.camino.length) { this.anda(p, dt); continue; }
      const c = p.cola[0];
      if (!c) {
        if (this.t < p.hasta) continue;
        if (p.dep === 'direccion' || this.quieta) { if (p.postura !== 'teclea' || this.quieta) this.ponEnSitio(p); p.hasta = this.t + 5; if (p.dep === 'direccion' && !this.quieta && this.azar() < 0.4) this.descansa(p); continue; }
        this.descansa(p);
        continue;
      }
      if (c.ir) {
        p.cola.shift();
        if (this.quieta) { p.x = c.ir.x; p.z = c.ir.z; p.giro = c.giro ?? p.giro; continue; }
        p.camino = this.plano.ruta(p, c.ir);
        if (!p.camino.length) { p.x = c.ir.x; p.z = c.ir.z; }
        continue;
      }
      if (c.giro !== undefined) this.gira(p, c.giro, dt);
      if (!p.llego) {
        p.llego = true;
        p.hasta = this.t + (c.seg ?? 0);
        c.al?.();
        if (c.dice) p.globo = { texto: c.dice, hasta: this.t + (c.seg ?? 3) - 0.2 };
        p.postura = c.hace ?? 'parado';
      }
      if (c.espera) { const o = this.gente.find((x) => x.id === c.espera); if (!o || o.tarea) { this.suelta(p); continue; } if (!o.camino.length && o.cola[0]?.espera === p.id && o.llego) { o.cola.shift(); o.llego = false; p.cola.shift(); p.llego = false; continue; } }
      if (this.t >= p.hasta) { const i = p.cola.indexOf(c); if (i >= 0) p.cola.splice(i, 1); p.llego = false; if (c.espera) this.suelta(p); }
    }
    for (const p of this.gente) {
      const k = p.tarea;
      if (!k || k.vivo || !k.dura || p.postura !== 'teclea') continue;
      k.hecho = Math.min(1, k.hecho + dt / k.dura);
      if (k.hecho >= 1) this.termina(p);
    }
  }

  private anda(p: Persona, dt: number) {
    p.postura = 'camina';
    let q = VELOCIDAD * (p.tarea ? 1.5 : 1) * dt;
    while (q > 0 && p.camino.length) {
      const m = p.camino[0], dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.02) this.gira(p, Math.atan2(dx, dz), dt);
      if (d <= q) { p.x = m.x; p.z = m.z; p.camino.shift(); q -= d; } else { p.x += (dx / d) * q; p.z += (dz / d) * q; q = 0; }
    }
    if (!p.camino.length) p.postura = 'parado';
  }
}
