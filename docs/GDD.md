# NOCHE MALA · La Lista Negra

Documento de diseño · v0.1 · Sprints 0 y 1

## La fábrica

A medianoche, Santa convierte a los últimos nombres de la Lista Negra en materia prima. Tu ficha acaba de salir de la impresora. Tienes tres carriles en la línea de montaje, un puñado de Azúcar y una campana que pone la maquinaria en marcha. Tu objetivo es subir desde el sótano hasta la oficina de Santa y destruir la lista.

El jugador lee intenciones, decide cuánto daño puede aceptar y ordena las cartas de una mano corta. El primer hechizo puede preparar un estado, el segundo disparar una reacción y el tercero aprovechar el multiplicador. Una partida debe poder leerse y jugarse con un pulgar. La amenaza siempre se anuncia antes de resolverla.

**Jugable en v0.1.** Cuatro encuentros consecutivos del Acto I, tres elecciones de recompensa, cuatro familias, veinte cartas, una maldición y seis reacciones. La victoria actual se alcanza al derrotar al Capataz. Una nueva partida reinicia la vida, el mazo y los encuentros. No hay guardado persistente, progresión entre partidas, ilustraciones finales ni audio.

## Combate de v0.1

El jugador empieza con 40 de vida que conserva entre encuentros. Cada combate reúne su mazo completo, lo baraja y limpia el tablero. Cada turno repone 3 de Azúcar, vuelve a ×1,0 y roba 5 cartas hasta el máximo de 7. La mano sin jugar se conserva. Las unidades continúan en su carril hasta morir. Los hechizos jugados y las unidades caídas van al descarte, que se baraja al necesitar más cartas de las que quedan en el mazo de robo.

Toca una carta y luego un blanco iluminado. Las unidades ocupan espacios propios libres. Los hechizos hostiles eligen al jefe o a una unidad enemiga. Cuerda Oxidada mejora a un aliado. Tocar de nuevo la misma carta cancela la selección. Sin selección, tocar al jefe o una intención abre el detalle del plan.

### Familias

| Familia | Función | Cartas |
| --- | --- | --- |
| Carbón | Brasa y daño rápido | Carbón Vivo, Mecha Corta, Pino Electrocutado, Horno de Leña, Ceniza Exprés |
| Azúcar | Empacho, daño directo y resistencia | Galleta con Dientes, Leche Cortada, Bastón Afilado, Ponche Radioactivo, Turrón Fósil |
| Juguete | Ofrendas de taller y mejoras de ataque | Duende Sindicalizado, Soldadito Sin Cabeza, Cuerda Oxidada, Estrella de Hoja de Lata, Mono de Cuerda |
| Espíritu | Escarcha, daño explosivo y cuerpos frágiles | Fantasma del Aguinaldo, Beso Helado, Reno con Rabia, Luto Blanco, Vela Maldita |

El mazo inicial contiene Carbón Vivo, Mecha Corta, Galleta con Dientes, Leche Cortada, Bastón Afilado, Duende Sindicalizado, Soldadito Sin Cabeza, Estrella de Hoja de Lata, Fantasma del Aguinaldo y Beso Helado. La maldición Hora Extra es injugable, ocupa espacio hasta la campana y va al descarte. No cuenta como familia jugable ni aparece en recompensas.

### Cadena de Noche Mala

Los hechizos se resuelven al pagar su coste. Su cantidad numérica usa el multiplicador anterior a las reacciones que esa misma carta cause. Después se comprueban las condiciones en el orden de la tabla. Las familias pueden jugarse en cualquier orden y no tienen que ser consecutivas. Cada reacción se aplica una vez por turno y las bonificaciones se **suman**. Las cantidades fijas de las reacciones se mantienen sin multiplicar. «Todos los enemigos» incluye al jefe.

