# La 13 · Santa Palma (Dominion)

**23 de diciembre de 2026 · Fase 4.2 pendiente de aprobación.** La última petición visual fue corregir la sensación de varias capas entre espalda, mangas y axilas. El cambio está hecho para Nico y Oli en el taller. No hay aprobación todavía. No reiniciar el diseño ni sustituir la partida.

## Primeros cinco minutos

1. Trabajar en la raíz del repositorio `Oliiveer18/SP`, rama `main`. Revisar `git status -sb` y los cambios locales antes de actualizar. Leer «Dónde retomar» en [ROADMAP.md](ROADMAP.md). Las entradas anteriores son historial.
2. En una instalación nueva ejecutar `npm ci`. Con dependencias instaladas, ejecutar `npm run retomar` y mantener vivo el proceso. Usar sus enlaces, aunque haya otra copia de la web abierta. El título debe ser «Tejidos · La 13» y la etiqueta derecha «02 Sisa».
3. Mostrar primero [Nico de espaldas](http://127.0.0.1:8754/tejidos.html?nico) y luego [Oli](http://127.0.0.1:8754/tejidos.html). Ambos lados llevan el mismo tejido y la piel aprobada hasta 3.3. La única diferencia buscada es el ajuste de la sisa. La propuesta de piel Volumen sigue provisional y se ve aparte en `piel.html`.
4. Comprobar en ambos reposo, marcha, carrera y giro, desde espalda, torso y perfil, con ambas luces. Revisar huecos, capas, hombros cuadrados y bordes oscuros. En Oli revisar también el paso de la cinta bajo la capucha. Mostrar el resultado real y hablar en español, breve y directo.
5. Si hay observaciones, ajustar la sisa y repetir la revisión en ambos. Si el usuario aprueba, conservar 02 como referencia e iniciar 4.3, oro y joyería. Revisar siempre al otro personaje, aunque solo se mencione uno.

## Qué cambió y dónde

- [Generador](estudio/tejidos.py) crea dos copias y aplica [tejidos](estudio/tejidos.js) a ambas. Solo la derecha usa [coser](estudio/sisa.js). El código abre los paneles laterales y ancla las mangas al torso. Nico separa los brazos 0,078 unidades por lado.
- En `sisa.js`, `FONDO` fija la altura de la axila, `meterCinta` guarda la cinta de Oli bajo la capucha y `recogerPiel` reduce la piel tapada del hombro. Las pruebas no detectan esos tres fallos. Revisarlos de cerca con el brazo atrás.
- Tras recompilar, ejecutar `node estudio/prueba-tejidos.mjs` y `node estudio/prueba-sisa.mjs`. Esta última mide la separación en cuatro uniones durante 180 fotogramas por personaje. No comprueba intersecciones visuales ni agarres. Si cambia la topología, revisar los anillos y los pesos de huesos antes de ajustar los umbrales.
- Antes de integrar, verificar que las manos siguen en contacto con KX-45 y VÝPER-9 al apuntar, disparar, agacharse y recargar. Comparar marcha y carrera con cambios de dirección. Mantener el coste por fotograma y la resolución de referencia.

## Orden acordado

| Etapa | Estado y criterio |
| --- | --- |
| 1 · Ropa | Corte y ajustes aprobados. Conservar separación brazo y torso, capucha sobre la cinta y conexión completa con la riñonera. |
| 2 · Rostros | Identidad, labios, ojos, nariz, cejas y cuello aprobados. Mantener los rasgos distintos, las manos y muñecas continuas. |
| 3 · Pelo | Aprobado hasta 3.3. Degradado de sien y nuca integrado. Oli conserva durag, pelo castaño oscuro, trenzas bicolor sin gomas y sin dilataciones. |
| 4 · Materiales | 4.1 piel provisional. Seguir con 4.2 ropa, 4.3 oro y cadena, 4.4 cristales, 4.5 tatuajes. Revisar la piel junto al conjunto antes de fijarla. |
| 5 · Animación | Personalidad propia en reposo, marcha, gestos y transiciones. Preservar Nico caminando KX-45 Natural a 1×. Comprobar apuntado, disparo, recarga, agachado, giros y cambios de velocidad. |
| Integración | Unificar la construcción de los personajes del visor y la partida respetando huesos, equipo y controles. Comparar uno por uno antes de sustituir la versión jugable. |
| Juego | Tras validar ambos, retomar el plan de juego del roadmap. Priorizar combate y pruebas reales antes de ampliar catálogo, mundo y sistemas. |

## Mapa técnico

- El taller es independiente. `estudio/piel-fase4.py` regenera la cadena pareja → ropa → rostros → trenzas → pelo → piel. El primer material está en `piel-fase4.js`, el segundo en `piel-volumen.js`. Los módulos *-fundido.js y los HTML comparativos son resultados. Editar las fuentes y generadores, que dependen de coincidencias de texto.
- `estudio/ropa.py`, `algodon.js`, `confeccion.js`, `capucha.js`, `correa.js` y `bolsillo.js` controlan ropa. El visor de ropa antiguo muestra un estado anterior a los rasgos aprobados.
- `estudio/web/tatuajes/` contiene fuentes. Libertad lleva corona, manos cubriendo los ojos, sangre entre los dedos y fajo cilíndrico atado en la mano. Nico lleva Pantera. En SP se usa el diseño vectorial, sin referencias fotográficas.
- Partida y práctica se ensamblan con `barrio-build.py`, `modelo13.py`, `oli-build.py` y `barrio.js`. La práctica abre con Oli y acepta `?nico` y `?fps`. El barrio mantiene a Nico. El visor de materiales no modifica estos actores.
- `npm run verificar` compila y ejecuta las pruebas. `npm start` sirve [práctica](http://127.0.0.1:8751/practica.html) y [arsenal](http://127.0.0.1:8751/arsenal.html). Las pruebas de material simulan canvas y las de mando simulan entradas. Abrir además en WebGL real.
- Validar en Mac Retina a igual resolución y calidad, Windows y móvil horizontal de referencia iPhone 14 Pro. Probar ratón, teclado, gestos y DualSense físico. Medir tiempos de fotograma y FPS reales, sin confundir coste de CPU de una pose con FPS.
- Actualizar este documento y el roadmap después de cada aprobación. SP es público. Revisar los archivos antes de subirlos. Excluir originales, capturas, rutas privadas, credenciales y cachés. No reemplazar el juego por una prueba de taller.

## Validación y límites

El 23 de diciembre se instaló una copia limpia de la base ca7de97 con Node 24.16.0, npm 11.13.0 y Python 3.14.5. Pasaron los ocho módulos de juego, el mando simulado y las tres comprobaciones de piel, tejidos y sisas. El HTML de práctica reconstruido coincidió byte a byte con index.html. También se probó el nuevo comando de reanudación y se verificó la entrega de HTML y JS para ambos enlaces locales.

La última revisión visual en el navegador fue el 22 de diciembre. Las pruebas de escritorio no sustituyen la revisión visual ni las mediciones en iPhone 14 Pro, Mac Retina, Windows y DualSense físico. Quedan pendientes estas comprobaciones y la integración del taller en partida.

## Mensaje para continuar

> Retoma La 13 en SP. Lee TRASPASO.md y «Dónde retomar» de ROADMAP.md. Arranca el taller con npm run retomar y enséñame la fase 4.2 desde atrás, primero Nico y luego Oli. Revisa ambos personajes en movimiento. Espera mi valoración antes de pasar al oro.
