# SVG_MEJORAS.md
## Registro de dificultades y mejoras al dibujar SVG animados de ejercicios

Este archivo acumula, ejercicio por ejercicio, qué costó representar bien en el stick figure y qué
quedó pendiente de mejorar. Se completa una entrada cada vez que se crea un SVG nuevo (ver
`BKP/CREO_CLASE.md` §5b) usando el patrón de 5-10 fotogramas de §5a.

El objetivo es que la futura pasada de actualización de los 308 SVG viejos (todavía en el patrón
fijo de 3 frames, ver `BKP/CREO_CLASE.md` §5c) parta de casos concretos y patrones repetidos, en vez
de rehacer el criterio desde cero.

---

## Cómo agregar una entrada

Una entrada por ejercicio nuevo, en orden cronológico (más reciente al final), con este formato:

```
### <Nombre del ejercicio> (`archivo.svg`) — YYYY-MM-DD

- **Frames usados:** N — motivo
- **Dificultad:** qué fue difícil de representar (plano de movimiento, rotación, equipo que tapa
  la figura, orientación, etc.)
- **Mejora pendiente / a revisar:** qué quedó imperfecto o qué probar la próxima vez
```

---

## Entradas

### Half-Kneeling Windmill Rotation and Side Bend (`half-kneeling-windmill-rotation-and-side-bend.svg`) — 2026-09-16

- **Frames usados:** 6 — el movimiento tiene 3 fases claras (rotación de torso, flexión lateral,
  retorno) y no necesita más detalle que eso; con 6 alcanza para leer cada fase sin saturar.
- **Dificultad:** el plano de movimiento es rotacional (torso girando sobre el eje vertical) y
  lateral (side bend) a la vez, algo que un stick figure de frente no puede mostrar con precisión
  real — se resolvió desplazando la posición de hombro/cabeza/brazo en cada frame para sugerir el
  giro y la inclinación, en vez de rotar la figura en 3D. Las piernas (posición de media rodilla)
  se mantienen fijas en los 6 frames porque no cambian durante el movimiento.
- **Mejora pendiente / a revisar:** la lectura del "lado" (derecha vs izquierda) no queda clara
  sólo con el SVG — depende del `coach_notes` de cada `section_exercise` (§6.1 de `CREO_CLASE.md`).
  Si se repite este patrón (windmill, rotaciones con side bend), considerar invertir el dibujo en
  un segundo SVG para el lado contrario en vez de reusar el mismo archivo para ambos lados.
- **Corrección 2026-09-16 (2da pasada):** los desplazamientos de hombro/cabeza entre frames eran
  demasiado chicos (8-10px) y el brazo de apoyo cruzaba el torso; se rehizo con desplazamientos
  mucho más grandes (30-70px) para que cada fotograma se lea claramente distinto.
- **Corrección 2026-09-16 (3ra pasada, bug real de animación):** seguía viéndose mal — "todo el
  recorrido" pintado a la vez y el frame 1 tardando en desaparecer. Causa real: los `@keyframes`
  de los frames 2-6 (copiados tal cual del ejemplo de §5a de `CREO_CLASE.md`) no tenían un punto
  `0%` explícito, así que el navegador arrancaba esos frames desde la opacidad computada normal
  (`1`) en vez de `0`, y recién fundían hacia 0 al llegar a su primer punto declarado — los 6 frames
  quedaban visibles al mismo tiempo al iniciar cada ciclo. Se corrigió agregando `0%{opacity:0}`
  explícito a cada keyframe salvo el del frame 1 (que legítimamente empieza visible).
- **Corrección 2026-09-16 (4ta pasada, hueco entre frame 1 y frame 2):** con el bug anterior ya
  resuelto, seguía viéndose un parpadeo — el tren superior desaparecía una fracción de segundo al
  pasar del frame 1 al frame 2 (sólo se veían las piernas fijas). Causa: el punto donde `sh1` llega
  a 0 (`13.3%`) no coincidía con el punto donde `sh2` empieza a subir de 0 (`16.7%`) — quedaba un
  hueco de 3.3% del ciclo con todo en opacity 0. Se corrigió realineando **todos** los keyframes
  para que el fin del fundido de salida de cada frame sea exactamente el mismo número que el
  inicio del fundido de entrada del siguiente (traspaso continuo, sin hueco ni superposición,
  salvo el empalme intencional frame6→frame1 en el loop). También se corrigió el ejemplo de la
  guía (§5a de `CREO_CLASE.md`), que tenía este mismo desalineamiento. Lección: cualquier SVG
  nuevo con más de 3 frames tiene que revisarse visualmente en el navegador (no alcanza con que el
  XML sea válido) porque estos bugs de timing no se detectan leyendo el código superficialmente —
  conviene verificar a mano que cada punto de "fin de fundido" de un frame sea igual al "inicio de
  fundido" del siguiente antes de dar el SVG por terminado.

### Dumbbell Reverse Lunge (`dumbbell-reverse-lunge.svg`) — 2026-09-19

- **Frames usados:** 6 — de pie, despegue del pie de atrás, apoyo de punta, posición baja, empuje y retorno; cubre las fases del paso atrás sin saturar.
- **Dificultad:** vista lateral con un solo brazo visible por figura (mancuerna en el costado); el paso hacia atrás se sugiere sólo con la posición de pies y rodillas.
- **Mejora pendiente / a revisar:** falta revisarlo visualmente en el navegador (timing de crossfade con solape del 12 % del slot); no distingue entre pierna derecha e izquierda.

