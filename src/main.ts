import '@fontsource-variable/schibsted-grotesk';
import './estilo.css';
import { CATALOGO, MAX_DEPARTAMENTOS, areasEn, departamento, departamentoDe, entiende, nombreEn, reparte, type Empresa, type Parte } from './datos.ts';
import { Oficina, type Persona, type Tarea } from './equipo.ts';
import { Escena } from './escena.ts';
import { colorDe } from './muebles.ts';
import { conecta, enLocal, type Estado } from './vivo.ts';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const CLAVE = 'oficina-viva';
const DE_FABRICA: Empresa = { nombre: '', color: '#1e2022', departamentos: ['marketing', 'desarrollo', 'seguridad', 'seo', 'diseno', 'ventas'] };
const HEX = /^#[0-9a-f]{6}$/i, IMAGEN = /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/;

const sana = (x: unknown): Empresa | null => {
  const e = x as Partial<Empresa> | null;
  if (!e || typeof e !== 'object') return null;
  const deps = Array.isArray(e.departamentos) ? [...new Set(e.departamentos.filter((d): d is string => typeof d === 'string' && !!d.trim()).map((d) => { const k = departamento(d); return CATALOGO.includes(k) ? k.id : k.nombre; }))].filter((d) => d !== 'direccion' && d !== 'Dirección').slice(0, MAX_DEPARTAMENTOS) : [];
  return { nombre: typeof e.nombre === 'string' ? e.nombre.slice(0, 32) : '', color: typeof e.color === 'string' && HEX.test(e.color) ? e.color : DE_FABRICA.color, logo: typeof e.logo === 'string' && IMAGEN.test(e.logo) ? e.logo : undefined, departamentos: deps.length ? deps : DE_FABRICA.departamentos };
};
const guardada = (() => { try { return sana(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')); } catch { return null; } })();
let empresa: Empresa = guardada ?? structuredClone(DE_FABRICA);
let logo: HTMLImageElement | null = null;
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(empresa)); } catch { avisa('No se pudo guardar: tu navegador no tiene espacio.'); } };

const of = new Oficina(empresa.departamentos);
let escena: Escena;
try { escena = new Escena($<HTMLCanvasElement>('escena'), of); } catch {
  $('rotulos').innerHTML = '<p class="sin-js">Tu navegador no pudo abrir la oficina en 3D. Activa la aceleración gráfica o prueba con otro navegador.</p>';
  throw new Error('Sin WebGL');
}
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
of.quieta = quieto.matches; quieto.addEventListener('change', () => { of.quieta = quieto.matches; });

/* ---------- Empresa ---------- */
const sobre = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); const l = 0.2126 * r + 0.7152 * g + 0.0722 * b; return 1.05 / (l + 0.05) >= (l + 0.05) / 0.063 ? '#fff' : '#141516'; };
const luz = (hex: string) => [1, 3, 5].reduce((s, i, k) => s + [0.2126, 0.7152, 0.0722][k] * (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2, 0);
/** Color de los botones: la marca, salvo que se pierda contra el papel de día o de noche. */
const deBoton = () => { const l = luz(empresa.color), noche = document.documentElement.dataset.hora === 'noche'; return noche ? (l < 0.09 ? '#f2f2f0' : empresa.color) : l > 0.75 ? '#141516' : empresa.color; };
const ponLogo = (caja: HTMLElement) => {
  caja.replaceChildren(); caja.classList.toggle('con-logo', !!empresa.logo);
  if (empresa.logo) { const i = new Image(); i.src = empresa.logo; i.alt = ''; caja.append(i); } else caja.textContent = (empresa.nombre.trim()[0] ?? 'O').toUpperCase();
};
function pinta() {
  const raiz = document.documentElement.style, b = deBoton(); raiz.setProperty('--marca', empresa.color); raiz.setProperty('--sobre', sobre(empresa.color)); raiz.setProperty('--boton', b); raiz.setProperty('--sobre-boton', sobre(b));
  ponLogo($('marca-logo')); ponLogo($('vista-logo'));
  $('marca-nombre').textContent = empresa.nombre || 'Tu empresa';
  $<HTMLInputElement>('color').value = empresa.color; $('color-texto').textContent = empresa.color; $('quitar-logo').hidden = !empresa.logo;
}
function rehaz(salas = true) {
  if (salas) of.cambia(empresa.departamentos);
  escena.arma(empresa, logo); pinta(); rotula(); ajusta(salas); filas.clear(); $('lista').replaceChildren(); lista();
}
async function cargaLogo() {
  logo = null;
  if (!empresa.logo) return;
  const i = new Image(); i.src = empresa.logo;
  try { await i.decode(); logo = i; } catch { empresa.logo = undefined; }
}

const inicio = () => document.body.dataset.vista === 'inicio';
const margenes = () => {
  const w = innerWidth, h = innerHeight, chico = w <= 700, medio = w <= 1000;
  if (inicio()) return chico ? { izq: 0, der: 0, arr: 10, aba: h * 0.64 } : { izq: 460, der: 0, arr: 30, aba: 30 };
  return chico ? { izq: 0, der: 0, arr: 64, aba: 176 } : { izq: 24, der: medio ? 24 : 384, arr: 84, aba: 176 };
};
const ajusta = (encuadra = false) => escena.mide(margenes(), encuadra);
addEventListener('resize', () => ajusta());

/* ---------- Bienvenida y edición ---------- */
let antes: Empresa | null = null;
function areas() {
  const caja = $('areas'), hay = empresa.departamentos;
  const ids = [...CATALOGO.map((d) => d.id), ...hay.filter((d) => !CATALOGO.some((c) => c.id === d))];
  if (caja.childElementCount !== ids.length || [...caja.children].some((b, i) => (b as HTMLElement).dataset.id !== ids[i])) {
    caja.replaceChildren(...ids.map((id) => { const d = departamento(id), b = document.createElement('button'); b.type = 'button'; b.className = 'area'; b.dataset.id = id; b.style.setProperty('--c', d.color); b.append(document.createElement('i'), d.nombre); return b; }));
  }
  for (const b of caja.children as HTMLCollectionOf<HTMLButtonElement>) { const si = hay.includes(b.dataset.id!); b.setAttribute('aria-pressed', String(si)); b.disabled = !si && hay.length >= MAX_DEPARTAMENTOS; }
  $('cuenta-areas').textContent = `${hay.length} de ${MAX_DEPARTAMENTOS}`;
}
$('areas').addEventListener('click', (ev) => {
  const id = (ev.target as HTMLElement).closest<HTMLElement>('.area')?.dataset.id;
  if (!id) return;
  const hay = empresa.departamentos;
  if (hay.includes(id)) { if (hay.length === 1) { $('error').textContent = 'Deja al menos un área.'; return; } empresa.departamentos = hay.filter((d) => d !== id); } else empresa.departamentos = [...hay, id];
  $('error').textContent = ''; areas(); rehaz();
});
let espera = 0, nombreAMano = false;
$('pedido-inicial').addEventListener('input', () => {
  clearTimeout(espera);
  espera = window.setTimeout(() => {
    const t = $<HTMLTextAreaElement>('pedido-inicial').value, n = nombreEn(t), a = areasEn(t).slice(0, MAX_DEPARTAMENTOS);
    let salas = false;
    if (n && !nombreAMano) { empresa.nombre = n; $<HTMLInputElement>('nombre').value = n; }
    if (a.length && a.join() !== empresa.departamentos.join()) { empresa.departamentos = a; salas = true; }
    areas(); rehaz(salas);
  }, 450);
});
$('nombre').addEventListener('input', () => { nombreAMano = true; empresa.nombre = $<HTMLInputElement>('nombre').value.trim(); clearTimeout(espera); espera = window.setTimeout(() => rehaz(false), 250); });
$('color').addEventListener('input', () => { empresa.color = $<HTMLInputElement>('color').value; pinta(); clearTimeout(espera); espera = window.setTimeout(() => rehaz(false), 200); });
$('quitar-logo').addEventListener('click', () => { empresa.logo = undefined; logo = null; rehaz(false); $('logo').focus(); });
$('logo').addEventListener('change', async () => {
  const campo = $<HTMLInputElement>('logo'), a = campo.files?.[0]; campo.value = '';
  if (!a) return;
  $('error').textContent = '';
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(a.type) || a.size > 5e6) { $('error').textContent = 'Usa un logo PNG, JPG, WebP o SVG de hasta 5 MB.'; return; }
  const url = URL.createObjectURL(a), i = new Image(); i.src = url;
  try {
    await i.decode();
    const w = i.naturalWidth || 512, h = i.naturalHeight || 512, k = Math.min(1, 512 / Math.max(w, h)), l = document.createElement('canvas');
    l.width = Math.max(1, Math.round(w * k)); l.height = Math.max(1, Math.round(h * k));
    const c = l.getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0, l.width, l.height);
    const col = dominante(c.getImageData(0, 0, l.width, l.height).data);
    empresa.logo = l.toDataURL('image/png'); if (col) empresa.color = col;
    await cargaLogo(); rehaz(false);
  } catch { $('error').textContent = 'No pude leer esa imagen. Prueba con otra.'; } finally { URL.revokeObjectURL(url); }
});
/** Color vivo que más se repite en el logo; si es blanco y negro no cambia nada. */
function dominante(px: Uint8ClampedArray) {
  const m = new Map<number, number[]>();
  for (let i = 0; i < px.length; i += 16) {
    const [r, g, b, a] = [px[i], px[i + 1], px[i + 2], px[i + 3]], M = Math.max(r, g, b), n = Math.min(r, g, b);
    if (a < 200 || M - n < 60 || M < 60) continue;
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5), v = m.get(k) ?? [0, 0, 0, 0]; v[0]++; v[1] += r; v[2] += g; v[3] += b; m.set(k, v);
  }
  const v = [...m.values()].sort((a, b) => b[0] - a[0])[0];
  return v ? `#${[1, 2, 3].map((i) => Math.round(v[i] / v[0]).toString(16).padStart(2, '0')).join('')}` : null;
}
function vista(v: 'inicio' | 'oficina') {
  document.body.dataset.vista = v; const o = v === 'oficina';
  for (const id of ['barra', 'panel', 'mando', 'vista']) $(id).hidden = !o;
  if (!o) { $<HTMLInputElement>('nombre').value = empresa.nombre; areas(); $('t-inicio').textContent = antes ? 'Edita tu empresa' : 'Abre la oficina de tu empresa'; $('abrir').textContent = antes ? 'Guardar cambios' : 'Abrir mi oficina'; $('cancelar').hidden = !antes; $('guia-inicio').hidden = !!antes; }
  rotula(); ajusta(true);
}
$('alta').addEventListener('submit', (ev) => {
  ev.preventDefault(); clearTimeout(espera);
  if (!empresa.nombre) { const n = nombreEn($<HTMLTextAreaElement>('pedido-inicial').value); if (n) empresa.nombre = n; }
  if (!empresa.nombre) { $('error').textContent = 'Escribe el nombre de tu empresa.'; $('nombre').focus(); return; }
  $('error').textContent = ''; antes = null; guarda(); rehaz(false); vista('oficina');
  const jefe = of.gente[0]; jefe.globo = { texto: `Bienvenido a ${empresa.nombre}`, hasta: of.t + 5 };
  if (innerWidth > 700) $('pide').focus();
});
$('marca').addEventListener('click', () => { antes = structuredClone(empresa); nombreAMano = true; vista('inicio'); $('nombre').focus(); });
$('cancelar').addEventListener('click', async () => { if (antes) { empresa = antes; antes = null; await cargaLogo(); rehaz(); } $('error').textContent = ''; vista('oficina'); $('marca').focus(); });

