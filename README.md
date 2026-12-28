<p align="center"><img src="public/logo.svg" alt="Logo de Oficina Viva" width="88"></p>
<h1 align="center">Oficina Viva</h1>
<p align="center">La oficina en 3D de tu empresa, donde ves trabajar a tus agentes de Claude Code.<br><a href="https://oficina.archity.pe"><strong>oficina.archity.pe</strong></a></p>

![Oficina de Archity con sus áreas y el equipo trabajando](docs/oficina.jpg)

## Cómo trabaja con tu IA

1. **Pides.** Hablas con Claude Code como siempre.
2. **Claude reparte.** Desde Dirección, divide el pedido y lanza un subagente por parte.
3. **Cada uno entra a su área.** Ves su tarea, qué está haciendo y cuánto lleva. Si falta un área, se abre.
4. **Terminan.** La oficina guarda el registro y Claude te entrega el resultado en Claude Code.

| | Qué es real |
|---|---|
| **En vivo** | Los agentes, sus tareas y sus tiempos. Los paseos, el café y las charlas son animación. |
| **Modo prueba** | Nada: sin conexión, el reparto y el avance son una simulación, y la pantalla lo indica. |

## Usarla

**Con tus agentes reales.** Instala el complemento [mi-equipo](https://github.com/DraftraX/mi-equipo) en Claude Code:

```
/plugin install mi-equipo --marketplace DraftraX/mi-equipo
```

Luego pídesela a Claude:

> Crea la oficina de mi empresa Nube Verde con marketing, desarrollo y SEO. El logo está en ./logo.png

Se abre en `http://127.0.0.1:4820`. También puedes entrar a [oficina.archity.pe](https://oficina.archity.pe) y pulsar **Conectar con Claude Code**.

**Solo para probar.** Entra a [oficina.archity.pe](https://oficina.archity.pe), escribe el nombre de tu empresa, sube tu logo y elige hasta 9 áreas.

## Tu empresa

- El nombre y el logo van en la pared y en el canto de la maqueta; el color, en la barra, las alfombras y la base.
- Hay 14 áreas con su propio mueble y pizarra: Marketing, Desarrollo, Diseño, Seguridad, SEO, Ventas, Soporte, Datos, Finanzas, Legal, Personas, Investigación, Calidad e Inteligencia artificial. Puedes crear otras.
- Desde la caja de texto puedes escribir «agrega un área de finanzas» o «quita soporte».

## Privacidad

La empresa y el logo se guardan en tu navegador. En vivo, la página se conecta con `127.0.0.1`, tu propia computadora, y lee el título, el tipo y la actividad de cada agente. No recibe tus mensajes ni tus archivos.

## Desarrollo

Necesitas Node.js 22.6 o más.

```bash
git clone https://github.com/DraftraX/oficina-viva.git
cd oficina-viva
npm install
npm run dev      # desarrollo
npm test         # áreas, plano, rutas y vida del equipo
npm run build    # genera dist/
```

| Archivo | Qué contiene |
|---|---|
| `src/datos.ts` | Áreas, lectura de pedidos y reparto |
| `src/plano.ts` | Salas, puestos y rutas |
| `src/equipo.ts` | Vida del equipo |
| `src/muebles.ts`, `src/cosas.ts` | Edificio y muebles de cada área |
| `src/personaje.ts`, `src/escena.ts` | Personas, cámara y luz |
| `src/vivo.ts` | Conexión local con Claude Code |
| `src/main.ts`, `src/estilo.css` | Interfaz |

Hecho con [Three.js](https://threejs.org), TypeScript y [Vite](https://vite.dev).

## Licencia

[MIT](LICENSE). El logo de Archity que aparece en las capturas no está incluido.

Hecho por [Manuel Gómez](https://draftrax.archity.pe) en [Archity](https://archity.pe). Proyecto independiente, sin afiliación con Anthropic.