### Barbell Inverted Row (`barbell-inverted-row.svg`) — 2026-09-21

- **Frames usados:** 6 — colgado, inicio de retracción escapular, tracción media, pecho a la barra, y las dos fases de descenso; sin frame extra porque el cuerpo es una línea rígida que sólo pivota sobre los talones.
- **Dificultad:** vista lateral; la barra se ve de canto (círculo) y el cuerpo ocupa sólo la mitad inferior del cuadro, quedando espacio vacío arriba. El codo se sugiere doblado hacia atrás/abajo.
- **Mejora pendiente / a revisar:** subir la barra y agrandar la figura para aprovechar el cuadro; revisar visualmente el crossfade en el navegador.

### Dumbbell Farmer Hold (`dumbbell-farmer-hold.svg`) — 2026-09-21

- **Frames usados:** 5 — mancuernas en el piso, media subida, de pie, sostén con hombros atrás y bajada; el ciclo muestra levantar y sostener porque el hold en sí casi no tiene movimiento.
- **Dificultad:** un isométrico no se anima; la "tensión" se sugiere con tres trazos cortos junto a cada mancuerna en el frame de sostén y hombros ligeramente más altos.
- **Mejora pendiente / a revisar:** las alturas de la figura entre frames de bisagra y de pie no coinciden del todo (piernas de largo distinto); revisar visualmente en el navegador.

### Alternating Kettlebell Clean and Press (`alternating-kettlebell-clean-and-press.svg`) — 2026-09-28

- **Frames usados:** 6 — bisagra con la kettlebell entre las piernas, tirón con cadera extendida, rack en el hombro, dip de rodillas, press overhead bloqueado y bajada al rack; el clean y el press son dos movimientos encadenados y con menos frames se perdía la transición por el rack.
- **Dificultad:** vista frontal con un solo brazo cargado; el giro de la kettlebell alrededor de la muñeca y la alternancia de brazo no se pueden mostrar con un stick figure, así que el dibujo siempre usa el brazo derecho y el cambio de lado queda sólo en la descripción del ejercicio.
- **Mejora pendiente / a revisar:** revisar visualmente en el navegador el crossfade entre frames y las alturas de cabeza/cadera (el frame de bisagra y el de pie no tienen el mismo largo de pierna exacto).

### Kettlebell Upright Row (`kettlebell-upright-row.svg`) — 2026-10-03

- **Frames usados:** 6 — kettlebell abajo, a la cadera, al pecho, al mentón con codos altos, y dos de bajada; el recorrido vertical de las manos y la apertura de los codos se leen bien con ese ritmo.
- **Dificultad:** en vista frontal los codos que suben y se abren son lo esencial, pero el stick figure no distingue agarre ni muñecas; la kettlebell se resuelve con un círculo y un asa simple.
- **Mejora pendiente / a revisar:** revisar visualmente en el navegador que codos y manos no se crucen en el frame superior.

### Barbell Deadlift to Knee Height (`barbell-deadlift-to-knee-height.svg`) — 2026-10-03

- **Frames usados:** 5 — piso, subida, altura de rodilla con pausa (marcas de tensión), bajada y vuelta al piso; el ejercicio es corto y la pausa es la parte clave.
- **Dificultad:** de frente no se ve la inclinación del torso ni la posición de hombros sobre la barra, que es lo que se corrige en este ejercicio; sólo se sugiere con la altura de cabeza y cadera.
- **Mejora pendiente / a revisar:** probar una vista lateral para mostrar el ángulo de espalda; revisar en el navegador las alturas de piernas entre frames.

### Bodyweight Bench Dip (`bench-dip.svg`) — 2026-10-04

- **Frames usados:** 6 — arriba con brazos extendidos, dos de bajada, abajo con codos a 90°, y dos de subida (simétricos a los de bajada); la fórmula de §5a de `CREO_CLASE.md` con N=6 (ciclo de 8s). Se generó con un script que interpola la pose entre "arriba" y "abajo", así los frames de subida repiten los de bajada.
- **Dificultad:** vista lateral con la silla detrás de la figura: el brazo que se dobla hacia atrás queda pegado al asiento y al torso, y a escala chica el codo se confunde con la mano. Se resolvió con un círculo oscuro en el codo y la silla en un tono más apagado que la figura. Las piernas flexionadas (rodillas a 90°) evitan que una pierna estirada tape la cadera.
- **Mejora pendiente / a revisar:** viewBox `240x180` (como `bodyweight-push-up.svg`) en vez del `200x230` de la guía, porque el movimiento es horizontal. No se dibuja la variante con piernas extendidas ni con los pies elevados.

### Wall Walk (`wall-walk.svg`) — 2026-10-07

- **Frames usados:** 8 — plancha con pies en la base de la pared, pies suben (cuerpo horizontal), tres posiciones intermedias mientras las manos caminan hacia la pared (cadera sube), vertical con pecho a la pared, y una bajada controlada; ciclo de 10.4s (fórmula §5a). Se generó con un script a partir de (posición de manos, altura de pies) con largo de cuerpo constante, así la figura no se deforma entre frames.
- **Dificultad:** en vista lateral el avance de las manos es lo esencial pero se pierde si los frames no mantienen el largo del cuerpo; cuerpo recto (sin pique de cadera) para simplificar.
- **Mejora pendiente / a revisar:** revisar en el navegador que cabeza y manos no se crucen en los frames casi verticales; no se dibuja la variante con pique de cadera.

