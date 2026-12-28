/** Departamentos, lectura de pedidos en texto libre y reparto del trabajo. Sin DOM: se prueba con node. */

export interface Departamento {
  id: string;
  nombre: string;
  color: string;
  roles: string[];
  claves: RegExp;
  pasos: string[];
}

export interface Empresa {
  nombre: string;
  color: string;
  logo?: string;
  departamentos: string[];
}

const dep = (id: string, nombre: string, color: string, roles: string, claves: RegExp, pasos: string): Departamento => ({
  id, nombre, color, roles: roles.split(', '), claves, pasos: pasos.split(' | '),
});

export const CATALOGO: Departamento[] = [
  dep('marketing', 'Marketing', '#d9532c', 'Estrategia, Redacción, Redes sociales, Campañas',
    /marketing|mercadeo|campa(ñ|n)a|publicidad|anuncio|redes|instagram|tiktok|facebook|marca|lanza|contenido|copy|bolet[ií]n|newsletter|brand|social/i,
    'Define el mensaje y a quién va | Escribe los textos | Prepara las publicaciones'),
  dep('desarrollo', 'Desarrollo', '#2f6fde', 'Frontend, Backend, Arquitectura, Móvil',
    /desarroll|program|c[oó]digo|software|sistemas?\b|p[aá]gina|\bweb\b|\bapp\b|aplicaci[oó]n|tienda|\bapi\b|bug|error|backend|frontend|build|developer|refactor|typescript|python|react|architect|code|generator|general-purpose/i,
    'Define cómo se construye | Programa la primera versión | Conecta todo y corrige'),
  dep('diseno', 'Diseño', '#a457d6', 'Producto, Interfaz, Ilustración, Movimiento',
    /dise(ñ|n)|logo|interfaz|figma|ilustra|animaci|imagen|colores|\bui\b|\bux\b|design|a11y|taste|video/i,
    'Hace los primeros bocetos | Diseña las pantallas | Prepara los archivos finales'),
  dep('seguridad', 'Seguridad', '#1f8f6b', 'Análisis, Respuesta, Pruebas, Permisos',
    /segurid|vulnerab|ataque|hack|phish|contrase|permiso|respaldo|\bsoc\b|security|pentest|owasp|network/i,
    'Busca los riesgos | Prueba accesos y permisos | Deja las correcciones anotadas'),
  dep('seo', 'SEO', '#e0a100', 'Técnico, Palabras clave, Enlaces, Medición',
    /\bseo\b|google|posicion|buscador|palabras clave|tr[aá]fico|keyword|search console/i,
    'Elige las palabras clave | Ajusta títulos y descripciones | Revisa la velocidad del sitio'),
  dep('ventas', 'Ventas', '#d9488b', 'Prospección, Propuestas, Seguimiento, Cierre',
    /venta|vender|cliente|propuesta|cotiza|prospect|comercial|negocia|sales|\bcrm\b|lead/i,
    'Arma la lista de contactos | Prepara la propuesta | Programa el seguimiento'),
  dep('soporte', 'Soporte', '#1597a5', 'Atención, Casos, Guías, Calidad de respuesta',
    /soporte|reclamo|ayuda|atenci[oó]n|consulta|ticket|postventa|support|customer/i,
    'Ordena los casos | Responde los urgentes | Escribe la guía de ayuda'),
  dep('datos', 'Datos', '#5667d8', 'Análisis, Tableros, Calidad de datos, Modelos',
    /\bdatos?\b|m[eé]trica|reporte|informe|estad[ií]stica|tablero|dashboard|excel|\bsql\b|base de datos|analytics|database|\bml\b/i,
    'Reúne los datos | Los limpia y los cruza | Arma el tablero'),
  dep('finanzas', 'Finanzas', '#3e8e41', 'Caja, Presupuesto, Facturación, Costos',
    /finan|presupuesto|costo|precio|factura|contab|impuesto|sunat|planilla|dinero|pago|billing|cost/i,
    'Calcula los costos | Arma el presupuesto | Revisa los números'),
  dep('legal', 'Legal', '#7a6a58', 'Contratos, Marcas, Privacidad, Cumplimiento',
    /legal|contrato|t[eé]rminos|privacidad|abogad|registro de marca|cumplimiento|compliance/i,
    'Revisa los requisitos | Redacta el documento | Marca lo que falta firmar'),
  dep('personas', 'Personas', '#f0803c', 'Selección, Cultura, Capacitación, Bienestar',
    /recursos humanos|rr\.? ?hh|contratar|selecci[oó]n de personal|personas\b|talento|capacita|entrevista|hiring|onboarding/i,
    'Describe el puesto | Publica la convocatoria | Prepara las entrevistas'),
  dep('investigacion', 'Investigación', '#6a7f10', 'Mercado, Usuarios, Competencia, Tendencias',
    /investiga|competencia|mercado|encuesta|estudio|tendencia|compara|explor|research|planner|\bplan\b|docs?-lookup/i,
    'Busca fuentes | Compara opciones | Resume lo encontrado'),
  dep('calidad', 'Calidad', '#c2475a', 'Pruebas, Revisión, Automatización, Entregas',
    /calidad|prueba|\btest|verifica|\bqa\b|revis|review|evaluator|e2e/i,
    'Escribe los casos de prueba | Prueba todo el recorrido | Reporta lo que falla'),
  dep('ia', 'Inteligencia artificial', '#4c5fd0', 'Agentes, Modelos, Automatización, Evaluación',
    /inteligencia artificial|\bia\b|\bai\b|\bllm\b|\bprompts?\b|machine learning|chatbot|automatiza|modelo de lenguaje/i,
    'Elige el modelo | Conecta los datos y escribe las instrucciones | Mide las respuestas'),
];

