# NOCHE MALA · La Lista Negra

Deckbuilder táctico navideño para navegador móvil. La versión 0.1 permite jugar cuatro combates del Acto I y construir un mazo con tres recompensas.

## Desarrollo

Usa Node.js 22.12 o posterior y npm.

```sh
npm ci
npm run dev
```

- `npm test` ejecuta Vitest una vez, incluida una partida completa con decisiones reproducibles.
- `npm run build` comprueba TypeScript y genera `dist/` con Vite.
- `npm run preview` sirve la compilación local. En Vercel usa el proyecto Vite en la raíz, el comando `npm run build` y la salida `dist/`. El cliente no requiere servidor de aplicación, secretos ni variables de entorno.

## Primera partida

Toca **Carbón Vivo** y un carril inferior. Toca **Bastón Afilado** y el retrato del jefe para activar Caramelo Fundido. Coloca al **Fantasma del Aguinaldo** en otro hueco y toca la campana. El libro explica las reacciones. Toca una intención sin carta seleccionada para ver el plan enemigo.

La apertura usa la semilla de demostración `179786`. En **Menú → Nueva partida** introduce un entero de 32 bits sin signo o deja el campo vacío para generar otro. También puedes abrir `/?seed=179786`. Para repetir una partida hay que tomar las mismas decisiones. Recargar reinicia el combate desde el inicio de la partida indicada por la URL.

## Estructura

- [Motor](src/engine/index.ts) · `newGame(seed)` crea el estado y `transition(state, action)` devuelve el siguiente. Las acciones son `play`, `bell` y `choose`. Una acción ilegal devuelve la misma referencia. `targets` e `intentions` permiten consultar el tablero sin modificarlo.
- [Interfaz](src/ui/App.tsx) · React mantiene la selección, los paneles y los avisos. Las fuentes se empaquetan localmente y el arte del prototipo se construye en SVG.
- [Pruebas](src/tests/combat.test.ts) · Reglas, reacciones, IA, conservación de cartas y recorridos por semilla.

Consulta la [guía de contribución](AGENTS.md) y el [documento de diseño](docs/GDD.md) para los criterios técnicos y el alcance de los próximos sprints.