### Weighted Lunge (`weighted-lunge.svg`) — 2026-10-07

- **Frames usados:** 6 — de pie, paso largo, bajando, abajo (rodilla trasera cerca del piso), subiendo y empuje de vuelta; ciclo de 7.8s (fórmula §5a). Vista lateral mirando a la derecha (en vez de frontal como el SVG viejo de 3 frames, que no mostraba el paso). Generado con IK de 2 huesos (muslo=pierna=50) a partir de posición de cadera y tobillos.
- **Dificultad:** en vista lateral las dos mancuernas se superponen; se dibuja un solo brazo con una mancuerna (rect). Talón trasero levantado (apoyo en punta) para que se lea la zancada.
- **Mejora pendiente / a revisar:** revisar en el navegador el solapamiento de la rodilla trasera con la línea de suelo en el frame 4; no cubre la variante con paso atrás ni caminando.

### ⚠️ Error de codificación al generar SVG con script (2026-10-07) — Wall Walk y Weighted Lunge

- **Síntoma:** el SVG "no se ve" (imagen rota) aunque el diseño sea correcto.
- **Causa:** el script Python escribía el archivo con `open(path,'w')`; en Windows eso usa cp1252, no UTF-8. Los comentarios con tildes/símbolos (`45°`, `posición`) quedaron como bytes inválidos y el navegador rechaza el XML ("invalid token").
- **Solución:** escribir siempre con `open(path,'w',encoding='utf-8')`. Alternativa: no poner tildes ni `°` en los comentarios del SVG.
- **Verificación obligatoria tras generar un SVG:** `python -c "import xml.dom.minidom as m; m.parse('archivo.svg')"` debe terminar sin error. No dar el SVG por bueno sin esto.

### Barbell Push Press (`barbell-push-press.svg`) — 2026-10-07

- **Frames usados:** 8 — rack frontal, inicio del dip, dip abajo, empuje de piernas, extensión con la barra al mentón, press intermedio, bloqueo arriba y bajada controlada; ciclo de 10.4s (fórmula §5a). Regenera el SVG viejo de 3 frames, que no mostraba el empuje de piernas ni el recorrido de la barra. Generado con script (IK de 2 huesos para piernas y codos) para mantener el largo de los segmentos constante.
- **Dificultad:** en vista frontal la barra cruza la cara en los frames de press; se dibuja detrás de la figura y no tapa la cabeza. Los codos sólo se marcan (círculo) en los frames con brazo doblado.
- **Mejora pendiente / a revisar:** revisar en el navegador el cruce barra/cabeza en los frames 5-6; una vista lateral mostraría mejor el ligero retroceso de la cabeza.

### Squat to Stand (`squat-to-stand.svg`) — 2026-10-07

- **Frames usados:** 6 — de pie, flexión con piernas rectas, bajada en cuclillas, cuclillas abajo con pecho arriba, subida de cadera y de pie; ciclo de 7.8s (fórmula §5a). Vista lateral mirando a la derecha, generada con script (IK de 2 huesos para la pierna).
- **Dificultad:** las manos siempre agarran la punta de los pies, así que el brazo se dibuja recto hasta el pie y el tronco cambia de ángulo entre frames; en la cuclilla profunda la rodilla y el brazo se superponen.
- **Mejora pendiente / a revisar:** revisar en el navegador el solape rodilla/brazo en los frames 3-4 y la altura de cadera en la cuclilla; se dibuja una sola pierna.

### Barbell High Hang Squat Clean (`barbell-high-hang-squat-clean.svg`) — 2026-10-07

- **Frames usados:** 8 — hang alto, carga de cadera, extensión triple, tirón alto con codos arriba, caída bajo la barra, recepción en sentadilla, subida y de pie en rack; ciclo de 10.4s (fórmula §5a). Vista frontal, generada con script (IK de piernas y codos).
- **Dificultad:** en vista frontal no se ve la inclinación del torso ni el rebote de cadera; el cambio de ancho de pies (más abiertos en la recepción) es lo que marca la caída bajo la barra.
- **Mejora pendiente / a revisar:** revisar el crossfade en el navegador; una vista lateral mostraría mejor la extensión de cadera. Sin videos cargados (no se encontró URL de YouTube validable).

### Pasada de actualización 3 → 5-10 frames, clase 07/10/2026 — 2026-10-07

Se reemplazaron 10 SVG viejos de 3 frames (mismos nombres de archivo, así que no hace falta registrar `image_url` de nuevo). Generados con un script (`FK/IK` de 2 huesos para mantener el largo de los segmentos), ciclo `T = 1.3 × N` s (fórmula §5a), XML validado con `minidom`. Se revisó cada frame en una hoja de contactos antes de copiarlos.