/* ---------- Pedidos ---------- */
interface Pedido { texto: string; partes: Parte[]; cola: Parte[]; lee?: Tarea; activas: Tarea[]; fin?: number }
let pedidos: Pedido[] = [], serie = 0, vivo = false;
const tarea = (t: Partial<Tarea> & { texto: string }): Tarea => ({ id: `t${serie++}`, titulo: t.texto, hecho: 0, vivo: false, desde: of.t, ...t });
let quita = 0;
function avisa(t: string) { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(quita); quita = window.setTimeout(() => a.classList.remove('ver'), 4200); }
const lista2 = (ids: string[]) => { const n = ids.map((d) => departamento(d).nombre); return n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0]; };

function pide(texto: string) {
  const o = entiende(texto);
  if (o.tipo === 'trabajo') {
    if (vivo) { void navigator.clipboard?.writeText(o.texto).then(() => avisa('Copié tu pedido. Pégalo en Claude Code y mira aquí quién lo toma.'), () => avisa('Pide el trabajo en Claude Code y míralo aquí.')); return; }
    const partes = reparte(o.texto, empresa.departamentos), lee = tarea({ texto: 'Lee tu pedido y lo reparte', dura: 3.5 });
    pedidos.unshift({ texto: o.texto, partes, cola: [...partes], lee, activas: [] }); pedidos = pedidos.slice(0, 3);
    const jefe = of.gente[0]; if (jefe.tarea) of.termina(jefe, 'Voy con el nuevo'); of.encarga('direccion', lee);
    return;
  }
  if (o.tipo === 'nombre') { empresa.nombre = o.nombre; guarda(); rehaz(false); avisa(`Ahora tu empresa se llama ${o.nombre}.`); return; }
  const hay = empresa.departamentos, pedidas = sana({ ...empresa, departamentos: o.departamentos.length ? o.departamentos : hay })!.departamentos;
  if (o.tipo === 'crear') { if (o.nombre) empresa.nombre = o.nombre; empresa.departamentos = pedidas; avisa(`Oficina lista con ${lista2(pedidas)}.`); }
  else if (o.tipo === 'agregar') {
    const nuevas = pedidas.filter((d) => !hay.includes(d)).slice(0, MAX_DEPARTAMENTOS - hay.length);
    if (!nuevas.length) { avisa(hay.length >= MAX_DEPARTAMENTOS ? `La oficina llega hasta ${MAX_DEPARTAMENTOS} áreas. Quita una primero.` : 'Esa área ya está en tu oficina.'); return; }
    empresa.departamentos = [...hay, ...nuevas]; avisa(`Abrimos ${lista2(nuevas)}.`);
  } else {
    const quedan = hay.filter((d) => !pedidas.includes(d));
    if (quedan.length === hay.length) { avisa('Esa área no está en tu oficina.'); return; }
    if (!quedan.length) { avisa('Deja al menos un área.'); return; }
    empresa.departamentos = quedan; avisa(`Cerramos ${lista2(pedidas)}.`);
  }
  pedidos = pedidos.filter((p) => p.fin); guarda(); rehaz();
}
$('mando').addEventListener('submit', (ev) => { ev.preventDefault(); const c = $<HTMLInputElement>('pide'), t = c.value.trim(); if (!t) { c.focus(); return; } c.value = ''; $('ejemplos').hidden = true; ajusta(); pide(t); });
for (const t of ['Web y campaña de café', 'Revisa la seguridad de mi app', 'Agrega un área de finanzas']) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { $<HTMLInputElement>('pide').value = t; $<HTMLFormElement>('mando').requestSubmit(); }); $('ejemplos').append(b); }