| Reacción | Condición | Suma | Efecto |
| --- | --- | ---: | --- |
| Caramelo Fundido | Carbón + Azúcar | +0,75 | Duplica el Empacho y añade 2 Brasa a cada enemigo. |
| Taller Poseído | Juguete + Espíritu | +0,75 | Otorga Frenesí al aliado más a la derecha, o +3 ATQ si ya lo tiene. Roba 1 incluso sin aliados. |
| Choque Térmico | Carbón + Espíritu | +1,00 | Consume toda la Escarcha enemiga. Inflige 4 de daño por carga a su portador. |
| Piñata Tóxica | Azúcar + Juguete | +0,75 | Aplica 3 Empacho a cada enemigo y +2 ATQ a todos los aliados presentes. |
| Villancico Profano | 3 cartas de una familia | +1,50 | Recupera 1 Azúcar inmediatamente. |
| Noche Buena Rota | 3 aliados en mesa y otra reacción activa | +1,00 | Cada aliado da un golpe inmediato al 50 % de su ATQ. |

**Ejemplo de ×4,5.** Con un aliado previo, juega dos Carbones Vivos en los huecos libres y Beso Helado al jefe. Choque Térmico detona dos cargas y Noche Buena Rota encuentra la mesa llena. El contador alcanza ×3,0. Si obtuviste Ceniza Exprés, cuesta cero y completa el trío de Carbón. Villancico Profano sube el contador a ×4,5 y devuelve un punto de Azúcar.

### Tocar campana

1. Atacan los aliados desde izquierda (0) hasta derecha (2). Cada golpe inflige ATQ × multiplicador. Frenesí da dos golpes consecutivos. La unidad opuesta absorbe hasta su vida y el excedente alcanza al jefe. En un carril vacío todo llega al jefe. Los hechizos y las detonaciones son locales y no transmiten excedente.
2. Brasa y Empacho infligen un punto por carga a cada portador. Brasa pierde una carga y Empacho persiste. Los muertos salen antes de actuar.
3. Se resuelve el plan visible de izquierda a derecha. Una ofrenda absorbe todo el golpe enemigo. Si falta, se resta vida al jugador. Eliminar una unidad enemiga cancela su ataque. Los recién invocados esperan al turno siguiente.
4. Escarcha multiplica por 0,5 la potencia de cada golpe afectado y consume una carga por golpe, incluso con Frenesí. El jefe gasta sus cargas en orden de ataque. Siempre se redondea hacia abajo al final del cálculo de cada golpe, también con el medio golpe de Noche Buena Rota.
5. La muerte del jefe corta la respuesta enemiga. Tras los primeros tres combates, el jugador elige una de tres cartas distintas para añadir al mazo. Puede repetir una carta que ya posee. La muerte del jugador termina la partida.

### Acto I · El Sótano de Empaque

| Encuentro | Vida | Patrón y respuesta |
| --- | ---: | --- |
| Duende Empacador Trasnochado | 28 | Empieza con una Caja Trampa central de 2/5. En turnos impares invoca otra en el primer hueco. Golpea por 4 en los huecos restantes. Conviene destruir la caja antes de que actúe. |
| Muñeco de Nieve con Dientes | 36 | Un carril rotativo impone 1 Escarcha y los otros golpean por 5. Recupera hasta 5 de vida si no tenía Brasa justo antes del daño de cierre. Una última carga basta para evitar la cura. |
| Jauría de Renos con Rabia | 44 | Dos renos de 4/6 en los flancos. Si faltan renos, repone uno por turno. Los carriles libres restantes golpean por 6. |
| Capataz Cascabel | 65 | Mezcla Hora Extra en tu mazo al comenzar. Golpea por 5 en cada carril. Por debajo del 50 % de vida entra en fase 2 y el siguiente plan anuncia golpes de 9. Siempre respeta el daño ya anunciado. |

## Horizonte de los siguientes sprints

Las secciones siguientes describen diseño futuro sujeto a pruebas de equilibrio.

### Campaña de tres actos

- **Acto I · El Sótano de Empaque.** La cinta transportadora enseña los carriles, el descarte y las reacciones. El Capataz custodia el ascensor. La versión con mapa ampliará los cuatro encuentros del prototipo con rutas alternativas.
- **Acto II · El Establo de Carne.** Los renos se alimentan de ofrendas descartadas. El jugador debe elegir entre rotar aliados o conservarlos para negar alimento a la manada. El Veterinario Mayor marcará el carril del próximo sacrificio un turno antes.
- **Acto III · La Chimenea Central — Santa Claus Jefe de Planta.** Los hornos consumen espacios de la cinta según un patrón visible. Santa alterna inspecciones que añaden maldiciones con aperturas del horno que dejan libre un carril. Romper su contrato y después la Lista Negra cierra la partida.