- **Barbell Deadlift** (`barbell-deadlift.svg`) — 6 frames: setup, despegue, rodillas, medio muslo, bloqueo, descenso. Vista frontal; los brazos del setup quedan largos (estilizado, igual que el SVG viejo).
- **Barbell Sumo Deadlift High Pull** (`barbell-sumo-deadlift-high-pull.svg`) — 7 frames: setup sumo, despegue, piernas extendiendo, extensión completa, tirón, codos altos, descenso. Postura ancha y agarre cerrado.
- **Barbell Hang Clean** (`barbell-hang-clean.svg`) — 8 frames: hang, carga, triple extensión, tirón alto, caída bajo la barra, recepción en sentadilla, subida y rack.
- **Barbell Squat Clean** (`barbell-squat-clean.svg`) — 8 frames: igual que el hang clean pero desde el piso (setup + primera tracción en vez de hang + carga).
- **Barbell Front Squat** (`barbell-front-squat.svg`) — 6 frames: rack, bajando, paralelo, fondo, subiendo, casi arriba.
- **Band External Rotation** (`band-external-rotation.svg`) — 6 frames (ida y vuelta): el antebrazo rota en el plano horizontal y en vista frontal se acorta al apuntar hacia el espectador (frame 3). La banda se ancla del lado opuesto y cruza detrás del torso.
- **Kettlebell Swing** (`kettlebell-swing.svg`) — 6 frames, ahora en vista lateral (el viejo era frontal y no mostraba la bisagra de cadera). Mejora pendiente: el hike (frame 1) tiene el brazo muy pegado al muslo.
- **Rowing** (`rowing.svg`) — 6 frames del ciclo catch → empuje → apertura → finish → brazos → torso adelante. Se corrigió la orientación: el viejo tenía el mango a la izquierda y los pies a la derecha; ahora la figura mira al volante (a la derecha) y el asiento se mueve con la cadera.
- **Box Jump Over** (`box-jump-over.svg`) — 7 frames: de pie, flexión, despegue, aire sobre la caja, descenso, aterrizaje, de pie. Vista frontal desplazándose de izquierda a derecha.
- **Partner Wall Ball Sit-Up** (`partner-wall-ball-sit-up.svg`) — 6 frames en vista lateral con el piso en `y=210` (el viejo flotaba). Mejora pendiente: el balón queda muy cerca de la cabeza en los frames 3-4; el compañero no se dibuja (el frame 5 muestra el balón lanzado).

### Clase GOAT 10/10/2026 — 7 SVG nuevos (2026-10-10)

Generados con un script (fórmula §5a de `CREO_CLASE.md`, vista lateral salvo el pulldown). **No se revisaron en el navegador**: verificar el crossfade y las poses antes de darlos por buenos.

- **Pigeon Rotation** (`pigeon-rotation.svg`) — 5 frames. Dificultad: la rotación torácica no se ve de costado; se resuelve con el brazo que se abre y sube. Mejora: una vista cenital mostraría mejor la rotación.
- **Banded Lat Pulldown** (`banded-lat-pulldown.svg`) — 6 frames (ida y vuelta). La banda se dibuja como una línea desde el ancla hasta las manos; no se ve la tensión. Mejora: hacerla elástica (curva) en los frames de abajo.
- **Kettlebell Romanian Deadlift** (`kettlebell-romanian-deadlift.svg`) — 6 frames, bisagra de cadera en vista lateral. Mejora: revisar el largo del brazo en el frame 4 (kettlebell a media tibia).
- **Kettlebell Turkish Sit-Up** (`kettlebell-turkish-sit-up.svg`) — 6 frames, acostado. Dificultad: sólo se dibuja una pierna doblada y no se ve el pie de apoyo.
- **Deficit Banded Deadlift** (`deficit-banded-deadlift.svg`) — 6 frames. La plataforma es un rectángulo bajo los pies y la banda son dos líneas de la barra al piso. Mejora: la banda no cambia de largo de forma realista.
- **Dumbbell Back Rack Lunge** (`dumbbell-back-rack-lunge.svg`) — 6 frames, con pausa abajo. En vista lateral las mancuernas quedan sobre el hombro sin distinguir "back rack" de "front rack".
- **Squat Jump to Plate** (`squat-jump-to-plate.svg`) — 7 frames, la figura se desplaza de izquierda a derecha sobre el disco. Mejora: el aire necesita más separación del piso en el frame 4.

### Clase GOAT 12/10/2026 — 3 SVG nuevos (2026-10-12)

Generados con un script (fórmula §5a de `CREO_CLASE.md`), XML validado con `minidom`. **No se revisaron en el navegador**: verificar el crossfade y las poses antes de darlos por buenos.

- **Open the Gate** (`open-the-gate.svg`) — 6 frames, vista frontal con manos en la cadera. Dificultad: la rodilla que sube al frente apunta al espectador y en frontal casi no se ve (frame 2); la apertura hacia el costado sí se lee bien. Mejora: una vista 3/4 mostraría las dos fases (arriba y afuera).
- **Candlestick to Straddle Stretch** (`candlestick-to-straddle-stretch.svg`) — 6 frames, vista lateral: sentado, rodado atrás, vela, rodado adelante, straddle y flexión al frente. Dificultad: de costado no se ve la apertura de piernas del straddle (las dos piernas se superponen). Mejora: dibujar la segunda pierna en otro tono o pasar el último frame a vista frontal.
- **Barbell Cluster** (`barbell-cluster.svg`) — 7 frames, vista frontal (mismo molde que `barbell-squat-clean.svg`): setup, rodillas, triple extensión, recepción en sentadilla, subida, bloqueo overhead y bajada a la cadera. Mejora: falta el frame de bajada desde la cadera al piso; los codos del rack frontal en vista frontal se ven por debajo de la barra.

### Clase GOAT 14/10/2026 — 1 SVG nuevo (2026-10-15)

