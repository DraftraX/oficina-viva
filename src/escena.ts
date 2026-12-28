import { Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, OrthographicCamera, PCFShadowMap, RingGeometry, Scene, Vector3, WebGLRenderer, MOUSE } from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import type { Empresa } from './datos.ts';
import type { Oficina, Persona } from './equipo.ts';
import { construye, type Fijo } from './muebles.ts';
import { Personaje } from './personaje.ts';
import { FONDO, MEDIO, type Sala } from './plano.ts';

export interface Margen { izq: number; der: number; arr: number; aba: number }
const HORAS = {
  dia: { fondo: '#cfe0dc', cielo: '#ffffff', suelo: '#c9b79d', hemi: 1.75, sol: '#fff1d8', fuerza: 2.1, ventana: '#cfe9f5' },
  noche: { fondo: '#141c2a', cielo: '#8ea6dd', suelo: '#7a5f46', hemi: 1.45, sol: '#ffd9a0', fuerza: 0.85, ventana: '#26385c' },
};

export class Escena {
  private r: WebGLRenderer; private s = new Scene(); private cam = new OrthographicCamera(-1, 1, 1, -1, -80, 160); private c: MapControls;
  private hemi = new HemisphereLight(); private sol = new DirectionalLight(); private fijo?: Fijo; private gente = new Map<string, Personaje>();
  private aro = new Mesh(new RingGeometry(0.34, 0.42, 36), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 }));
  private margen: Margen = { izq: 0, der: 0, arr: 0, aba: 0 }; private hora: keyof typeof HORAS = 'dia'; private meta?: Vector3; private tocado = false; private zoomMeta?: number;
  elegida: string | null = null;
  private of: Oficina;
  constructor(lienzo: HTMLCanvasElement, of: Oficina) {
    this.of = of;
    this.r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = PCFShadowMap;
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); this.sol.shadow.bias = -0.0006; this.sol.shadow.normalBias = 0.03; this.sol.shadow.radius = 4;
    this.sol.position.set(9, 20, 5); this.s.add(this.hemi, this.sol, this.sol.target);
    this.aro.rotation.x = -Math.PI / 2; this.aro.visible = false; this.s.add(this.aro);
    this.cam.position.set(20, 21, 20);
    const c = (this.c = new MapControls(this.cam, lienzo));
    c.enableDamping = true; c.dampingFactor = 0.12; c.screenSpacePanning = true; c.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.ROTATE };
    c.minPolarAngle = 0.7; c.maxPolarAngle = 1.12; c.minAzimuthAngle = 0.25; c.maxAzimuthAngle = 1.32; c.zoomToCursor = true;
    c.addEventListener('start', () => { this.tocado = true; this.meta = undefined; this.zoomMeta = undefined; });
    c.update();
  }

  arma(e: Empresa, logo: HTMLImageElement | null) {
    if (this.fijo) { this.s.remove(this.fijo.grupo); this.fijo.grupo.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); const m = o.material as MeshBasicMaterial; m.map?.dispose(); m.dispose(); } }); }
    this.fijo = construye(this.of.plano, e, logo); this.s.add(this.fijo.grupo);
    const d = Math.max(this.of.plano.ancho / 2, MEDIO + FONDO) * 1.25, k = this.sol.shadow.camera;
    k.left = -d; k.right = d; k.top = d; k.bottom = -d; k.near = 1; k.far = 60; k.updateProjectionMatrix();
    this.luz(this.hora);
  }

  luz(h: keyof typeof HORAS) {
    this.hora = h; const x = HORAS[h];
    this.s.background = new Color(x.fondo); this.hemi.color.set(x.cielo); this.hemi.groundColor.set(x.suelo); this.hemi.intensity = x.hemi; this.sol.color.set(x.sol); this.sol.intensity = x.fuerza; this.fijo?.ventanas.color.set(x.ventana);
  }

  /** Ajusta tamaño y deja la oficina centrada en el hueco libre entre paneles. */
  mide(m: Margen, encuadra = false) {
    this.margen = m;
    const w = innerWidth, h = innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2)); this.r.setSize(w, h, false);
    Object.assign(this.cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    this.cam.setViewOffset(w, h, (m.der - m.izq) / 2, (m.aba - m.arr) / 2, w, h);
    const a = this.of.plano.ancho / 2 + 0.7, z = MEDIO + FONDO + 0.7;
    this.cam.updateMatrixWorld();
    let mx = 0, my = 0;
    for (const x of [-a, a]) for (const zz of [-z, z]) for (const y of [-1.4, 1.4]) { const v = new Vector3(x, y, zz).applyQuaternion(this.cam.quaternion.clone().invert()); mx = Math.max(mx, Math.abs(v.x)); my = Math.max(my, Math.abs(v.y)); }
    const todo = Math.min((w - m.izq - m.der) / (2 * mx), (h - m.arr - m.aba) / (2 * my));
    this.c.minZoom = todo * 0.8; this.c.maxZoom = 130;
    if (encuadra || !this.tocado) { this.c.target.set(0, 0.6, 0); this.cam.position.set(20, 21.6, 20); this.cam.zoom = todo * (w < 700 ? 1.7 : 1.04); this.tocado = false; this.meta = undefined; this.zoomMeta = undefined; }
    this.cam.updateProjectionMatrix(); this.c.update();
  }

  acerca(f: number) { this.zoomMeta = Math.min(this.c.maxZoom, Math.max(this.c.minZoom, (this.zoomMeta ?? this.cam.zoom) * f)); this.tocado = true; }
  mira(x: number, z: number, zoom?: number) { this.meta = new Vector3(x, 0.6, z); this.tocado = true; if (zoom) this.zoomMeta = Math.max(this.cam.zoom, zoom); }
  miraSala(s: Sala) { this.mira(s.cx, s.cz, Math.min(innerWidth, 1100) / 13); }

  /** Pasa un punto de la oficina a la pantalla. */
  pantalla(x: number, y: number, z: number) { const v = new Vector3(x, y, z).project(this.cam); return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight }; }
  get zoom() { return this.cam.zoom; }

  personaEn(px: number, py: number): Persona | undefined {
    let mejor: Persona | undefined, d = Math.max(22, this.cam.zoom * 0.7);
    for (const p of this.of.gente) { const q = this.pantalla(p.x, 0.7, p.z), k = Math.hypot(q.x - px, (q.y - py) * 0.75); if (k < d) { d = k; mejor = p; } }
    return mejor;
  }

  dibuja(dt: number) {
    const of = this.of, t = of.t;
    for (const [id, m] of this.gente) if (!of.gente.some((p) => p.id === id)) { this.s.remove(m.grupo); m.libera(); this.gente.delete(id); }
    for (const p of of.gente) { let m = this.gente.get(p.id); if (!m) { m = new Personaje(p); this.gente.set(p.id, m); this.s.add(m.grupo); } m.anima(p, t, dt, of.quieta); }
    const f = this.fijo;
    if (f) {
      for (const s of f.pantallas) { const p = of.gente.find((q) => q.dep === s.sala && q.puesto === s.puesto); const activa = p?.tarea && p.postura === 'teclea'; s.malla.material.color.set(activa ? (Math.sin(t * 3 + s.puesto) > 0.2 ? '#a8f0dc' : '#8fdcf5') : '#33413f'); }
      const j = of.gente.filter((p) => p.postura === 'juega'); f.pelota.visible = j.length === 2;
      if (j.length === 2) { const k = Math.sin(t * 2.7), b = of.plano.juego; f.pelota.position.set(b.x + k * 1.15, 0.84 + Math.abs(Math.cos(t * 5.4)) * 0.3, b.z + Math.sin(t * 1.9) * 0.3); }
    }
    const e = this.elegida ? of.gente.find((p) => p.id === this.elegida) : undefined;
    this.aro.visible = !!e;
    if (e) { this.aro.position.set(e.x, 0.03, e.z); if (this.meta) this.meta.set(e.x, 0.6, e.z); }
    const r = of.quieta ? 1 : Math.min(1, dt * 5);
    if (this.meta) { const d = this.meta.clone().sub(this.c.target).multiplyScalar(r); this.c.target.add(d); this.cam.position.add(d); if (!e && d.length() < 0.002) this.meta = undefined; }
    if (this.zoomMeta) { this.cam.zoom += (this.zoomMeta - this.cam.zoom) * r; this.cam.updateProjectionMatrix(); if (Math.abs(this.zoomMeta - this.cam.zoom) < 0.05) this.zoomMeta = undefined; }
    this.c.update();
    const lx = this.of.plano.ancho / 2, lz = MEDIO + FONDO, g = this.c.target, nx = Math.max(-lx, Math.min(lx, g.x)), nz = Math.max(-lz, Math.min(lz, g.z));
    if (nx !== g.x || nz !== g.z) { this.cam.position.x += nx - g.x; this.cam.position.z += nz - g.z; g.x = nx; g.z = nz; }
    this.r.render(this.s, this.cam);
  }
  get huecos() { return this.margen; }
}
