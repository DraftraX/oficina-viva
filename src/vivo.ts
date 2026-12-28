/** Conexión con el puente local del complemento de Claude Code (127.0.0.1). */
export interface Agente { id: string; titulo: string; tipo: string; texto: string; estado: 'trabaja' | 'listo' | 'error' | 'detenido'; desde: number }
export interface Sesion { id: string; ocupado: boolean; pregunta: boolean; texto: string; agentes: Agente[] }
export interface Estado { v: number; empresa: { nombre?: string; color?: string; logo?: string; departamentos?: string[] } | null; sesiones: Sesion[] }

export const LOCAL = 'http://127.0.0.1:4820';
export const enLocal = location.port === '4820' && ['127.0.0.1', 'localhost'].includes(location.hostname);

export function conecta(alEstado: (e: Estado) => void, alCorte: () => void): Promise<() => void> {
  return new Promise((listo, falla) => {
    let abierto = false, sin = 0;
    const f = new EventSource(`${enLocal ? '' : LOCAL}/eventos`);
    const corta = () => { clearTimeout(limite); f.close(); };
    const limite = setTimeout(() => { corta(); falla(new Error('tiempo')); }, 20000);
    f.onmessage = (m) => {
      let e: Estado;
      try { e = JSON.parse(m.data); } catch { return; }
      if (!Array.isArray(e?.sesiones)) return;
      sin = 0;
      if (!abierto) { abierto = true; clearTimeout(limite); listo(corta); }
      alEstado(e);
    };
    f.onerror = () => {
      if (!abierto) { corta(); falla(new Error('sin puente')); return; }
      if (++sin > 8 || f.readyState === EventSource.CLOSED) { corta(); alCorte(); }
    };
  });
}