Generado con un script (fórmula §5a de `CREO_CLASE.md`), XML validado con `minidom` y revisado frame por frame en una hoja de contactos (Edge headless).

- **Thoracic Wall Sweep** (`thoracic-wall-sweep.svg`) — 6 frames, vista frontal con la pared a la izquierda y el recorrido de la mano marcado con un arco punteado: mano en la pared, barrido hacia arriba, overhead, por detrás, apertura completa y regreso. Dificultad: la rotación torácica no se ve de frente; cuando el brazo pasa por detrás de la cabeza se dibuja antes que la cabeza y en un tono más oscuro (`#64748b`) para que se lea "detrás" y no "a través". Mejora: una vista cenital o 3/4 mostraría mejor la apertura del pecho; la estocada (pie adelante) casi no se distingue en frontal.

### Clase GOAT 17/10/2026 — 1 SVG nuevo (2026-10-17)

Generado con un script (fórmula §5a de `CREO_CLASE.md`), XML validado con `minidom` y revisado frame por frame en una hoja de contactos (Edge headless).

- **Clean Drop Drill** (`clean-drop-drill.svg`) — 7 frames, vista frontal (mismo molde que `barbell-hang-clean.svg`): de pie con la barra en la cadera, encogimiento en puntillas con codos altos, pies despegados cayendo bajo la barra, recepción en sentadilla frontal profunda, subida, de pie en rack y bajada a la cadera. Dificultad: lo que define el drill (la barra casi no sube y es el cuerpo el que baja) se lee poco en frontal; se marcó dejando la barra casi a la misma altura en los frames 2 y 3 mientras el cuerpo baja. El giro de codos al rack tampoco se ve de frente (los codos adelante quedan superpuestos con el torso). Mejora: una vista lateral mostraría el giro de codos y el despegue de los pies.

### Clase GOAT 21/10/2026 — 1 SVG nuevo (2026-10-21)

Generado con un script (fórmula §5a de `CREO_CLASE.md`, ángulos de muslo/rodilla calculados por trigonometría alrededor de la cadera) y revisado frame por frame en una hoja de contactos (Edge headless).

- **Leg Swing** (`leg-swing.svg`) — 6 frames, vista lateral mirando a la derecha, con la pierna de apoyo fija en un tono más oscuro y el recorrido del pie marcado con un arco punteado: neutro, balanceo adelante, punto alto adelante, paso por el centro, punto más atrás y regreso. El torso hace una contra-inclinación leve (atrás cuando la pierna sube adelante, adelante cuando va atrás). Dificultad: en vista lateral la mano apoyada en la pared queda fuera del plano, así que se dibujó con las manos en la cadera; la versión lateral (abducción) del leg swing no se puede representar con este mismo SVG. Mejora: agregar el soporte (pared o rack) detrás de la figura sin tapar el recorrido de la pierna.

### Clases GOAT 30/10/2026 y 02/11/2026 — 3 SVG nuevos (2026-11-02)

Generados con un script (fórmula §5a de `CREO_CLASE.md`, posiciones de brazos calculadas por trigonometría) y revisados frame por frame en una hoja de contactos (Edge headless).

- **Kneeling Weighted Shoulder CAR** (`kneeling-weighted-shoulder-car.svg`) — 7 frames, vista lateral en media rodilla con el recorrido del brazo marcado con un círculo punteado; el cuerpo queda fijo y sólo se anima el brazo. Dificultad: la rotación del brazo sobre su eje, que es lo central del CAR, no se ve con un stick figure; en el frame vertical el brazo pasa por encima de la cabeza y se confunde con ella. Mejora: marcar la orientación de la palma, o agregar una vista desde atrás.
- **Dumbbell Around the World** (`dumbbell-around-the-world.svg`) — 7 frames, vista frontal: abajo, subida lateral, cruz, arriba del hombro, overhead y bajada. Dificultad: los hombros se separaron más de lo normal (±16) para que los brazos no atraviesen la cabeza en el frame alto, y los brazos se acortaron para que las mancuernas entren en el viewBox. Mejora: bajar un poco la figura para usar brazos más proporcionados.
- **Banded Pull-Up** (`banded-pull-up.svg`) — 6 frames, vista frontal con la barra y los parantes fijos; la banda (naranja) se acorta al subir. Dificultad: en frontal la banda queda superpuesta con el torso y la pierna de apoyo, y la pierna libre doblada se lee poco. Mejora: una vista 3/4 o lateral separaría la banda del cuerpo; la banda debería verse más tensa abajo que arriba.

### Clase GOAT 09/11/2026 — 2 SVG nuevos (2026-11-09)

Generados con un script (fórmula §5a de `CREO_CLASE.md`), XML validado con `minidom` y revisados frame por frame en una hoja de contactos (Edge headless).

- **Dumbbell Standing Calf Raise** (`dumbbell-standing-calf-raise.svg`) — 6 frames, vista frontal: talones apoyados, subida, puntas de pie, pausa arriba, bajada y casi apoyado. Las mancuernas son dos rectángulos en las manos. Dificultad: en frontal el talón que se despega no se distingue, así que se levanta toda la figura y el pie se dibuja inclinado. Mejora: una vista lateral mostraría mejor el talón, pero las mancuernas quedarían tapadas.
- **Plank Hip Dips** (`plank-hip-dips.svg`) — 6 frames, vista lateral en plancha de antebrazos: neutra, caída de cadera hacia un lado, toque, neutra, caída hacia el otro lado y toque. Un arco naranja punteado marca el sentido de la rotación. Dificultad: la rotación del tronco no se ve de costado; sólo se lee que la cadera baja, y los dos lados se distinguen apenas por el sentido de la flecha y la pierna lejana en gris. Mejora: una vista desde arriba o desde adelante mostraría la rotación real.