function avanza() {
  const enCurso = new Set(of.gente.map((p) => p.tarea).filter(Boolean));
  for (const p of pedidos) {
    if (p.fin) continue;
    if (p.lee) { if (enCurso.has(p.lee)) continue; p.lee = undefined; }
    for (const t of p.activas) if (!enCurso.has(t) && t.hecho >= 1) anota({ titulo: t.titulo, dep: t.dep ?? '', como: '', ms: (of.t - t.desde) * 1000 });
    p.activas = p.activas.filter((t) => enCurso.has(t));
    p.cola = p.cola.filter((x) => {
      if (!empresa.departamentos.includes(x.dep)) return false;
      const suyos = of.gente.filter((g) => g.dep === x.dep); if (suyos.length >= 4 && suyos.every((g) => g.tarea)) return true;
      const t = tarea({ texto: x.titulo, dura: x.segundos, dep: x.dep }); p.activas.push(t); of.encarga(x.dep, t); return false;
    });
    if (!p.cola.length && !p.activas.length) { p.fin = of.t; const j = of.gente[0]; if (!j.tarea) j.globo = { texto: 'Pedido terminado', hasta: of.t + 5 }; }
  }
}

/* ---------- En vivo con Claude Code ---------- */
let corta: (() => void) | null = null, firma = (() => { try { return localStorage.getItem(`${CLAVE}-firma`) ?? ""; } catch { return ""; } })();
const vistos = new Map<string, { persona: string; tarea: Tarea }>();
interface Hecho { titulo: string; dep: string; como: string; ms?: number }
let hechos: Hecho[] = []; const yaHechos = new Set<string>(), FINAL: Record<string, string> = { listo: '', error: 'Tuvo un error', detenido: 'Detenido' };
const anota = (h: Hecho) => { hechos = [h, ...hechos].slice(0, 12); };
function alEstado(e: Estado) {
  const de = e.empresa, f = JSON.stringify(de);
  if (de && f !== firma) {
    firma = f; try { localStorage.setItem(`${CLAVE}-firma`, f); } catch { /* sin almacenamiento */ }
    empresa = sana({ ...empresa, ...Object.fromEntries(Object.entries(de).filter(([, v]) => v != null && v !== '')) })!;
    antes = null; guarda(); void cargaLogo().then(() => { rehaz(); vista('oficina'); });
  }
  if (inicio() && !antes && empresa.nombre) vista('oficina');
  const ahora = new Set<string>(), jefe = of.gente[0];
  const sesion = e.sesiones.find((s) => s.pregunta) ?? e.sesiones.find((s) => s.ocupado);
  if (sesion) {
    const texto = sesion.pregunta ? 'Necesita tu respuesta' : sesion.texto.slice(0, 120);
    if (jefe.tarea?.vivo) { jefe.tarea.texto = texto; jefe.haciendo = texto; } else of.encarga('direccion', tarea({ texto, vivo: true }));
    if (sesion.pregunta) jefe.globo = { texto: 'Necesito tu respuesta', hasta: of.t + 9 };
  } else if (jefe.tarea?.vivo) of.termina(jefe);
  for (const s of e.sesiones) for (const a of s.agentes) {
    const k = `${s.id}/${a.id}`, v = vistos.get(k);
    if (a.estado === 'trabaja') {
      ahora.add(k);
      yaHechos.delete(k);
      const texto = String(a.texto).slice(0, 120), p = v && of.gente.find((x) => x.id === v.persona && x.tarea === v.tarea);
      if (p && v) { v.tarea.texto = texto; p.haciendo = texto; continue; }
      let dep = departamentoDe(String(a.tipo), String(a.titulo), empresa.departamentos);
      if (dep !== 'direccion' && !empresa.departamentos.includes(dep)) { if (empresa.departamentos.length < MAX_DEPARTAMENTOS) { empresa.departamentos = [...empresa.departamentos, dep]; guarda(); rehaz(); } else dep = empresa.departamentos[0]; }
      const t = tarea({ texto, titulo: String(a.titulo).slice(0, 90), vivo: true, inicio: Number(a.desde) || Date.now() }); vistos.set(k, { persona: of.encarga(dep, t).id, tarea: t });
    } else { if (!yaHechos.has(k)) { yaHechos.add(k); anota({ titulo: String(a.titulo).slice(0, 90), dep: departamentoDe(String(a.tipo), String(a.titulo), empresa.departamentos), como: FINAL[a.estado] ?? '', ms: v && a.desde ? Date.now() - a.desde : undefined }); }
      if (!v) continue; const p = of.gente.find((x) => x.id === v.persona && x.tarea === v.tarea); if (p) of.termina(p, a.estado === 'listo' ? '¡Listo!' : a.estado === 'error' ? 'Tuve un error' : 'Me detuvieron'); vistos.delete(k); }
  }
  for (const [k, v] of vistos) if (!ahora.has(k)) { const p = of.gente.find((x) => x.id === v.persona && x.tarea === v.tarea); if (p) of.termina(p); vistos.delete(k); }
}
function enVivo(si: boolean) {
  vivo = si; document.body.dataset.vivo = si ? 'si' : 'no'; $('conectar-texto').textContent = si ? 'En vivo con Claude Code' : 'Conectar con Claude Code';
  $('modo').textContent = si ? 'Ves a tus agentes reales. Los pedidos se copian para pegarlos en Claude Code.' : 'Modo prueba: el trabajo es simulado hasta que conectes Claude Code.';
  $<HTMLInputElement>('pide').placeholder = si ? 'Agrega un área, o escribe un pedido' : 'Pide algo a tu equipo';
  for (const p of of.gente) if (p.tarea && p.tarea.vivo !== si) of.termina(p, si ? 'Entramos en vivo' : 'Fin del turno');
  pedidos = []; vistos.clear(); hechos = []; yaHechos.clear(); $('ejemplos').hidden = si;
}
async function intenta() {
  const s = $('estado-conexion'); s.textContent = 'Buscando Claude Code en tu computadora…';
  try { corta = await conecta((e) => { if (!vivo) enVivo(true); alEstado(e); }, () => { corta = null; enVivo(false); avisa('Se cortó la conexión con Claude Code.'); }); s.textContent = ''; $<HTMLDialogElement>('ayuda').close(); return true; } catch { s.textContent = 'No lo encontré. Abre Claude Code con el complemento instalado, o entra a la oficina local.'; return false; }
}
const como = $<HTMLDialogElement>('como');
for (const id of ['ver-como', 'como-inicio']) $(id).addEventListener('click', () => como.showModal());
como.addEventListener('click', (ev) => { const t = ev.target as HTMLElement; if (t.closest('.cerrar') || t === como) como.close(); });
$('como-conectar').addEventListener('click', () => { como.close(); if (corta) avisa('Ya estás en vivo con Claude Code.'); else $<HTMLDialogElement>('ayuda').showModal(); });
$('como-ejemplo').addEventListener('click', () => {
  como.close(); if (vivo) { avisa('Estás en vivo. Para ver un ejemplo, desconéctate primero.'); return; }
  if (inicio()) { if (!empresa.nombre) empresa.nombre = 'Nube Verde'; antes = null; guarda(); rehaz(false); vista('oficina'); }
  $('ejemplos').hidden = true; pide('Rediseña la web y revisa la seguridad');
});
$('conectar').addEventListener('click', () => { if (corta) { corta(); corta = null; enVivo(false); avisa('Volviste al modo prueba.'); } else { $('estado-conexion').textContent = ''; $<HTMLDialogElement>('ayuda').showModal(); } });
$('intentar').addEventListener('click', () => void intenta());
$('ayuda').addEventListener('click', async (ev) => {
  const t = ev.target as HTMLElement; if (t.closest('.cerrar') || t === ev.currentTarget) $<HTMLDialogElement>('ayuda').close();
  if (t.matches('[data-copia]')) { try { await navigator.clipboard.writeText(t.previousElementSibling!.textContent!); t.textContent = 'Copiado'; } catch { t.textContent = 'Selecciónalo'; } setTimeout(() => { t.textContent = 'Copiar'; }, 1800); }
});

