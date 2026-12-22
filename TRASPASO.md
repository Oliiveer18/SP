# La 13 · Santa Palma (Dominion)

**22 diciembre 2026 · Próxima tarea — fase 4.2, materiales de ropa.** El objetivo es terminar el proceso de personajes, incorporar a Oli y Nico a la partida y después continuar el resto del juego. No reiniciar el diseño. Trabajar en español y mostrar cada mejora en el visor antes de pasar a la siguiente.

## Primera sesión tras el traspaso

1. Lee esta página y «Dónde retomar» en [ROADMAP.md](ROADMAP.md). Las entradas antiguas son historial. Consulta [LEEME.md](LEEME.md) para controles.
2. Desde la raíz usa Node 22 o 24, npm y Python 3. Con una copia nueva instala con `npm ci`. Ejecuta `npm run taller` y luego `npm run estudio`. Si ya hay servidor, reutiliza el puerto 8753.
3. Comprueba [Oli](http://127.0.0.1:8753/piel.html) y [Nico](http://127.0.0.1:8753/piel.html?nico). 01 conserva la última base aprobada. 02 es Volumen, provisional. Se percibió poca diferencia en las dos pruebas de piel. Se decidió seguir, sin aprobación definitiva de la piel ni otra ronda ahora.
4. Prepara una comparación de **material del tejido** a media distancia y cuerpo entero. Usa dos copias del mismo personaje actualizado de `estudio/pelo.py`, con idéntica piel, cámara, pose, luz y resolución. Aísla el cambio de algodón de Oli y chaqueta de Nico. Busca trama fina estable, caída, contraste de costuras y sombras de contacto sin bandas negras ni brillo de goma. Revisa frente, perfil, espalda, codos y axilas al caminar y correr. Muestra ambos con luz de estudio y lateral. No sobrescribas la comparativa de piel.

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

## Comprobación del 22 de diciembre

Se reconstruyeron juego y taller en una copia separada, con el banco de audio procesado y sin el archivo fotográfico del tatuaje. Pasaron los ocho módulos de `npm test`, el mando simulado y la comprobación de materiales de ambos personajes. El HTML autónomo reconstruido coincidió byte a byte con la compilación local del juego. En el visor local se revisaron las dos propuestas de piel con luz de estudio y lateral. No se ha medido el rendimiento físico del móvil ni se ha probado el mando físico en esta revisión.

**Mensaje para continuar**

> Retoma La 13 en la fase 4.2. Lee TRASPASO.md y «Dónde retomar» en ROADMAP.md. Continúa con los materiales de ropa de Oli y Nico sobre la base aprobada hasta 3.3. Mantén la piel provisional. Haz una comparativa real en el visor y enséñamela antes de pasar al oro. Quiero terminar las fases, integrar a ambos en la partida y después seguir con el juego.
