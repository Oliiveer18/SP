# La 13 · Santa Palma (Dominion)

**24 de diciembre de 2026 · Nico y Oli integrados, con la luz del barrio.** Fases 4 y 5 aprobadas. Pendiente el resultado de la prueba automática en el iPhone del usuario (`?prueba`) y las mediciones en Windows. No reducir la resolución sin su permiso. No reiniciar el diseño.

**En curso, 25 dic.** Cámara al hombro en prueba con `?camara=hombro`, pendiente de aprobación. Estado en [ROADMAP.md](ROADMAP.md). No sustituir la cámara actual sin permiso.

**Plan oficial del juego: [JUEGO.md](JUEGO.md), aprobado el 25 dic.** Oli es el protagonista. Ciudad en bloques con `?mapa=ciudad`. El usuario comprueba en su iPhone, no en el Mac.

## Primeros cinco minutos

1. Trabajar en la raíz del repositorio `Oliiveer18/SP`, rama `main`. Revisar `git status -sb` y los cambios locales antes de actualizar. Leer «Dónde retomar» en [ROADMAP.md](ROADMAP.md). Las entradas anteriores son historial.
2. En una instalación nueva ejecutar `npm ci`. Después `npm run build` y `npm start`. El taller sigue disponible con `npm run retomar`.
3. Mostrar la práctica con [Oli](http://127.0.0.1:8751/practica.html) y con [Nico](http://127.0.0.1:8751/practica.html?nico), y el [barrio](http://127.0.0.1:8751/barrio.html). `?fps` muestra los fotogramas.
4. Revisar marcha, carrera, agachado, alerta, apuntado, disparo, recarga, cambio de pieza, golpes y caída. Mostrar el resultado real y hablar en español, breve y directo.
5. Si hay observaciones, ajustar y repetir en ambos. Si el usuario aprueba, seguir con el rendimiento del barrio y el plan de juego. Revisar siempre al otro personaje, aunque solo se mencione uno.

## Qué cambió y dónde

- [Personajes](personajes.js), `personaje('oli',renderer)`, monta al actor de la partida: tejidos, sisa, oro, cristales, tatuajes, piel, anillos, carácter y [ajustes](estudio/ajustes.js), en ese orden. Cambiar un módulo del taller cambia también la partida. Prueba en `node estudio/prueba-partida.mjs`.
- [Transición](transicion.js) enlaza dos posturas en 0,15 s cuando cambia la pieza visible. La pieza sigue a la mano izquierda. [Mirillas](mirillas.js) se añade a las piezas si el actor tiene `m.mira`.
- `partida.js` decide `m.caracter` (1 natural, 0,35 en alerta, 0 en cualquier acción) y `arsenal.js` pone `m.alerta` y `m.equipado`. El agachado de la partida es `m.duck`, dentro de la marcha. No usar a la vez `m.agachado`, que es el del taller.
- [Equipo](estudio/equipo.js), `equipar(actor,ajustes.oli)`, monta las piezas del Arsenal en un actor del taller. Llamar a `preparar(dt)` antes de `actor.pose` y a `pose(dt)` después. `mira` sitúa el ojo y la mirilla, y `guardia` la postura de Alerta. Prueba en `node estudio/prueba-equipo.mjs [nico|oli]`.
- [Carácter](estudio/caracter.js), `caracter(actor,oli)`, envuelve `actor.pose` y se suma después de la marcha común. La marcha de Nico no se toca. Prueba en `node estudio/prueba-caracter.mjs`.
- [Piel](estudio/piel-viva.js), `piel(root,rubor)`, sirve para cualquier personaje. `rubor` solo retira la mancha original de Nico. En una cabeza nueva, revisar las zonas del rostro. Se aplica la última, después de los tatuajes, y conserva la tinta y el corte de pelo. Prueba en `node estudio/prueba-piel.mjs`.
- [Tatuajes](estudio/tatuajes.js) se aplica después de los cristales. **Oli lleva la estatua y la manga corta en el brazo derecho** (s=-1, `retrato(gafas,brazo)`), Nico la Pantera en el izquierdo. Si dos columnas usan medidas distintas en un shader, darles claves de caché distintas. El fajo de Oli cubre el dorso sin entrar en los dedos, con pirámide y goma; los billetes centrales también llevan goma. Los remates de los nudillos siguen el tatuaje real: unidos al fajo, sombreados y en punta, nunca negro sólido. La V roja del cuello se proyecta sobre la piel en reposo y conserva el material del corte de pelo; su sitio es estrecho, entre mandíbula y capucha. Antes muestra la propuesta previa (`libertad-anterior.js`). Al integrar en la partida, llamar a `tatuajes` en ambos. Prueba en `node estudio/prueba-tatuajes.mjs`.
- [Cristales](estudio/cristales.js) se aplica después del oro. Mantener las lentes en z=0, porque el brillo de los ojos queda justo delante. Prueba en `node estudio/prueba-cristales.mjs`.
- [Oro](estudio/oro.js) se aplica después de tejidos y sisa. [Su generador](estudio/oro.py) crea la comparativa y `node estudio/prueba-oro.mjs` comprueba que las piezas no se desplazan.
- [Generador](estudio/tejidos.py) crea dos copias y aplica [tejidos](estudio/tejidos.js) a ambas. Solo la derecha usa [coser](estudio/sisa.js). El código abre los paneles laterales y ancla las mangas al torso. Nico separa los brazos 0,078 unidades por lado.
- En `sisa.js`, `FONDO` fija la altura de la axila, `meterCinta` guarda la cinta de Oli bajo la capucha y `recogerPiel` reduce la piel tapada del hombro. Las pruebas no detectan esos tres fallos. Revisarlos de cerca con el brazo atrás.
- Tras recompilar, ejecutar `node estudio/prueba-tejidos.mjs` y `node estudio/prueba-sisa.mjs`. Esta última mide la separación en cuatro uniones durante 180 fotogramas por personaje. No comprueba intersecciones visuales ni agarres. Si cambia la topología, revisar los anillos y los pesos de huesos antes de ajustar los umbrales.
- Al tocar movimientos, verificar que las manos siguen en contacto con KX-45 y VÝPER-9 al apuntar, disparar, agacharse y recargar. Comparar marcha y carrera con cambios de dirección. Mantener el coste por fotograma y la resolución de referencia.

## Orden acordado

| Etapa | Estado y criterio |
| --- | --- |
| 1 · Ropa | Corte y ajustes aprobados. Conservar separación brazo y torso, capucha sobre la cinta y conexión completa con la riñonera. |
| 2 · Rostros | Identidad, labios, ojos, nariz, cejas y cuello aprobados. Mantener los rasgos distintos, las manos y muñecas continuas. |
| 3 · Pelo | Aprobado hasta 3.3. Degradado de sien y nuca integrado. Oli conserva durag, pelo castaño oscuro, trenzas bicolor sin gomas y sin dilataciones. |
| 4 · Materiales | Aprobada completa, de 4.1 a 4.5. |
| 5 · Animación | Aprobada. Carácter propio en reposo y marcha, guardia y mirilla. |
| Integración | Hecha en barrio y práctica. Pendiente la valoración del usuario. Arsenal y Reparto conservan los modelos anteriores. |
| Juego | Tras validar ambos, retomar el plan de juego del roadmap. Priorizar combate y pruebas reales antes de ampliar catálogo, mundo y sistemas. |

## Mapa técnico

- El taller es independiente. `estudio/piel-fase4.py` regenera la cadena pareja → ropa → rostros → trenzas → pelo → piel. El primer material está en `piel-fase4.js`, el segundo en `piel-volumen.js`. Los módulos *-fundido.js y los HTML comparativos son resultados. Editar las fuentes y generadores, que dependen de coincidencias de texto.
- `estudio/ropa.py`, `algodon.js`, `confeccion.js`, `capucha.js`, `correa.js` y `bolsillo.js` controlan ropa. El visor de ropa antiguo muestra un estado anterior a los rasgos aprobados.
- `estudio/web/tatuajes/` contiene fuentes. Libertad lleva corona, manos cubriendo los ojos, sangre entre los dedos y fajo cilíndrico atado en la mano. Nico lleva Pantera. En SP se usa el diseño vectorial, sin referencias fotográficas.
- Partida y práctica se ensamblan con `barrio-build.py`, `modelo13.py`, `estudio/personajes.py` y `barrio.js`. La práctica abre con Oli y acepta `?nico` y `?fps`. El barrio mantiene a Nico.
- `npm run verificar` compila y ejecuta las pruebas. `npm start` sirve [práctica](http://127.0.0.1:8751/practica.html) y [arsenal](http://127.0.0.1:8751/arsenal.html). Las pruebas de material simulan canvas y las de mando simulan entradas. Abrir además en WebGL real.
- Validar en Mac Retina a igual resolución y calidad, Windows y móvil horizontal de referencia iPhone 14 Pro. Probar ratón, teclado, gestos y DualSense físico. Medir tiempos de fotograma y FPS reales, sin confundir coste de CPU de una pose con FPS.
- Actualizar este documento y el roadmap después de cada aprobación. SP es público. Revisar los archivos antes de subirlos. Excluir originales, capturas, rutas privadas, credenciales y cachés. No reemplazar el juego por una prueba de taller.

## Validación y límites

El 23 de diciembre se instaló una copia limpia de la base ca7de97 con Node 24.16.0, npm 11.13.0 y Python 3.14.5. Pasaron los ocho módulos de juego, el mando simulado y las tres comprobaciones de piel, tejidos y sisas. El HTML de práctica reconstruido coincidió byte a byte con index.html. También se probó el nuevo comando de reanudación y se verificó la entrega de HTML y JS para ambos enlaces locales.

La última revisión visual fue el 23 de diciembre, con ambos personajes en la partida integrada. Las pruebas de escritorio no sustituyen las mediciones en iPhone 14 Pro, Windows y DualSense físico, que siguen pendientes.

## Mensaje para continuar

> Retoma La 13 en SP. Lee TRASPASO.md y «Dónde retomar» de ROADMAP.md. Nico y Oli ya están en la partida. Enséñame la práctica con ambos y sigue con el siguiente paso.