/* ---------- Panel del equipo ---------- */
const filas = new Map<string, { b: HTMLButtonElement; hace: HTMLElement; barra: HTMLProgressElement }>();
function elige(id: string | null) { escena.elegida = id; const p = of.gente.find((x) => x.id === id); if (p) escena.mira(p.x, p.z, Math.min(innerWidth, 1000) / 13); for (const [k, f] of filas) f.b.setAttribute('aria-pressed', String(k === id)); }
function lista() {
  const caja = $('lista'), trabajan = of.gente.filter((p) => p.tarea).length;
  $('resumen').textContent = `${trabajan} trabajando, ${of.gente.length - trabajan} ${of.gente.length - trabajan === 1 ? 'libre' : 'libres'}`;
  for (const dep of ['direccion', ...empresa.departamentos]) {
    const id = departamento(dep).id; let sec = caja.querySelector<HTMLElement>(`[data-dep="${CSS.escape(id)}"]`);
    if (!sec) { sec = document.createElement('section'); sec.dataset.dep = id; const h = document.createElement('h3'), i = document.createElement('i'); i.style.setProperty('--c', colorDe(dep)); h.append(i, departamento(dep).nombre); sec.append(h); caja.append(sec); }
    for (const p of of.gente.filter((x) => x.dep === dep)) {
      let f = filas.get(p.id);
      if (!f) {
        const b = document.createElement('button'), n = document.createElement('b'), r = document.createElement('small'), hace = document.createElement('span'), barra = document.createElement('progress');
        b.type = 'button'; b.className = 'fila'; b.setAttribute('aria-pressed', String(escena.elegida === p.id)); n.textContent = p.nombre; r.textContent = p.rol === 'Dirección' ? '' : p.rol; hace.className = 'hace'; barra.max = 1; barra.setAttribute('aria-label', `Avance de ${p.nombre}`);
        b.append(n, r, hace, barra); b.addEventListener('click', () => { elige(escena.elegida === p.id ? null : p.id); if (innerWidth <= 1000) panel(false); }); sec.append(b); f = { b, hace, barra }; filas.set(p.id, f);
      }
      const t = p.tarea?.vivo && p.dep !== 'direccion' ? `${p.tarea.titulo}: ${p.haciendo}` : p.haciendo;
      if (f.hace.textContent !== t) { f.hace.textContent = t; f.hace.title = t; }
      f.b.classList.toggle('ocupa', !!p.tarea); f.barra.hidden = !p.tarea || p.tarea.vivo; if (p.tarea) f.barra.value = p.tarea.hecho;
    }
  }
  for (const [id, f] of filas) if (!of.gente.some((p) => p.id === id)) { f.b.remove(); filas.delete(id); }
  renglones('ahora', of.gente.filter((p) => p.tarea && (p.dep !== 'direccion' || vivo)).map((p) => { const k = p.tarea!, jefe = p.dep === 'direccion'; return { color: colorDe(p.dep), titulo: jefe ? 'Claude coordina' : k.titulo, detalle: jefe || !k.vivo ? (jefe ? p.haciendo : '') : p.haciendo, pie: jefe ? 'Dirección' : `${p.nombre}, ${departamento(p.dep).nombre}`, dura: k.inicio ? Date.now() - k.inicio : (of.t - k.desde) * 1000, sinReloj: jefe }; }));
  renglones('hecho', hechos.map((h) => ({ color: h.dep ? colorDe(h.dep) : '#888888', titulo: h.titulo, detalle: h.como, pie: h.dep ? departamento(h.dep).nombre : '', dura: h.ms ?? 0, sinReloj: h.ms === undefined })));
  const c = $('pedidos');
  while (c.childElementCount > pedidos.length) c.lastElementChild!.remove();
  pedidos.forEach((p, i) => {
    let d = c.children[i]; if (!d) { d = document.createElement('div'); d.className = 'pedido'; d.append(document.createElement('strong'), document.createElement('span')); c.append(d); }
    const n = p.partes.length, hechas = p.lee ? 0 : n - p.cola.length - p.activas.length;
    const s = p.fin ? `Simulación terminada: ${n} partes` : p.lee ? 'Claude lo está repartiendo' : `${hechas} de ${n} partes listas`;
    if (d.children[0].textContent !== p.texto) d.children[0].textContent = p.texto; if (d.children[1].textContent !== s) d.children[1].textContent = s;
  });
}
const lapso = (ms: number) => { const s = Math.max(1, Math.round(ms / 1000)); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`; };
interface Renglon { color: string; titulo: string; detalle: string; pie: string; dura: number; sinReloj?: boolean }
/** Pone al día una lista del panel sin rehacer lo que no cambió. */
function renglones(id: string, datos: Renglon[]) {
  const sec = $(id), ol = sec.querySelector('ol')!; sec.hidden = !datos.length;
  while (ol.childElementCount > datos.length) ol.lastElementChild!.remove();
  datos.forEach((d, i) => {
    let li = ol.children[i] as HTMLElement | undefined;
    if (!li) { li = document.createElement('li'); for (const e of ['i', 'b', 'span', 'small', 'time']) li.append(document.createElement(e)); ol.append(li); }
    li.style.setProperty('--c', d.color);
    [d.titulo, d.detalle, d.pie, d.sinReloj ? '' : lapso(d.dura)].forEach((t, k) => { const e = li.children[k + 1] as HTMLElement; if (e.textContent !== t) { e.textContent = t; if (k < 2) e.title = t; } });
  });
}
function panel(si: boolean) { $('panel').classList.toggle('abierto', si); $('ver-equipo').setAttribute('aria-expanded', String(si)); if (si) $('cerrar-panel').focus(); }
$('ver-equipo').addEventListener('click', () => panel(!$('panel').classList.contains('abierto')));
$('cerrar-panel').addEventListener('click', () => { panel(false); $('ver-equipo').focus(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$<HTMLDialogElement>('ayuda').open && !como.open) { if ($('panel').classList.contains('abierto')) panel(false); else if (escena.elegida) elige(null); } });

/* ---------- Rótulos, globos y vista ---------- */
interface Rotulo { el: HTMLElement; em?: HTMLElement; x: number; y: number; z: number; sala: string; abajo: boolean }
let rotulos: Rotulo[] = [];
function rotula() {
  const libre = of.plano.libres[0];
  rotulos = of.plano.salas.map((s) => {
    const d = departamento(s.id), b = document.createElement('button'), i = document.createElement('i'), em = document.createElement('em'); b.type = 'button'; b.className = s.norte ? 'rotulo' : 'rotulo abajo'; b.style.setProperty('--c', colorDe(s.id)); b.append(i, d.nombre, em); b.tabIndex = inicio() ? -1 : 0;
    b.addEventListener('click', () => { escena.elegida = null; escena.miraSala(s); });
    return { el: b, em, x: s.cx, y: s.norte ? 2.6 : 0.3, z: s.norte ? s.z0 : s.z1 + 0.2, sala: s.id, abajo: !s.norte };
  });
  if (libre && !inicio()) { const b = document.createElement('button'); b.type = 'button'; b.className = 'rotulo libre'; b.textContent = 'Agregar área'; b.addEventListener('click', () => $('marca').click()); rotulos.push({ el: b, x: libre.cx, y: 0.6, z: libre.cz, sala: '', abajo: false }); }
  $('rotulos').replaceChildren(...rotulos.map((r) => r.el));
}
const globos = new Map<string, HTMLElement>();
function encima() {
  for (const r of rotulos) {
    const q = escena.pantalla(r.x, r.y, r.z); r.el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,${r.abajo ? '16px' : 'calc(-100% - 16px)'})`;
    if (r.em) { const n = of.gente.filter((p) => p.dep === r.sala && p.tarea).length, t = n ? String(n) : ''; if (r.em.textContent !== t) r.em.textContent = t; }
  }
  for (const p of of.gente) {
    const g = p.globo?.texto ?? (p.tarea && p.postura === 'teclea' && (escena.zoom > 34 || escena.elegida === p.id) ? p.haciendo : escena.elegida === p.id ? `${p.nombre}: ${p.haciendo.charAt(0).toLowerCase()}${p.haciendo.slice(1)}` : ''); let el = globos.get(p.id);
    if (!g || inicio()) { el?.remove(); globos.delete(p.id); continue; }
    if (!el) { el = document.createElement('div'); el.style.setProperty('--c', colorDe(p.dep)); globos.set(p.id, el); $('globos').append(el); }
    if (el.textContent !== g) el.textContent = g;
    el.className = p.globo ? 'globo' : 'globo tarea'; el.style.zIndex = p.globo ? '2' : '1';
    const q = escena.pantalla(p.x, 1.62, p.z); el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(${p.globo ? '-14px' : '-50%'},-100%)`;
  }
  for (const [id, el] of globos) if (!of.gente.some((p) => p.id === id)) { el.remove(); globos.delete(id); }
}
let px = 0, py = 0;
const lienzo = $('escena');
lienzo.addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; });
lienzo.addEventListener('pointerup', (e) => { if (!inicio() && Math.hypot(e.clientX - px, e.clientY - py) < 6) { const p: Persona | undefined = escena.personaEn(e.clientX, e.clientY); elige(p && p.id !== escena.elegida ? p.id : null); if (p) filas.get(p.id)?.b.scrollIntoView({ block: 'nearest' }); } });
$('mas').addEventListener('click', () => escena.acerca(1.35)); $('menos').addEventListener('click', () => escena.acerca(0.74)); $('todo').addEventListener('click', () => { elige(null); ajusta(true); });
let hora: 'dia' | 'noche';
const ponHora = (h: 'dia' | 'noche') => { hora = h; document.documentElement.dataset.hora = h; escena.luz(h); $('hora').setAttribute('aria-label', h === 'dia' ? 'Cambiar a noche' : 'Cambiar a día'); document.querySelector('meta[name=theme-color]')!.setAttribute('content', h === 'dia' ? '#dedfdc' : '#111213'); pinta(); };
$('hora').addEventListener('click', () => { ponHora(hora === 'dia' ? 'noche' : 'dia'); try { sessionStorage.setItem('hora', hora); } catch { /* sin almacenamiento */ } });

/* ---------- Arranque ---------- */
const reloj = new Date().getHours();
let previa: string | null = null; try { previa = sessionStorage.getItem('hora'); } catch { /* sin almacenamiento */ }
await Promise.race([Promise.all([cargaLogo(), document.fonts.load('700 40px "Schibsted Grotesk Variable"')]), new Promise((r) => setTimeout(r, 2500))]);
rehaz(false); ponHora(previa === 'dia' || previa === 'noche' ? previa : reloj >= 6 && reloj < 18 ? 'dia' : 'noche'); enVivo(false); vista(guardada?.nombre ? 'oficina' : 'inicio');
let ultimo = performance.now(), cada = 0;
const cuadro = (n: number) => {
  const dt = Math.min(0.1, (n - ultimo) / 1000); ultimo = n;
  of.paso(dt); avanza(); escena.dibuja(dt); encima();
  if ((cada += dt) > 0.35) { cada = 0; lista(); }
  requestAnimationFrame(cuadro);
};
requestAnimationFrame(cuadro);
if (enLocal) void intenta();
if (import.meta.env.DEV) Object.assign(window, { of, escena });