### Ejercicios sueltos de máquinas — 4 SVG nuevos (2026-11-11)

Generados con un script (fórmula §5a de `CREO_CLASE.md`, IK de 2 huesos para piernas y brazos) y revisados frame por frame en una hoja de contactos (Edge headless). Todos en vista lateral mirando a la derecha, con el equipo dibujado en gris (`#475569`).

- **Ab Crunch Machine** (`ab-crunch-machine.svg`) — 6 frames: sentado con la espalda apoyada, inicio de la flexión, contracción, contracción máxima, vuelta y casi inicio. El torso se dibuja con dos segmentos para que se vea el enrollado de columna; la palanca con almohadilla gira con el pecho. Dificultad: el movimiento real es una flexión de columna corta y en lateral se lee poco; las manos en los agarres se resolvieron con codo y mano calculados a mano. Mejora: marcar la almohadilla y el eje de giro con otro color, y agregar el tope de pesas que se mueve.
- **Rowing Machine** (`rowing-machine.svg`) — 6 frames: catch, empuje de piernas, torso se abre, final con la manija al pecho, recuperación de brazos y de torso. El asiento corre por el riel y la manija queda unida al volante con una cadena. Dificultad: en el catch las rodillas y el pecho se superponen. Mejora: dibujar la segunda pierna y agregar una flecha con el sentido del movimiento; el volante no gira.
- **Stair Climber** (`stair-climber.svg`) — 6 frames: los pedales suben y bajan de forma alternada (el pie lejano en un tono más oscuro) con las manos fijas en el pasamanos. Dificultad: en lateral los dos pedales quedan casi en la misma línea y las piernas se cruzan; se desplazaron 18 px para poder distinguirlos. Mejora: marcar con flechas el sentido de cada pedal y mostrar el escalón continuo de la máquina.
- **Smith Machine Bench Press** (`smith-machine-bench-press.svg`) — 6 frames: bloqueo arriba, bajada, barra en el pecho, empuje, casi arriba y bloqueo. Vista lateral: la barra se ve de punta (círculo con el disco) sobre el riel guía. Dificultad: de costado no se ve el ancho del agarre ni la apertura de codos (los codos quedan hacia los pies en el frame inferior); la figura flota 12 px sobre el banco para que se lea el cuerpo apoyado. Mejora: una vista frontal mostraría el agarre y los codos a 45°; agregar los topes de seguridad.

### Clase GOAT 18/11/2026 — 4 SVG nuevos (2026-11-18)

Generados con un script (fórmula §5a de `CREO_CLASE.md`, IK de 2 huesos para piernas y brazos) y revisados frame por frame en una hoja de contactos (Edge headless). Vista lateral mirando a la derecha; el disco va en naranja.

- **Reverse Lunge with Plate Reach** (`reverse-lunge-with-plate-reach.svg`) — 6 frames: de pie con el disco al pecho, paso atrás, fondo, alcance adelante y arriba, subida con el disco en diagonal y de pie con el disco arriba. Dificultad: el disco es un círculo visto de canto y no se distingue el agarre; en el alcance final el brazo casi vertical pasa por delante de la cabeza (se inclinó 22° para despejarla). Mejora: dibujar el disco con perspectiva y alternar la pierna que va atrás.
- **Plate Ground to Overhead** (`plate-ground-to-overhead.svg`) — 7 frames: salida con el disco en el piso, tirón a las rodillas, extensión de cadera, disco al pecho, empuje, bloqueo y bajada con bisagra. Se necesitaron 7 por las tres fases (levantar, cargar al pecho y empujar). Dificultad: el frame de salida exige caderas muy bajas para que los brazos lleguen al piso y la figura se lee compacta. Mejora: marcar con una flecha el camino del disco.
- **Hand Release Push-Up with Overhead Reach** (`hand-release-push-up-with-overhead-reach.svg`) — 7 frames: plancha alta, bajada, pecho al piso, manos sueltas, empuje, y dos de alcance con el brazo lejano (35° y 70°). Dificultad: en vista lateral el despegue de manos casi no se ve, así que se suman dos flechas naranjas sobre las manos; el brazo que alcanza se superpone con la cabeza en el frame alto. Mejora: una vista desde arriba o frontal mostraría la apertura del brazo en Y.
- **Burpee to Plate** (`burpee-to-plate.svg`) — 8 frames: de pie, manos al piso, plancha, pecho al piso, pies a las manos, salto, aterrizaje sobre el disco y extensión. El disco es un rectángulo plano fijo en el piso. Dificultad: el movimiento recorre casi todo el ancho del viewBox (el aterrizaje queda pegado al borde derecho) y la plancha se achicó para que la cabeza no tape el disco. Mejora: acercar el disco y usar una escala menor de figura para ganar margen.


### Clase GOAT 21/11/2026 — 2 SVG nuevos (2026-11-21)

Generados con un script (fórmula §5a de `CREO_CLASE.md`, IK de 2 huesos para piernas y brazos), XML validado con `minidom` y revisados frame por frame en una hoja de contactos (Edge headless).

