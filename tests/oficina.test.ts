import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO, areasEn, departamento, departamentoDe, entiende, nombreEn, reparte } from '../src/datos.ts';
import { creaPlano } from '../src/plano.ts';
import { Oficina } from '../src/equipo.ts';

const semilla = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const ids = CATALOGO.map((d) => d.id);

test('lee el nombre y las áreas de un pedido', () => {
  const o = entiende('Crea la oficina de mi startup Nube Verde con marketing, desarrollo, ciberseguridad y SEO');
  assert.deepEqual(o, { tipo: 'crear', nombre: 'Nube Verde', departamentos: ['marketing', 'desarrollo', 'seguridad', 'seo'] });
  assert.equal(nombreEn('mi empresa se llama Tostadora Lima, y vende café'), 'Tostadora Lima');
  assert.deepEqual(entiende('Agrega un área de ventas'), { tipo: 'agregar', departamentos: ['ventas'] });
  assert.deepEqual(entiende('agrega un departamento de logística'), { tipo: 'agregar', departamentos: ['logística'] });
  assert.deepEqual(entiende('Quita SEO'), { tipo: 'quitar', departamentos: ['seo'] });
  assert.equal(entiende('Haz una página web para vender café').tipo, 'trabajo');
  assert.equal(entiende('Crea una campaña para mi empresa').tipo, 'trabajo');
  assert.equal(entiende('Prepara el lanzamiento de nuestra app').tipo, 'trabajo');
});

test('asigna subagentes reales a su departamento', () => {
  const casos: [string, string, string][] = [
    ['ecc:security-reviewer', 'Revisar permisos', 'seguridad'], ['ecc:seo-specialist', 'Auditar el sitio', 'seo'], ['ecc:marketing-agent', 'Textos de lanzamiento', 'marketing'],
    ['Explore', 'Buscar dónde se usa la API', 'investigacion'], ['general-purpose', 'Arreglar un error', 'desarrollo'], ['ecc:code-reviewer', 'Revisar el cambio', 'calidad'],
    ['general-purpose', 'Diseñar el logo', 'diseno'],
  ];
  for (const [tipo, titulo, dep] of casos) assert.equal(departamentoDe(tipo, titulo, ['desarrollo', 'marketing']), dep, tipo + titulo);
});

test('reparte un trabajo solo entre las áreas que existen', () => {
  const p = reparte('Lanza una campaña y una página web', ['marketing', 'desarrollo', 'legal'], semilla(3));
  assert.deepEqual([...new Set(p.map((x) => x.dep))], ['marketing', 'desarrollo']);
  assert.ok(reparte('algo raro', ['legal', 'ventas']).length > 0);
  assert.equal(departamento('Logística').nombre, 'Logística');
});

test('hay camino entre todos los sitios con cualquier número de salas', () => {
  for (let n = 1; n <= 9; n++) {
    const pl = creaPlano(ids.slice(0, n));
    assert.equal(pl.salas.length, n + 1);
    const metas = [...pl.lugares, ...pl.salas.flatMap((s) => [...s.puestos, s.pizarra])];
    for (const m of metas) assert.ok(pl.ruta(pl.salas[0].puestos[0], m).length, `${n} salas, ${m.x} ${m.z}`);
  }
});

test('la gente vive, trabaja y termina sin atascarse', () => {
  const o = new Oficina(ids.slice(0, 6), semilla(11));
  const vistas = new Set<string>();
  for (let k = 0; k < 20 * 600; k++) { o.paso(0.05); for (const p of o.gente) { vistas.add(p.postura); assert.ok(Number.isFinite(p.x + p.z + p.giro)); } }
  for (const x of ['camina', 'teclea', 'cafe', 'habla', 'sofa', 'juega', 'escribe']) assert.ok(vistas.has(x), x);
  const p = o.encarga('marketing', { id: 'a', titulo: 'x', texto: 'x', dura: 5, hecho: 0, vivo: false, desde: 0 });
  for (let k = 0; k < 20 * 40 && p.tarea; k++) o.paso(0.05);
  assert.equal(p.tarea, undefined);
  for (let i = 0; i < 6; i++) o.encarga('seo', { id: `v${i}`, titulo: 'x', texto: 'x', hecho: 0, vivo: true, desde: 0 });
  assert.equal(o.gente.filter((q) => q.dep === 'seo' && q.tarea).length, 6);
  o.cambia(['marketing', 'ventas']);
  assert.ok(o.gente.every((q) => ['direccion', 'marketing', 'ventas'].includes(q.dep)));
  for (let k = 0; k < 2000; k++) o.paso(0.05);
});

test('la inteligencia artificial tiene su área, aunque el nombre llegue cortado', () => {
  assert.equal(departamento('Inteligencia artificial').id, 'ia');
  assert.equal(departamento('Inteligencia artifici…').id, 'ia');
  assert.deepEqual(areasEn('quiero ventas e IA'), ['ventas', 'ia']);
});
