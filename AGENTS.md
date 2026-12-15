# NOCHE MALA · La Lista Negra

- Toda regla de juego vive en `src/engine/` en funciones puras e inmutables, sin React, DOM, reloj ni azar externo. Cada regla debe tener pruebas en `src/tests/`. Conserva la reproducción a partir de la semilla y las decisiones.
- Diseña primero para móvil. Todo componente de `src/ui/` debe poder usarse con un pulgar desde 360×640 hasta 430×932, también en el navegador interno de TikTok. Usa 100dvh, respeta las áreas seguras, evita el desplazamiento horizontal y centra la vista en escritorio con un ancho máximo de 480 px.
- El juego es 100 % código. Se prohíbe depender de URL externas de imágenes o MP3. Genera el arte con Canvas o SVG procedural y el audio con Web Audio API.
- Antes de terminar cualquier tarea ejecuta `npm test` y `npm run build`. Deben pasar todas las pruebas y la compilación sin errores de TypeScript.