### Mapa procedural

Cada acto formará un grafo dirigido por pisos, desde una entrada hasta un jefe común. Cada piso ofrecerá dos o tres destinos y cada nodo tendrá al menos una salida alcanzable hacia el jefe. Se garantizará una ruta con descanso antes del jefe y otra de mayor riesgo con élite. Se evitarán dos élites obligatorias consecutivas. Elegir un nodo cerrará las rutas incompatibles.

Las salas de combate entregarán una elección de tres cartas. Las élites ofrecerán Esferas Reliquia. El taller permitirá mejorar o retirar cartas. En la enfermería habrá que elegir entre sanar y mejorar. Los eventos de Lista Negra propondrán trueques de vida, maldiciones y poder. La semilla raíz generará secuencias independientes para mapa, encuentros y recompensas, de forma que mirar una ruta no altere un robo.

### Esferas Reliquia

Hasta tres objetos pasivos por partida. Una cuarta esfera obligará a sustituir una o rechazarla. Cada disparador tendrá momento explícito, icono, registro y límite de usos. Se resolverán por orden de adquisición sin recursión sobre su propio efecto.

- **Bola de hollín.** Al aplicar Brasa por primera vez en cada combate, extiende una carga a los enemigos adyacentes.
- **Nieve de nómina.** Al perder la primera ofrenda del turno, aplica una Escarcha al jefe.
- **Globo de melaza.** Tras la primera reacción de cada encuentro, roba una carta si queda espacio.

### El Pino de la Malicia

Los **Dientes de Duende** serán la moneda permanente. Se obtendrán por derrotar élites y jefes y completar desafíos, incluso en partidas que terminen en derrota. Se gastarán entre partidas. El árbol desbloqueará opciones para futuras partidas sin cambiar una partida iniciada. Los nodos de cada rama se enumeran por orden de desbloqueo, en grupos de tres. Cada grupo requerirá al menos dos nodos del anterior. Cada estrella exigirá completar la rama asociada.

| Rama | Nodos | Habilidades propuestas |
| --- | ---: | --- |
| Tronco | 6 | 1. Bolsillo roto (reserva de Dientes), 2. Lista doblada (ver ruta), 3. Primer auxilio (descanso), 4. Selección de lote (renovar recompensa), 5. Serrucho (retirar carta), 6. Horquilla (elegir rama inicial). |
| Pirotecnia y Carbón | 9 | 1. Chispa (Brasa inicial), 2. Mechero (carta inicial), 3. Ascuas (propagación), 4. Horno lento (retrasar decaimiento), 5. Leña verde (defensa), 6. Humo negro (debilitar), 7. Mecha doble (segunda ignición), 8. Fundición (mejora de taller), 9. Incendio de planta (remate). |
| Sindicato de Juguetes | 9 | 1. Carné (duende inicial), 2. Casco (vida), 3. Relevo (robo), 4. Convenio (abaratar), 5. Piquete (protección lateral), 6. Paro (cancelar intención), 7. Aguinaldo (Azúcar), 8. Asamblea (premio por mesa llena), 9. Huelga general (Frenesí colectivo). |
| Banquete Tóxico | 9 | 1. Catador (Empacho inicial), 2. Sobras (reciclar), 3. Cubierto (carta inicial), 4. Fermento (carga extra), 5. Sobremesa (sanar), 6. Indigestión (reducir ataque), 7. Repetición (segundo plato), 8. Conserva (retener carta), 9. Última cena (detonación). |
| Estrella Podrida | 3 | 1. Sol negro (mejora de Caramelo Fundido), 2. Juguete eterno (mejora de Taller Poseído), 3. Fruta prohibida (mejora de Piñata Tóxica). |

Total de 36 nodos. Los costes y límites se fijarán con telemetría de pruebas. Antes de añadirlos al motor se probará que una cuenta nueva pueda completar los tres actos.

### Presentación y alcance

El prototipo usa máscaras SVG de baja resolución, fuentes locales y alto contraste. En Sprint 2 se ampliará el arte procedural con Canvas o SVG. El Sprint 5 añadirá síntesis con Web Audio API, activada por interacción. Ninguna función de combate dependerá de imágenes remotas, audio ni tiempo de animación.