- **Broad Jump** (`broad-jump.svg`) — 7 frames, vista lateral mirando a la derecha: de pie detrás de la marca, carga con brazos atrás, despegue en extensión, vuelo con rodillas al pecho, aterrizaje amortiguado, stick y de pie en la llegada. Dos marcas naranjas en el piso indican salida y llegada. Dificultad: el desplazamiento horizontal ocupa casi todo el viewBox y con los brazos adelante el aterrizaje se salía por la derecha; hubo que acortar el salto (~95 px). Los brazos se definen por ángulo desde el hombro para que no queden plegados sobre la cabeza. Mejora: una flecha de trayectoria punteada daría la idea de distancia.
- **90/90 Hip Switch with Lift** (`90-90-hip-switch-with-lift.svg`) — 6 frames, vista frontal sentado: 90/90 a la izquierda, lift de la pierna de atrás, rodillas arriba, 90/90 a la derecha, lift del otro lado y vuelta al centro. Una flecha naranja marca la pierna que se despega. Dificultad: en frontal las piernas en 90/90 quedan casi planas sobre el piso y el ángulo de 90° no se lee; la rotación interna del lift sólo se ve como un pie que sube. Mejora: una vista desde arriba o 3/4 mostraría las dos rodillas a 90° y la rotación real de cadera.

### Banded 90/90 Hip Internal Rotation (`banded-90-90-hip-internal-rotation.svg`) — 2026-12-07

- **Frames usados:** 6 — ida, pausa al final y vuelta.
- **Dificultad:** la rotación interna de cadera no se ve de frente; se sugiere moviendo la rodilla hacia adentro y arriba contra la banda.
- **Mejora pendiente / a revisar:** el pie de la pierna que trabaja se desplaza para simular el giro; una vista cenital podría leerse mejor.

### Kettlebell Calf Raise (`kettlebell-calf-raise.svg`) — 2026-12-07

- **Frames usados:** 6 — subida, pausa arriba y bajada.
- **Dificultad:** el recorrido real es corto (14 px), depende de la flecha y del pie inclinado.
- **Mejora pendiente / a revisar:** probar un escalón para exagerar el rango.

### Barbell Lateral Hop (`barbell-lateral-hop.svg`) — 2026-12-07

- **Frames usados:** 6 — ida y vuelta completas (carga, vuelo, aterrizaje).
- **Dificultad:** la barra se dibuja de punta (disco) para que el salto lateral se vea de frente.
- **Mejora pendiente / a revisar:** agregar un fotograma de despegue para suavizar el salto.

### Plate Squat to Overhead Press (`plate-squat-to-overhead-press.svg`) — 2026-12-09

- **Frames usados:** 6 — subida y bajada del disco, con las piernas fijas en sentadilla.
- **Dificultad:** de frente el disco tapa la cabeza en los fotogramas intermedios.
- **Mejora pendiente / a revisar:** una vista lateral mostraría mejor la trayectoria del disco.

### Barbell High Hang Squat Snatch (`barbell-high-hang-squat-snatch.svg`) — 2026-12-09

- **Frames usados:** 8 — cadera, dip, extensión, tirón, caída, recepción, subida y bloqueo.
- **Dificultad:** el agarre ancho es lo único que lo distingue del clean a simple vista.
- **Mejora pendiente / a revisar:** un fotograma del giro de muñecas entre el tirón y la caída.

### Barbell Hang Squat Snatch (`barbell-hang-squat-snatch.svg`) — 2026-12-09

- **Frames usados:** 9 — igual que el high hang, sumando la posición a la altura de las rodillas.
- **Dificultad:** la bisagra de cadera no se aprecia de frente, la barra queda superpuesta a las rodillas.
- **Mejora pendiente / a revisar:** vista lateral.

### Band Single-Arm Diagonal Raise (`band-single-arm-diagonal-raise.svg`) — 2026-12-17

- **Frames usados:** 6 — mano en la cadera opuesta, cruce, altura del hombro, arriba y afuera, y la vuelta.
- **Dificultad:** de frente no se ve la rotación del brazo (el pulgar que gira hacia atrás al subir); la banda sale del pie contrario para que se note que cruza el cuerpo.
- **Mejora pendiente / a revisar:** una vista en 3/4 mostraría mejor la diagonal y la rotación del hombro.

### Plate Front Hold (`plate-front-hold.svg`) — 2026-12-17

- **Frames usados:** 6 — subida, 3 fotogramas de sostén (HOLD / 15 s / 30 s) y bajada.
- **Dificultad:** en un isométrico la figura no se mueve; los textos del contador indican que se sostiene en vez de repetir el mismo fotograma.
- **Mejora pendiente / a revisar:** el disco de canto se ve como un rectángulo; una vista en 3/4 lo mostraría redondo.

### Goblet Squat (`goblet-squat.svg`) — 2026-12-17

- **Frames usados:** 6 — de pie, bajada, media, abajo, subida y de pie.
- **Dificultad:** el ejercicio usaba el SVG de Goblet Squat Hold Press (con el press); se dibujó uno propio, de perfil, con la mancuerna vertical al pecho.
- **Mejora pendiente / a revisar:** los codos entre las rodillas al llegar abajo se aprecian poco de perfil.

### Lote de 324 ejercicios de máquinas, polea y barra (CSV de videos, códigos M* y D*) — 2026-12-17

