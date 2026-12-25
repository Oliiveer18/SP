# La 13 · Santa Palma

Para continuar el proyecto, empieza por [TRASPASO.md](TRASPASO.md).

Abre **Arsenal.html** para ver la colección en 3D, **Jugar.html** para jugar sin servidor o **Reparto.html** para comparar personajes y vestuario. El probador es independiente del inventario de la partida. El navegador guarda los datos localmente. El HTML y el servidor local pueden usar partidas distintas.

| Acción | Teclado | Mando con distribución estándar |
|---|---|---|
| Moverse y correr | Flechas o WASD y Mayús | Stick izquierdo y ✕ |
| Mirar sin cambiar de rumbo | K + flechas | Stick derecho |
| Golpe rápido o cargado | Pulsar o mantener espacio | Pulsar o mantener R1 |
| Guardia y esquiva | C y Q | L1 y círculo |
| Registrar y usar caja | E | Cuadrado |
| Equipo | I | Triángulo |
| Seleccionar y confirmar | Arriba, abajo y Entrar | Cruceta y ✕ |
| Cerrar menú | Esc | Círculo |
| Puños, KX-45, VÝPER-9 | Z, X, B o V para cambiar | Derecha en la cruceta |
| Apuntar y disparar | K y J | L2 y R2 |
| FPS | F | |
| Barrio, taller, cancha, jugar | 1, 2, 3, 4 | |

En el duelo, suelta la dirección de mirada para encarar a Darío automáticamente. Si esquivas sin moverte, Nico retrocede. Cuando caiga Darío, mantén la interacción cerca de él, escoge una pieza y vuelve a la caja del Taller Sur. Una derrota arriesga una pieza equipada, el 30 % del efectivo y el botín pendiente.

## Desarrollo

Desde esta carpeta con Python 3, Node y npm, instala las dependencias con `npm ci` si faltan. Ejecuta `npm run build` para regenerar los tres HTML y `npm test` para probar marcha, pertenencias y filtrado de sombras. Con `npm start` abre [el barrio](http://127.0.0.1:8751/barrio.html).

- **estudio** contiene las fuentes del modelo y la marcha. **modelo13.py** adapta el modelo al reparto.
- **barrio.js**, **partida.js**, **gestos.js** y **patrimonio.mjs** controlan la escena, el duelo, las poses y las pertenencias.
- SP incluye **recursos/banco.json**, el audio procesado. El paquete original es opcional. **sonidos.py** recorta y nivela las 40 muestras usadas. **mezcla.js** las reproduce por eventos. Los impactos son una combinación de efectos del pack.
- **archivo** conserva prototipos y versiones anteriores. El ZIP de animaciones FBX no se utiliza en la compilación.
- **dist** contiene las páginas para el servidor. La interfaz de partida se edita en **hud.html**.


## Combate a distancia

Las dos armas ficticias se prueban desde el selector y comparten una barra de energía que se recupera al dejar de disparar. La KX-45 responde a cada pulsación. La VÝPER-9 permite mantener pulsado. El rival de esta prueba es Darío. Las armas de prueba no se incluyen en el botín.

Si el navegador muestra **Activar audio**, pulsa ese botón para iniciar Web Audio. El indicador verde bajo el botón responde al nivel de salida del mezclador. El pack se lee únicamente al compilar. El juego incluye el banco seleccionado para funcionar sin conexión.

## Visor del arsenal

Pulsa las miniaturas o las flechas izquierda y derecha para cambiar de modelo. Arrastra para girar y usa la rueda o los botones de zoom para acercarte. La vista Personaje incluye el reparto completo, movimiento, pausa y detalle. El visor no modifica el inventario ni la partida. También está disponible en [el servidor local](http://127.0.0.1:8751/arsenal.html).

En Personaje, el selector distingue las posturas Natural, Alerta y Combate de las acciones puntuales. Prueba las tres con el mismo personaje, modelo y movimiento. En partida la postura cambia automáticamente con el contexto del duelo o la huida. Consulta el [orden de desarrollo](ROADMAP.md).

**16 de diciembre de 2026 · Arsenal.** Natural conserva la marcha aprobada. Alerta, Combate y Apuntar tienen poses distintas. El visor y el barrio comparten efectos de caída, rebote y reposo con audio de contacto. El visor permite repetir la recarga. En partida se inicia automáticamente cuando un intento de disparo encuentra energía insuficiente. Pendientes la valoración visual, la escucha en el Mac y la medición Retina.


## Practica.html · sin guardado
Flechas o WASD para caminar, Mayús para correr y G para cambiar de postura. Apunta al cursor manteniendo K o clic derecho, disparo con J o clic izquierdo, R para recargar, V para cambiar y N para reiniciar.
En móvil horizontal arrastra a la izquierda de la pantalla para moverte. Alarga el gesto para correr o toca para agacharte. En la mitad derecha mantén para apuntar y suelta para disparar. Desliza abajo para recargar o arriba para cambiar.
En mando estándar usa R3 para la postura, L2 y R2 para las acciones, cuadrado para recargar fuera de interacciones y Options para reiniciar.

En partida y práctica, M o L3 alterna la cámara urbana y la original. La rueda ajusta el zoom.

### Ciudad en bloques

Abre la práctica con `?mapa=ciudad`. Añade `&nico` para cambiar de personaje, `&fps` para ver la fluidez o `&prueba` para la prueba automática. Toca el minimapa para abrir el mapa y viajar a cualquier sitio. Con mando, cruceta arriba abre el mapa, izquierda y derecha eligen, ✕ viaja y ○ cierra. Necesita servidor: no funciona abriendo el archivo directamente.

En la ciudad hay encargos: ve al paquete, mantén **E**, **□** o el botón de la pantalla para cogerlo, y llévalo al Taller Sur. El minimapa marca el paquete en amarillo, el taller en verde y a Darío en rojo cuando te persigue.