export const DIRECCION: Departamento = dep('direccion', 'Dirección', '#5b6266', 'Dirección', /$^/,
  'Lee el pedido | Lo divide en partes | Reparte el trabajo');

export const MAX_DEPARTAMENTOS = 9;
const COLORES_LIBRES = ['#0f8b8d', '#b5562b', '#8a4fbf', '#4b7f2a', '#c23b6b', '#3b66b0'];

export const llano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const recorta = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

/** Encuentra un departamento del catálogo por nombre, o crea uno con ese nombre. */
export function departamento(nombre: string): Departamento {
  const l = llano(nombre);
  if (l === 'direccion') return DIRECCION;
  const exacto = CATALOGO.find((d) => d.id === l || llano(d.nombre) === l || (l.endsWith('…') && l.length > 6 && llano(d.nombre).startsWith(l.slice(0, -1))));
  if (exacto) return exacto;
  const suma = [...l].reduce((a, c) => a + c.charCodeAt(0), 0);
  const limpio = recorta(nombre.trim().replace(/\s+/g, ' '), 22);
  return {
    id: l.replace(/[^a-z0-9]+/g, '-') || 'area', nombre: limpio.charAt(0).toUpperCase() + limpio.slice(1),
    color: COLORES_LIBRES[suma % COLORES_LIBRES.length], roles: ['Coordinación', 'Análisis', 'Apoyo', 'Seguimiento'], claves: /$^/,
    pasos: ['Revisa el pedido', 'Avanza su parte', 'Entrega el resultado'],
  };
}

const NOMBRES_AREA = CATALOGO.map((d) => ({ d, re: new RegExp(`(^|[^a-z])(${llano(d.nombre)}|${d.id})(?![a-z])`) }));
const OTROS_NOMBRES: [RegExp, string][] = [
  [/(^|[^a-z])(rr\.? ?hh|recursos humanos|talento)/, 'personas'], [/programacion|tecnologia|ingenieria|(^|[^a-z])ti(?![a-z])/, 'desarrollo'],
  [/ciberseguridad/, 'seguridad'], [/contabilidad|tesoreria|administracion/, 'finanzas'], [/atencion al cliente|servicio al cliente/, 'soporte'],
  [/publicidad|redes sociales/, 'marketing'], [/(^|[^a-z])(ia|ai)(?![a-z])/, 'ia'], [/comercial/, 'ventas'], [/(^|[^a-z])(qa|pruebas)(?![a-z])/, 'calidad'],
];

/** Áreas nombradas en un texto, en el orden en que aparecen. */
export function areasEn(texto: string): string[] {
  const t = llano(texto);
  const halladas = new Map<string, number>();
  for (const { d, re } of NOMBRES_AREA) { const i = t.search(re); if (i >= 0) halladas.set(d.id, i); }
  for (const [re, id] of OTROS_NOMBRES) { const i = t.search(re); if (i >= 0 && !halladas.has(id)) halladas.set(id, i); }
  return [...halladas].sort((a, b) => a[1] - b[1]).map(([id]) => id);
}

