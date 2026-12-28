# Oficina Viva

La oficina en 3D donde ves trabajar a tus agentes de Claude Code: https://oficina.archity.pe

- Pones el nombre, el logo y las áreas de tu empresa (o lo escribes en una frase) y se arma la oficina.
- El equipo trabaja en su área y, cuando está libre, camina, toma café, conversa, juega ping-pong o descansa en el sofá.
- **Modo prueba**: el reparto y el avance de los pedidos son una simulación, y así se indica en pantalla.
- **En vivo**: con el complemento [mi-equipo](https://github.com/DraftraX/mi-equipo) muestra a los subagentes reales. La conexión es con `127.0.0.1`; los datos no salen del equipo.

```
npm install
npm run dev     # desarrollo
npm test        # reglas, plano, rutas y vida del equipo
npm run build   # genera dist/
```

`src/datos.ts` áreas y lectura de pedidos · `src/plano.ts` salas y rutas · `src/equipo.ts` vida del equipo · `src/muebles.ts`, `src/personaje.ts`, `src/escena.ts` dibujo en 3D · `src/vivo.ts` conexión local · `src/main.ts` interfaz.