- **Frames usados:** 6 (8 en los movimientos de varias fases y en el cardio cíclico: cinta, bicicleta, elíptica, ergómetro de brazos, cargada y press, arranque a un brazo, sentadilla con salto).
- **Dificultad:** por la cantidad, no se dibujaron a mano uno por uno: se generaron con un script propio (stick figure con cinemática inversa, vista lateral o frontal) a partir de ~45 patrones de movimiento (press, jalón, remo, curl, extensión de tríceps, sentadilla, prensa, gemelos, aperturas, rotaciones, etc.) con la máquina, la polea o la barra dibujadas. Las aperturas acostadas se ven como un press con brazos rectos (de perfil el brazo abierto queda en escorzo), y los ejercicios de rotación de hombro, laterales y aperturas de pie se hicieron de frente.
- **Mejora pendiente / a revisar:** varias variantes del mismo patrón comparten dibujo (p. ej. agarre prono/supino/neutro, barra recta/soga/manija en V se distinguen sólo por el nombre); la hiperextensión a 45° y las variantes sobre pelota de estabilidad quedaron esquemáticas. Si alguno se usa mucho en clases, conviene rehacerlo a mano.

### Half Kneeling Plate Thoracic Rotation (`half-kneeling-plate-thoracic-rotation.svg`) — 2026-12-18

- **Frames usados:** 8 — 4 por lado (centro con el disco al frente, medio giro, giro máximo hacia la rodilla levantada, vuelta) y un cartel "CAMBIO" al alternar la rodilla de apoyo.
- **Dificultad:** de perfil la rotación sobre el eje vertical no se ve; se sugiere con los hombros que se abren y el disco que se desplaza hacia la rodilla de adelante y se ve más redondo (elipse que se ensancha). El cambio de rodilla de apoyo de perfil es casi idéntico, se distingue sólo por qué pierna queda adelante en color.
- **Mejora pendiente / a revisar:** una vista desde arriba o de frente mostraría mejor el giro del torso y del disco.

### Bent-Over Dumbbell Shoulder Complex (`bent-over-dumbbell-shoulder-complex.svg`) — 2026-12-21

- **Frames usados:** 7 — posición inicial (brazos colgando) intercalada entre cada movimiento: 1 vuelo, 2 arriba (en la línea del torso), 3 kickback; con cartel numerado en cada parte.
- **Dificultad:** de perfil el vuelo posterior (brazos hacia los costados) no se ve: el brazo queda en escorzo y se sugiere sólo con el brazo acortado y la mancuerna a la altura del pecho.
- **Mejora pendiente / a revisar:** una vista de frente o desde arriba para el vuelo; o dibujar las 3 partes en vistas distintas.

### Dead Hang (`dead-hang.svg`) — 2026-12-21

- **Frames usados:** 6 — de pie estirándose a la barra, agarre, 3 fotogramas de sostén (HOLD / 20 s / 40 s) y bajada.
- **Dificultad:** isométrico: igual que en Plate Front Hold, el contador en texto indica que se sostiene. De frente para que se vean los dos brazos y el rack.
- **Mejora pendiente / a revisar:** diferenciar el hang pasivo del activo (hombros hacia abajo) con un fotograma.

### Dumbbell Zottman Curl (`dumbbell-zottman-curl.svg`) — 2026-12-21

- **Frames usados:** 6 — abajo, media subida, arriba, giro, media bajada y abajo.
- **Dificultad:** la rotación de la muñeca (supino → prono) no se ve con un stick figure de perfil; se indica girando la mancuerna 90° (horizontal en la subida, vertical en la bajada) y con carteles PALMAS ARRIBA / GIRO / PALMAS ABAJO.
- **Mejora pendiente / a revisar:** dibujar la mano (palma/dorso) o una vista de frente.

### Barbell Split Jerk (`barbell-split-jerk.svg`) — 2026-12-21

- **Frames usados:** 6 — front rack, dip, drive (barra frente a la cara), recepción en tijera, recuperación y bloqueo con los pies juntos.
- **Dificultad:** con la barra arriba de la cabeza el disco (vista de punta) se superpone con la cabeza; se corrió la barra un poco hacia atrás (sobre la nuca, que es lo correcto) y se achicó el disco. La pierna de atrás y la de adelante tienen el mismo color.
- **Mejora pendiente / a revisar:** colorear distinto la pierna de adelante y la de atrás, y sumar un fotograma del paso de recuperación en dos tiempos (primero el pie de adelante).

### Calentamiento y estiramiento de la clase 22/12/2026 (18 SVG) — 2026-12-22

- **Ejercicios:** standing-ankle-circles, standing-knee-bends, standing-hip-circles, standing-torso-twist-with-arm-swing, elbow-circles, wrist-circles, wrist-circles-with-neck-tilts, american-dumbbell-swing, inchworm-push-up, seated-single-leg-forward-fold, butterfly-stretch, seated-spinal-twist, childs-pose-with-side-reach, thread-the-needle, prone-shoulder-stretch, wrist-flexor-stretch, cross-body-shoulder-stretch, standing-calf-stretch.
- **Frames usados:** 6 cada uno, generados con un script (poses de stick figure).
- **Dificultad:** los círculos articulares se sugieren con una elipse punteada y un cartel de sentido; el estiramiento lateral en postura del niño se dibujó visto desde arriba.
- **Mejora pendiente / a revisar:** prone-shoulder-stretch y seated-spinal-twist son los que menos se entienden en 2D; wrist-circles casi no muestra movimiento.