export type Orden =
  | { tipo: 'crear'; nombre?: string; departamentos: string[] }
  | { tipo: 'agregar' | 'quitar'; departamentos: string[] }
  | { tipo: 'nombre'; nombre: string }
  | { tipo: 'trabajo'; texto: string };

const NOMBRE = /(?:se llama|llamad[ao]|de nombre|nombre(?: de mi (?:empresa|startup|negocio|marca))? (?:es|a|por))\s+["«“]?([^"»”,.;\n]{2,40}?)["»”]?(?=\s+(?:con|y (?:tiene|necesita|quiero)|que|para)\b|[,.;\n]|$)/i;
const NOMBRE_DIRECTO = /(?:oficina|empresa|startup|negocio|agencia|estudio|marca)\s+(?:de\s+)?(?:mi\s+(?:empresa|startup|negocio|agencia|estudio|marca)\s+)?["«“]?([A-ZÁÉÍÓÚÑ0-9][\wÁÉÍÓÚÑáéíóúñ&.-]*(?:\s+[A-ZÁÉÍÓÚÑ0-9][\wÁÉÍÓÚÑáéíóúñ&-]*){0,3})/;

export const nombreEn = (texto: string): string | undefined => {
  const n = (texto.match(NOMBRE)?.[1] ?? texto.match(NOMBRE_DIRECTO)?.[1])?.trim();
  return n && !areasEn(n).length ? recorta(n, 32) : undefined;
};

/** Decide si el texto cambia la oficina o es un trabajo para el equipo. */
export function entiende(texto: string): Orden {
  const t = llano(texto);
  const areas = areasEn(texto);
  const habla = /oficina|departamento|area|equipo de|seccion/.test(t);
  if (/^(crea|arma|monta|haz|construye|quiero|disena|genera)\w*\b.*\b(oficina|empresa|startup)\b/.test(t) && (areas.length || nombreEn(texto) || /oficina/.test(t))) {
    return { tipo: 'crear', nombre: nombreEn(texto), departamentos: areas };
  }
  const libre = texto.match(/(?:[áa]rea|departamento|oficina|equipo)\s+de\s+([\p{L} ]{3,24})/iu)?.[1]?.trim();
  if (/^(quita|elimina|borra|cierra|saca)\w*\b/.test(t) && (areas.length || (habla && libre))) return { tipo: 'quitar', departamentos: areas.length ? areas : [libre!] };
  if (/^(agrega|anade|suma|abre|pon|incluye|crea|necesito)\w*\b/.test(t) && habla && (areas.length || libre)) {
    return { tipo: 'agregar', departamentos: areas.length ? areas : [libre!] };
  }
  const n = texto.match(NOMBRE)?.[1];
  if (n && /empresa|startup|negocio|llama/.test(t) && !areas.length) return { tipo: 'nombre', nombre: recorta(n.trim(), 32) };
  return { tipo: 'trabajo', texto: texto.trim() };
}

/** Departamento que mejor encaja con un subagente, por su tipo y lo que va a hacer. */
export function departamentoDe(tipo: string, titulo: string, disponibles: string[]): string {
  const puntos = CATALOGO.map((d, i) => {
    const suyo = tipo.replace(/^[^:]*:/, '').replace(/[-_]/g, ' ');
    const generico = /general.purpose|generator|^claude$/i.test(tipo);
    const p = (d.claves.test(suyo) ? (generico ? 0.5 : 3) : 0) + (d.claves.test(titulo) ? 2 : 0) + (disponibles.includes(d.id) ? 0.25 : 0);
    return { id: d.id, p, i };
  }).sort((a, b) => b.p - a.p || a.i - b.i);
  return puntos[0].p >= 0.5 ? puntos[0].id : disponibles.find((d) => d !== 'direccion') ?? 'direccion';
}

export interface Parte { dep: string; titulo: string; segundos: number }

/** Reparte un pedido entre los departamentos que hay. */
export function reparte(texto: string, disponibles: string[], azar = Math.random): Parte[] {
  const con = disponibles.map(departamento).filter((d) => d.claves.test(texto) || areasEn(texto).includes(d.id));
  const elegidos = con.length ? con : disponibles.slice(0, 2).map(departamento);
  const porArea = elegidos.length > 3 ? 1 : 2;
  return elegidos.flatMap((d) => d.pasos.slice(0, porArea).map((titulo) => ({ dep: d.id, titulo, segundos: 16 + Math.round(azar() * 18) })));
}
