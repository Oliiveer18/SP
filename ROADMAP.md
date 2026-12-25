# La 13 · Santa Palma — Roadmap de Dominion

**Revisión del 23 de diciembre de 2026** · Proyecto web jugable en local · [Controles y ejecución](LEEME.md)

## Dónde retomar

**25 dic · Plan oficial aprobado: [JUEGO.md](JUEGO.md).** Ciudad en bloques lista con `?mapa=ciudad`, preparada para crecer unas 50 veces. Probar siempre en el iPhone del usuario, no en su Mac: `?mapa=ciudad&prueba` recorre la ciudad sola con Oli y Nico y da un informe. Siguiente paso: La 13 terminada con la vuelta corta. Darío pesa 262.000 triángulos y Oli 141.000: candidatos a aligerar.

**25 dic · Primera medida de la ciudad en el iPhone del usuario** (iOS 18.7, 724x375 @3, Oli / Nico, en FPS): Esquina 33 / 32 · Disparar 32 / 33 · La 13 39 / 40 · Neón Sur 43 / 42 · Centro 42 / 42 · El Puerto 46 / 46 · Las Colinas 46 / 47. Sin tirones de más de 50 ms. Incluso la zona más vacía queda lejos de 60, así que aligerar solo a Darío no basta. Desglose en la esquina con Oli, 2172x993, 25,8 ms por imagen, 409 piezas y 980.000 triángulos: píxeles 10,8 ms, Oli 4,7, escenario 3,3, vecinos 2,0, mapa de sombras 1,9, Darío 1,3, ciudad 0,5. Oli se dibujó a 1125x2304 con la pantalla en horizontal: corregido comprobando el tamaño del lienzo en cada imagen, por confirmar en el iPhone.

**25 dic · Pantalla completa y primer recorte, sin comprobar en dispositivo.** El usuario vio que el juego no llenaba la pantalla: faltaba `viewport-fit=cover` y solo se usaban 724 de 812 puntos. El lienzo toma ahora su medida real con un `ResizeObserver`. Al hombro no se conserva la imagen anterior ni se mezcla con la página, y no se dibuja a quien queda fuera de cuadro junto con su sombra. `?mapa=ciudad&prueba=detalle` mide ahora también Las Colinas y separa luz, sombras, brasero y cielo.

**25 dic · Desglose a pantalla completa (2436x1125) y recortes, a la espera de una única prueba final.** Esquina 30,6 ms y Las Colinas 22,0 ms por imagen. En Las Colinas: Oli 8,0 ms, ciudad 5,4, sombras 4,4, cielo 2,1, brasero 1,1. La pantalla completa queda confirmada por la medida de 812x375. Recortes, solo con la cámara al hombro y sin bajar la resolución:

- `aligerar.js` prepara en segundo plano mallas ligeras del jugador y de Darío. Desviación máxima de 1 mm, menos de un píxel a la distancia de juego; de cerca vuelve la malla completa. Oli pasa de 138.000 a 82.000 triángulos y Nico de 248.000 a 132.000; en la sombra, 17.000 y 25.000. No mueve vértices ni cambia materiales.
- `lucesJustas` no calcula luces que llegan a cero. `pcfNativo` usa 5 muestras en vez de 9 lejos del borde de una sombra. El cielo se dibuja al final.

No visto en navegador: el usuario comprueba en su iPhone con `?mapa=ciudad&prueba`. Acordado con él: si no se llega a 60, explicar qué habría que sacrificar en vez de pedir más pruebas.

**25 dic · Resultado final en iPhone:** 33 FPS en la esquina, 41 en La 13, 43 en Neón Sur y Centro, 45 en El Puerto y 47 en Las Colinas, casi igual que antes. El usuario decide no sacrificar nada: **la calidad visual no se baja nunca**. No pedir más pruebas de rendimiento por ahora. Siguiente vía sin pérdida: luz de los edificios calculada de antemano al terminar La 13.

**25 dic · Vuelta corta jugable** en `?mapa=ciudad`, descrita en [JUEGO.md](JUEGO.md). Comprobada con una simulación, no en pantalla.

**25 dic · Primera prueba del usuario:** Darío no moría, revivía y perseguía sin parar. Causa: al registrarlo pasaba a un estado de persecución eterna e invulnerable que además se guardaba. Corregido, junto con la puntería táctil y la recarga. Reglas en [JUEGO.md](JUEGO.md). Falta que el usuario lo confirme.

**24 dic · Prueba en iPhone pendiente de resultado.** Nico y Oli integrados y con la luz del barrio. El usuario prioriza el rendimiento en su móvil, no en su Mac, y no quiere resolución automática. Abrir la práctica con `?prueba`: juega sola con ambos y muestra un informe para copiar. Con esos datos decidir la siguiente optimización.

## Historial del taller

**Primer resultado en el iPhone del usuario, 25 dic.** 724 × 375 @3, 2172 × 1125. Oli: andar 34,4 FPS, correr 35,5, disparar 33,1. Nico: quieto 35,8, andar 32,6, correr 36,2, disparar 31,9. p95 de 33 a 36 ms, sin tirones. Quieto rinde igual que corriendo aunque redibuja menos píxeles: indicio de que el freno es la cantidad de piezas y triángulos, por confirmar con `?prueba=detalle`, que quita una cosa cada vez. En el encuadre de Oli hay 391 piezas y 930 mil triángulos por imagen, contando sombras. El fotograma de 2143 ms era el primer dibujo tras cargar: ahora queda bajo la pantalla de carga.

**Luz de los personajes en la calle.** El usuario veía a Oli más iluminado que al resto. Con el mismo gris para todos, en sombra recibía 2,6 veces más luz que Darío y los vecinos (0,187 frente a 0,072). `luzDeCalle` en `personajes.js` quita la luz difusa del taller a tela, piel y pelo, y hace que el borde de la tela dependa de la luz recibida. Metales y cristales conservan sus reflejos. Ahora 0,079 en Oli y 0,080 en Nico frente a 0,073. La sombra de contacto es la misma que la de los vecinos. El taller no cambia.

**Cámara al hombro, prueba jugable · 25 dic · pendiente de aprobación.** El usuario quiere una cámara como GTA 5 o Fortnite y cita ROB RUN como referencia de juego (robos, bandas, territorio, sede y riesgo de perderlo todo). Se abre con `?camara=hombro` en la práctica, combinable con `?nico`, `?fps` y `?prueba`. La cámara isométrica sigue siendo la predeterminada y no cambia. `camara-hombro.js` contiene cámara, mira, controles táctiles, ratón y mando, y cielo de atardecer. `prueba-hombro.mjs` comprueba paredes y mira. Mando al hombro: L3 corre hasta parar, apuntar o agacharse, ○ agacha, ✕ esquiva y △ cambia de arma. La cámara isométrica conserva ✕ correr, ○ esquivar y R3 agacharse. El usuario la ve «bastante bien». Falta: aprobar la cámara, construir la otra acera y los extremos de la calle, optimizar con la cámara definitiva, y medir en iPhone, Windows y mando físico.

**Prueba automática.** `medicion.js` se activa con `?prueba` en la práctica. Quieto, andar, correr y disparar, primero Oli y luego Nico, a resolución completa. FPS medios, p95, peor fotograma, tirones de más de 50 ms y coste por imagen forzada, que es un máximo porque espera a la gráfica. No envía datos.

**Rendimiento del barrio · Diagnóstico, 24 dic.** Mac con Intel Iris Plus 645, imagen completa forzada a 2800 × 1720, 41 ms. Fondo vacío 9, escenario 17, Nico u Oli 5, Darío 3,6, sombras 3,3, coches 1. Solo se pintan 1,7 capas por píxel: el límite es la cantidad de píxeles. Probado y descartado por no ganar nada: reordenar lotes, ordenar triángulos, pase previo de profundidad (8 ms peor) y limitar la luz del taller a su alcance. Con menos resolución: 90 % ahorra 5 ms, 80 % 8,6, 75 % 10,8 y 65 % 14,5. Ese Mac dibuja a 2880 × 1800 y su pantalla tiene 2560 × 1600, así que el 90 % aún cubre todos los píxeles físicos. La escala la decide el usuario. No se ha cambiado nada en el juego.

**Integración.** `personajes.js` monta a cada personaje con todos sus acabados, carácter y ajustes de equipo. Uno nuevo necesita su modelo, una línea ahí y otra en `estudio/ajustes.js`. `estudio/personajes.py` genera los modelos de partida desde los mismos del taller y añade marcha lateral, agachado y velocidad. La luz ambiental del taller solo llega a los personajes, al 30 % y al 50 % en metal y cristal, para no lavarlos sobre la luz del barrio. `transicion.js` enlaza las posturas al sacar, guardar, cambiar o golpear: el mayor salto de un hueso al cambiar pasó de 97° a 16° por fotograma. Darío y los vecinos no cambian.

**Integración · Medidas en este Mac.** Fotograma completo forzado a 2800 px: 45,4 a 46,7 ms en Nico, 45,7 a 45,7 ms en Oli. FPS en juego: 23-26 antes, 22-26 ahora con Oli y 21-25 con Nico. Dibujar la V roja en la CPU evita un bloqueo de más de un segundo al cargar a Oli, y los materiales se compilan juntos antes del primer fotograma. Sin medir: iPhone 14 Pro, Windows y mando físico. Arsenal y Reparto conservan los modelos anteriores.

**5.2 · Segunda revisión, alerta y mirilla.** Aprobada el 23 de diciembre. El usuario no veía identidad en Alerta ni que miraran por la mira. Alerta es ahora una guardia a dos manos, con rodillas flexionadas y barrido de ojos, cabeza y torso. Nico, guardia baja. Oli, guardia alta. Al apuntar, el cañón y la cabeza van paralelos y la línea de la mirilla pasa por el ojo, también agachados y corriendo. Ambas piezas estrenan mirilla abierta. Datos en `mira` y `guardia` de `estudio/ajustes.js`.

**5.2 · Movimientos con equipo.** Aprobado el 23 de diciembre. Los nuevos Nico y Oli usan el mismo sistema de brazos, recarga y casquillos que el Arsenal. `estudio/equipo.js` guarda en `ajustes` lo propio de cada uno: sitio para la mejilla, punto de apoyo de la mano derecha, bultos como el bolso y color de la funda. Un personaje nuevo solo añade su línea. Sin esos datos, la partida actual no cambia. La KX-45 ya no atraviesa el bolso de Oli al volver de la recarga y la culata de la VÝPER-9 sale de la cara de ambos. La marcha de Nico con la KX-45 es idéntica. Sacar, guardar y cambiar no están en esta comparativa.

**5.1 · Carácter en reposo y marcha.** Aprobada el 23 de diciembre. Nico y Oli compartían el mismo movimiento. `estudio/caracter.js` suma una capa sobre la marcha común. Nico, base ancha, vigila la calle, mira el reloj y suelta el cuello. Su marcha aprobada no cambia, lo comprueba la prueba. Oli carga el peso en una pierna, tararea con la cabeza solo tras 12 segundos quieto, porque al usuario no le pareció profesional que siguiera al frenar, se coloca las gafas con la mano tatuada y camina con vaivén. Ya no mira un reloj que no lleva. Ambos asientan el cuerpo al frenar. Los pies se recalculan y no patinan. `actor.m.caracter=0` lo apaga para apuntar o pelear. Falta integrarlo en la partida.

**4.1 · Piel.** Aprobada el 23 de diciembre. El usuario no notó diferencia en las dos propuestas de `piel-volumen.js`. Pidió algo más realista y pulido, sutil pero notable, y que no complique los personajes futuros. `estudio/piel-viva.js` es un acabado único para todos. Un mapa de poros de 512 px generado al arrancar, proyectado por tres lados, y zonas de brillo, rubor y pliegue calculadas a partir de la curvatura del modelo. No hay texturas por personaje y las formas no cambian. Se probó con más brillo y parecía sudor. En un primer plano en Mac cuesta entre un 15 y un 20 % más por fotograma. Falta medir en móvil y, si hace falta, simplificar los poros a distancia.

**4.5 · Tatuajes.** Aprobados el 23 de diciembre. Por corrección del usuario, el tatuaje de Oli va en el brazo derecho. La manga corta pasa a ese lado y la larga al izquierdo. `estudio/tatuajes.js` aplica un solo dibujo por personaje. El método anterior mezclaba Libertad con su copia en espejo y emborronaba el fajo. La Pantera de Nico faltaba en las comparativas de pelo, piel, tejidos, oro y cristales, y vuelve a estar. La Pantera aprobada no cambia. Por indicación del usuario, el fajo enrollado ocupa todo el dorso hasta los nudillos, lleva la pirámide con el ojo, y los billetes del centro llevan goma elástica. A partir de sus fotos, que no están en SP, la mano suma capas curvas de papel, grabado de billete y remates curvos en gris sombreado que nacen unidos al fajo y se afilan sobre los nudillos, y la estatua envuelve un 14 % más de brazo. En el lado izquierdo frontal del cuello lleva una V roja dentro de un círculo que chorrea (`v-roja.js`). Falta medir en móvil.

**4.4 · Cristales.** Aprobados el 23 de diciembre. `estudio/cristales.js` cambia las lentes de Oli, el cristal del reloj y la gema de la medalla de Nico, sin pasadas de transmisión. Las lentes siguen en su plano para no tapar el brillo de los ojos. La gema conserva el rombo. Falta medir en móvil.

**4.3 · Oro.** Aprobado el 23 de diciembre. `estudio/oro.js` cambia el metal de ambos con reflejos que dependen de la luz ambiental. En Nico, eslabones más gruesos con el mismo recorrido y medalla biselada con borde de perlas. En Oli solo cambia el material de gafas, cordones y bolso. Falta medir en móvil.

**4.2 · Segunda revisión de sisas.** Aprobada el 23 de diciembre. Fondo de la axila más alto en Nico y Oli, porque la manga asomaba tras el puño con el brazo atrás. Cinta de Oli recogida bajo el rollo de la capucha. Piel oculta del hombro reducida para que no atraviese la manga. Solo cambia el lado 02. Comprobado en WebGL de escritorio en marcha, carrera y giro, con dos luces, desde espalda, torso y perfil. Falta medir en móvil y comprobar agarres al integrar.

**4.2 · Sisas en revisión.** tejidos.html y ?nico abren en Espalda. Ambas versiones usan el tejido nuevo. La derecha sustituye los paneles laterales por mangas con contorno anclado al torso. Nico separa los brazos 0,078 unidades por lado. Comprobar agarres al integrar. Prueba de continuidad en estudio/prueba-sisa.mjs y revisión visual de ambos. Pendiente aprobación. En adelante verificar cada arreglo en los dos personajes.

**4.2 · Tejidos en revisión.** Comparar tejidos.html y tejidos.html?nico. Dos copias de la fase 3.3 con la misma piel. A la derecha, punto de algodón en Oli y sarga en Nico, sombra de contacto y pliegues laterales simulados por material. Revisados en WebGL con dos luces y movimiento. Trama refinada tras detectar cuadrícula. Pendientes aprobación y medición móvil. No se ha modificado la partida. Siguiente fase tras aprobación, oro y cadena.

**22 dic · Continuidad.** Abrir [TRASPASO.md](TRASPASO.md). Siguiente fase 4.2, materiales de ropa sobre los personajes aprobados hasta 3.3. Las dos variantes de piel parecieron casi iguales al usuario. Volumen sigue provisional. Continuar con tejidos, oro, cristales, tatuajes y animación, integrar a los dos en el juego y solo después retomar el resto del plan. SP ahora incluye las fuentes de desarrollo y la práctica en la raíz, sin originales privados. La indicación del 21 de publicar solo el HTML queda sustituida.

## Registro de revisiones anteriores

**Fase 4.1 · Segunda propuesta, Volumen.** La primera apenas se distinguía. estudio/piel-fase4.py ahora importa piel-volumen.js para la derecha. Zonas de rugosidad, tono y sombra calculadas al crear el personaje, difusión aproximada con luz directa y labios satinados. node estudio/prueba-piel.mjs pasa para ambos. Visor WebGL revisado en navegador integrado con ambos personajes, corregido exceso naranja y comprobado de nuevo en estudio y con Nico bajo luz lateral. Pendiente aprobación, prueba móvil y distancia en partida. Sin publicar.

**Fase 4.1 · Piel · 22 de diciembre de 2026.** Aprobada la fase 3.3. Visor local piel.html (Oli) y piel.html?nico. Izquierda aprobada, derecha propuesta. Regenerar con python3 estudio/piel-fase4.py. El módulo piel-fase4.js conserva los efectos de tinta y pelo y separa relieve, tono y rugosidad en una textura de 256 px. El antiguo estudio/piel.js se recuperó del paquete compilado y se verificó igualdad binaria de duo.js y pelo.js. node estudio/prueba-piel.mjs comprueba las instancias, poses y composición de shaders con canvas simulado. Falta revisión WebGL real con ambas luces y prueba en móvil. El navegador integrado agotó el plazo de autorización dos veces. Sin integrar ni publicar. Esperar aprobación antes de ropa.

**Fase 3.3 · 22 de diciembre.** Comparador local pelo.html y ?nico, derecha nueva. estudio/pelo.py integra degradado.js sobre piel en sienes y nuca, cejas.js proyecta las cejas sobre la frente en reposo y se suaviza la nariz con curvas. Trenzas y durag intactos. Revisados ambos perfiles y nuca de Nico. Pendiente comprobar nuca de Oli, gestos y móvil. Esperar aprobación antes de integrar en partida. Sin publicar.

**Fase 3.2 · Pelo.** Trenzas aprobadas. python3 estudio/pelo.py regenera el comparador local pelo.html (Oli) y pelo.html?nico. Degradado más suave de Oli con trenzas intactas. Nico con degradado, rizos mates con mechones secundarios, barba más ligera y bigote afinado. Perfiles revisados en Opera. Valorar el borde angular de la sien de Nico. Pendiente aprobación y pruebas de rendimiento móvil. Sin publicar en SP.

**22 diciembre · Fase 3.1.** Color de Oli aprobado. Generar con python3 estudio/trenzas.py desde raíz. trenzas.html compara el Oli aprobado con oli-trenzas.js (trenzado.js y balanceo.js). Cruces de tres cabos y puntas finas, oscilación amortiguada por longitud. Revisados reposo, giro y carrera en visor local. No hay colisiones físicas ni prueba en iPhone. Pendiente valoración antes de integrar, sin publicar. Próximos pasos de fase 3, degradado y pelo de Nico.

**22 diciembre · Color de Oli.** Identidad y cuellos aprobados. En rostros.html?oli se compara solo el color de iris y cejas sin gafas. Iris marrón más oscuro y cejas castañas algo más claras. Revisado en visor local, pendiente de valoración. Nico intacto. Sin publicar.

**22 diciembre · Identidad y cuello.** Corrección facial previa aprobada y conservada a la izquierda de Oli y Nico. estudio/identidad.py se aplica desde estudio/rostros.py a las variantes nuevas. Mandíbulas, ojos, cejas, nariz y labios diferenciados. Cuello más estrecho en la parte alta, pesos de giro y sombra revisados en la malla continua. Visor local rostros.html?dupla con Oli sin gafas y Nico alineados para comparar. Comprobados de frente y de perfil y vista ?gafas. Falta valoración y prueba de giros amplios en partida. Sin publicar en SP. Después, pelo y trenzas.

**22 diciembre · Corrección facial.** estudio/pulido.py desde rostros.py. Nariz de perfil continuo sin esferas laterales y recorrido del iris limitado y curvo para ambos. Oli sin pecas, rubor ni corte de ceja, mandíbula afinada. Verificado en rostros.html?gafas con Natural y Abajo. Pendiente valoración local. Sin publicar.

**22 diciembre · Fase 2.3.** Segunda pasada aprobada. estudio/rostros.py genera la comparación con la anterior y rostros.html?gafas muestra dos Oli actualizados. Aletas con el mismo tono de piel, fosas suavizadas, ajustes de cejas, mirada, párpados, comisuras y gesto de reposo. Revisados Nico y Gafas en luz de estudio. Pendiente valoración antes de pelo y trenzas. Solo local, sin publicar en SP.

**Fase 2 · Segunda pasada.** Forma de labios aprobada. rostros.html compara labios-v1.js con el tono cálido mate de labios.js y las expresiones progresivas de rostros.py. Revisados Oli y Nico en natural. Opera mostró negro temporalmente al cargar y cambiar de personaje. Pendiente valoración, sin publicar en SP.


**Fase 1 aprobada** · La ropa 02 de ambos es la base visual. **Fase 2 en revisión** · python3 estudio/rostros.py genera estudio/web/rostros.html y ?nico. Labios continuos en estudio/labios.js, gestos en el modelo derecho, original de referencia a la izquierda. Revisados frontal de ambos y sonrisa de Nico. Pendiente aprobación, sin desplegar en SP. La piel se trabaja en fase 4.

**Última prueba de ropa** · ropa.html#tejido compara en Oli el mismo algodón con el corte anterior y el nuevo. 02 reduce mangas hasta un 15 %, abre axilas, ajusta postura y añade bolsillo, pespuntes y remates. Revisado en reposo y carrera. Nico en ropa.html?nico con tejido diferenciado de chaqueta y vaquero. Solo visor, sin publicar en SP. Pendiente valoración visual.

**Prueba de algodón de Oli** en ropa.html#tejido. Ambas variantes comparten corte, hombros, capucha y correa corregida. 02 añade textura de algodón y sombras de contacto. Generar con python3 estudio/ropa.py. Acabado opcional solo en el comparador, pendiente de aprobación. SP sin cambios.

**Taller, revisión posterior a SP.** Capucha de Oli sobre la correa plana, recorrido hasta el enganche lateral y hombros de Nico con pesos progresivos. Revisado en visor local ropa.html?oli#correa de perfil en reposo y carrera. ropa.html#espalda para la vista trasera. Fuentes estudio/capucha.js, correa.js y ropa.py. Pendiente aprobación. Sin publicar estos cambios en SP.

El historial detallado de referencias y prototipos antiguos se conserva fuera de SP.

## Historial de práctica

### Práctica Mac · entrega 1 de 4
Practica.html y dist/practica.html se generan con barrio-build.py. Sin guardado, flechas o WASD, clic mantenido sobre suelo, Mayús para correr, G o botón para agacharse, K + flechas para orientar. La pelvis baja antes de resolver los pies. Copia previa en archivo/antes-practica. Verificados en navegador G, flecha izquierda, botón y clic sostenido. Compilación y pruebas correctas. Pendientes mando físico, continuidad fina y medición Retina. Conservar Nico Natural a 1×.
Próxima entrega 2, encuentro de entrenamiento y reinicio con acciones manuales. Entrega 3, naturalidad y apoyos. Entrega 4, cámara, mando, sonido y rendimiento. El traspaso siguiente es histórico.

### Traspaso al siguiente chat · 16 de diciembre de 2026

Trabaja en `.`. Proyecto web Three.js de identidad urbana propia, personajes por código, control DualSense, prioridad a la nitidez y fluidez en Mac. El usuario está conforme con la base y pide cambios prudentes. Las referencias creativas figuran más abajo en «Referencias de intención». Dominion es parte de la evolución del proyecto.

**Última entrega.** Se adaptó el enfoque del proyecto propio Costa Muerta a las proporciones de Nico, conservando el balanceo y la geometría. `secuencia-brazos.js` comparte las poses clave entre `visor.js` y `arsenal.js`. `pose-visor.js` coordina ambos brazos en el torso, `brazo-ik.js` resuelve las articulaciones y `espacio-corporal.js` comprueba la ropa. La funda y los efectos están en `funda.js` y `restos.js`. La referencia anterior se puede abrir en `archivo/brazos-base-16dic/Arsenal.html`. La carpeta conserva la base de comparación del brazo, no una copia completa del proyecto.

**Verificado.** Compilación y siete pruebas correctas. En el visor se inspeccionó a Nico con KX-45 y VÝPER-9 al caminar y correr, especialmente al 30 %, 60 % y 80 % del gesto. Se corrigió un cruce de dedos durante el ajuste. Los volúmenes de prueba son aproximados. La mediana de CPU en Node pasó de 8,22 a 7,55 µs por pose en una ejecución local. Los FPS reales en pantalla completa siguen pendientes.

**Revisión de marcha · 16 dic.** En dist/revision-marcha.html y con ?kx se revisaron 12 capturas por recorrido del barrio con teclado simulado y almacenamiento aislado. Sin deformaciones evidentes en brazos al girar, acelerar o frenar. La proximidad de peatones oculta parte del giro. Los dedos y la continuidad entre capturas requieren revisión de cerca. Siete pruebas superadas. Sin cambios en animaciones.

**Siguiente paso.** Revisar manos de cerca en movimiento continuo, comprobar rendimiento Retina a igual resolución y contrastar con el visor. Validar los demás perfiles antes de ampliar catálogo. Conservar la aprobación artística como pendiente. Consultar el resto del roadmap según la tarea.

**Ejecución.** Desde la carpeta del proyecto usar `npm start` si hace falta. Visor en http://127.0.0.1:8751/arsenal.html y barrio en http://127.0.0.1:8751/barrio.html. Tras editar fuentes, ejecutar `npm run build` y `npm test`. Comparar CPU con `node medir-brazos.mjs`. Los HTML autónomos de la raíz se regeneran al compilar.


La referencia aprobada es **Nico caminando con la KX-45 en Natural a 1×**. Conservar su diseño, la muñeca relajada y el balanceo continuo. La mayor parte de la partida transcurre con equipo visible. La prioridad es que moverse por Santa Palma resulte satisfactorio incluso sin enfrentamientos. Usar el Arsenal como estudio único de animaciones. No abrir otro visor.

| Prioridad vigente | Trabajo | Criterio de aceptación |
|---|---|---|
| 1 · Movimiento con equipo · en revisión | KX-45 y VÝPER-9. Natural, Alerta y Combate, reposo, marcha, carrera, giro, retroceso y cambios de postura. | Comparar a los cuatro perfiles a 1× y a cámara lenta. Validar a Nico en partida. Sin tirones, arrastre, cruces ni pérdida de contacto. |
| 2 · Respuesta audiovisual | Coordinar reacciones, audio, cámara, vibración y recuperación. | El jugador comprende la intensidad del evento sin depender del HUD. Validar con DualSense físico. |
| 3 · Arsenal | Aprobar el acabado de los dos modelos y la paridad de visor y partida antes de ampliar el catálogo. | Cada incorporación supera la misma comparación de silueta, materiales, postura, sonido y coste. |
| 4 · Inteligencia artificial | Diferenciar a Darío, mejorar decisiones, recorridos y respuestas de vecinos. | Variar el comportamiento de forma legible sin atravesar el entorno. |
| 5 · Pertenencias y economía | Integrar el equipamiento en el riesgo, la pérdida y la recuperación. Cerrar la vuelta al taller y después probar el robo en vivo. | Vuelta de unos dos minutos. Probar dos clientes, una pieza y un propietario al reconectar. Las dos piezas de prueba siguen fuera del botín. |
| 6 · Cuerpo a cuerpo complementario | Conservar el duelo y pulir estilos, caídas, reacciones y recuperación. | Resultado legible, controles completos y transición fluida desde las demás actividades. |

**Estados implementados el 16 de diciembre de 2026.** Natural mantiene la marcha aprobada. Alerta añade atención a la calle, postura recogida y mirada móvil, con el objeto bajo. Combate añade tensión y contrapeso al movimiento. El visor separa posturas y acciones. En partida, con equipo visible, el duelo y la huida activan Alerta. La interacción directa tiene prioridad y al desaparecer la tensión se recupera Natural. Validación artística pendiente.

**En paralelo.** Mantener el taller, la ciudad y el reparto en revisión. Definir desde ahora la propiedad en servidor. Medir tiempos de fotograma en el mismo Mac a igual calidad, cámara y resolución en cada entrega. Ampliar mapa y aforo tras validar la esquina, la economía y el rendimiento. Los bloques técnicos de abajo conservan su numeración histórica para consulta. El orden de ejecución es el de esta tabla.

**Cómo leerlo.** [x] indica una función localizada en el código o una prueba superada. [~] indica implementación parcial o validación pendiente. [ ] indica trabajo pendiente o sin evidencia suficiente. Una idea propuesta sigue siendo opcional hasta que se apruebe. Una prueba automática no equivale a aprobación visual.

**Alcance de la auditoría.** Historial disponible de «Proponer juego visual para Mac», incluidas las correcciones durante las tareas, propuesta de diez puntos adjunta, roadmap anterior, LEEME, fuentes, compiladores y pruebas locales. No se ha identificado otro hilo independiente con el texto original del roadmap. Se conserva el contenido de sus siete fases. Las rutas de código que siguen son relativas a esta carpeta.

**Visión.** Juego urbano de acción y estrategia, individual con IA y a futuro compartido. Salir de casa, explorar, ganar o disputar objetos, elegir cuánto arriesgar, volver, guardar, vender y mejorar el patrimonio. Empezar sin influencia y construir una organización propia. Libertad de elección sin campaña lineal obligatoria. Priorizar una calle memorable, controles inmediatos, identidad adulta y buen rendimiento antes de ampliar el mapa.

## Bloque técnico 1 · Motor de movimiento corporal y combate
**Código** · `estudio/main.js`, `paso-barrio.mjs`, `gestos.js`, `partida.js`, `pose-visor.js` y `espacio-corporal.js`. Hay ciclos de apoyo, anticipación, pasos, giros, fatiga y combinaciones de tres tiempos. Los perfiles cambian ritmo y forma. Faltan estilos de combate completos. Verificar mando real y latencia. Mantener orientación independiente como en la referencia propia Costa Muerta.


- [x] Rotación de cadera, torso y hombros
- [x] Transferencia de peso entre las piernas
- [x] Apoyo firme de los pies
- [x] Movimiento secundario de cabeza, manos y accesorios
- [~] Recuperación natural después de cada movimiento
- [~] Transiciones fluidas entre caminar, correr, combatir y detenerse
- [x] Posturas según cansancio y salud
- [~] Personalidad corporal propia de Nico (ágil, descarado, rápido, relajado, provocador) y de Darío (atlético, decidido, movimientos amplios, competitivo, concentrado)
- [x] Controles de mando y teclado definidos (ver tabla en LEEME)
  - Stick izq. movimiento · stick der. mirar · R1 golpe rápido / mantener cargado · L1 guardia · ○ esquiva · ✕ correr · □ registrar · △ equipo
- [x] Duelo contra Darío: encara a Darío al soltar la mirada; esquivar sin moverse hace retroceder a Nico
- [x] Combinaciones de animaciones, resistencia y tiempos de recuperación distintos

## Bloque técnico 2 · Impactos, reacciones, caídas y recuperación
**Código** · `gestos.js` calcula la pausa según intensidad y reutiliza 14 partículas. `barrio.js` aplica pausa y sacudida. Hay vibración condicional, reacción general y caída interpolada. Quedan la lectura por zona, el contacto con el suelo, diferentes finales, sudor y recuperación con peso propio. La cadena y el bajo de la chaqueta tienen movimiento secundario en `estudio/main.js`.


- [~] Hitstop de 35–65 ms
- [x] Sacudida de cámara direccional muy sutil
- [~] Reacción corporal localizada y pérdida de equilibrio
- [x] Sonido en varias capas sincronizadas con el impacto
- [~] Vibración del mando según intensidad
- [~] Partículas: gotas de sudor y polvo
- [~] Inercia de cadenas y ropa
- [~] Caída híbrida (procedural + física simplificada): pérdida progresiva de equilibrio, flexión de rodillas, brazos y cabeza, contacto con el suelo, posiciones finales distintas
- [~] Respiración y pequeños movimientos mientras está incapacitado
- [~] Animación de levantarse
- Criterio de diseño: sin destellos exagerados, estrellas ni efectos infantiles; contundente, físico y creíble.

## Bloque técnico 3 · Sonido y respuesta del mando
**Código** · `mezcla.js` separa combate, pasos, armas, barrio e interfaz. Hay panorámica y atenuación por desplazamiento horizontal, variación de tono, volumen por evento y selección sin repetir en grupos. El banco viaja incluido y se convierte al primer uso. Hay límites de voces, sin prioridad completa. Faltan mezcla espacial por distancia real, voces, respiración, telas, accesorios, tráfico, conversaciones, taller y música adaptativa. Usar el ZIP local corregido, sin recurrir al repositorio KK ni al primer pack enviado. Revisar cobertura del resto del banco antes de incorporar más muestras.


- [x] Motor de sonido con Web Audio por eventos (`mezcla.js`)
- [x] 40 muestras del pack recortadas y niveladas (`sonidos.py`, fuente `recursos/Pack_Sonidos_KK.zip`)
- [x] Banco de audio incluido en el juego para funcionar sin conexión; botón "Activar audio" e indicador de nivel
- [~] Categorías independientes: combate, personajes, entorno, armas, interfaz, música
- [~] Audio espacial estéreo y atenuación por distancia
- [~] Variaciones de tono y volumen
- [x] Selección de muestras sin repetir la anterior
- [ ] Diferencias acústicas interior/exterior
- [~] Prioridad de sonidos importantes
- [~] Carga progresiva para ahorrar memoria
- [ ] Música de ambiente y tensión dinámica
- [ ] **Revisar la licencia del pack antes de una versión comercial en Steam**

## Bloque técnico 4 · Inteligencia artificial
**Código** · `partida.js` tiene estados, guardia, aproximación, pausas aleatorias, pasos laterales, retroceso tras ciertos impactos y persecución del botín. El estado huida corresponde a la salida de Nico. No prueba que Darío decida abandonar. Hay separación básica, límites y obstáculos parciales. `vecinos.js` incluye reacción por proximidad, orientación y cambios de recorrido. Falta validar navegación, diversidad y ausencia de cruces en grupos.


- [~] Darío mantiene distancia mientras observa
- [~] Cambia de posición sin trayectorias perfectas
- [~] Duda ocasionalmente
- [x] Reacciona a lo que hace el jugador
- [~] Retrocede cuando está herido
- [ ] Puede abandonar el enfrentamiento
- [~] Intenta recuperar sus pertenencias
- [~] Evita atravesar personajes y mobiliario
- [~] Vecinos reaccionan: unos se apartan, otros observan, otros se van

## Bloque técnico 5 · Cámara e interfaz
**Código** · `barrio.js` anticipa la marcha, interpola encuadre y zoom, incluye al rival y corrige la vista junto al taller. Falta oclusión general en edificios e interiores. `hud.html` y `partida.js` ya muestran estados y pistas, pero también dinero, selector y ayudas. Separar herramientas de desarrollo de la experiencia comercial. Mantener vistas de barrio, taller, cancha y juego para revisión.


- [~] Cámara dinámica en enfrentamientos, manteniendo la perspectiva isométrica: se aleja, encuadra a ambos, anticipa desplazamientos, evita que los edificios tapen la acción, vuelve a Nico al terminar
- [x] Sin desenfoque de movimiento ni filtros que resten nitidez
- [~] Interfaz de combate limpia: solo salud, resistencia, estado del rival e indicaciones contextuales discretas; sin números de daño flotantes ni barras enormes
- [~] Ir eliminando la apariencia de demostración técnica

## Bloque técnico 6 · Optimización y pruebas de rendimiento

Objetivo: 60 FPS estables, sin prometer la cifra sin medirla en el Mac. Pendiente resolver el rendimiento a pantalla completa (Retina).
**Código** · `rendimiento.js` gestiona sombras, regiones y visibilidad. `barrio.js` agrupa mallas, limita trabajo fuera de vista y muestra FPS con F. Se reutilizan definiciones de personajes, no un único esqueleto compartido en ejecución. Medir tiempos de CPU y GPU, percentiles, memoria y tirones. Vigilar parpadeos de palmeras y nitidez Retina. Sin bajar resolución, sombras, reflejos ni antialiasing a escondidas.

**Mediciones históricas de otra versión**, Intel Iris Plus Graphics 645 según el hilo. Se comunicaron 60 FPS a 982 × 1284, 28–33 a 2560 × 1600 y 23–27 a 2880 × 1800 tras observar caídas cercanas a 18. Repetir en ventana y pantalla completa con tráfico, combate y audio. No son resultados de esta revisión.


- [~] Esqueletos compartidos
- [~] Animaciones procedurales optimizadas
- [~] Física activada bajo demanda
- [x] Reutilización de partículas
- [~] Audio precargado selectivamente
- [x] Agrupación de geometrías
- [~] Actualización por visibilidad
- [~] Medición de tiempos por fotograma

## Bloque técnico 7 · Sistema de armas
**Código** · `arsenal.js`, `visor.js` y `pose-visor.js`. Conservar nombres ficticios serios, siluetas y acabados aprobados, placas Santa Palma, acentos naranja y turquesa. El visor permite modelo aislado o con cuatro personajes, giro, perfil, zoom, detalle, pausa, reinicio, bucle y velocidades 1×, 0,5× y 0,25×. Movimiento y acción se eligen por separado. Natural agrupa el reposo relajado. Alerta vuelve como postura independiente. El objeto queda bajo hasta elegir otra acción.

[~] Hay vistas de apuntar, disparar, recargar, equipar, guardar y cambiar. La recarga visual sustituye al aro luminoso y acompaña al bloqueo por energía insuficiente en partida. Se mantiene la economía de energía. Faltan revisión de las transiciones, paridad con partida, equilibrio, sonido por modelo y validación física del mando. No ampliar la colección antes de aprobar el estándar de ambos modelos.


- [~] Arquitectura modular para objetos equipables: animaciones, modelos y eventos sonoros
- [ ] Armas dentro de la economía y el sistema de pertenencias
- [~] Biblioteca de armas a partir del pack de sonidos
- [x] Dos armas ficticias de prueba (KX-45 y VÝPER-9) con barra de energía compartida, selector y apuntado/disparo (L2/R2 o K/J); no entran en el botín
- [x] Pertenencias: una derrota arriesga una pieza equipada, el 30 % del efectivo y el botín pendiente

## Dirección artística y mundo · requisitos transversales

**Decisiones vigentes.** Santa Palma es una ciudad costera ficticia con influencias de Canarias, Miami y Los Ángeles. Web, Three.js y 3D real con cámara isométrica y lectura de diorama 2.5D. El personaje elegido mezcla C como base y B como influencia menor, aproximadamente 80/20. Mantener la caricatura adulta, la seriedad de barrio y la legibilidad a distancia. Evitar aspecto infantil, genérico, excesivamente limpio, plano o fotográfico. Mostrar siempre la escena que funciona en el motor.

Referencias de intención, sin copiar identidades ni activos. ROB RUN aporta incertidumbre y pertenencias en vivo. Project Zomboid inspira perspectiva, interiores y persistencia. Defilade inspira autonomía y territorio. Clash of Clans aporta sede y progreso. La mezcla 45/30/15/10 fue orientativa. GTA aporta la libertad urbana, Call of Duty la respuesta y nomenclatura, FIFA y Clash Royale la competición accesible. También se exploraron Schedule I, Vice City, Fortnite, Firewatch y Sifu como referencias de legibilidad, ambiente, iluminación y composición. Costa Muerta, proyecto propio en GitHub, orienta el esqueleto por código y los controles independientes.

### Diez criterios de Nico y del armario

Base en `estudio/main.js`, `modelo13.py`, `vestuario.py`, `perfiles.js`, `prendas.js`, `accesorios.js` y `reparto.js`. Los criterios siguientes se revisan juntos en cada alta. No se da por aprobado un personaje solo porque comparte el esqueleto.

1. Rostro con iris, párpados, cejas, nariz integrada, labios, barba degradada, orejas y expresiones.
2. Pelo con volumen, mechones y contorno limpio. Mantener la corrección junto a ambas orejas.
3. Cuerpo entero, cuello, hombros, brazos, muñecas, cadera y piernas proporcionados.
4. Cinco dedos articulados, pulgar, uñas, nudillos, reposo y contacto con cada objeto.
5. Pliegues, costuras, grosores, cuello, cierres, botones, bolsillos y movimiento de prendas.
6. Zapatillas con lengüeta, cordones, paneles, costuras, suela y marca propia.
7. Distinguir piel, pelo, algodón, tejidos, metal, cristal y goma con luz y textura.
8. Respiración, mirada, parpadeos, cambios de peso, zancada sin arrastrar pies, carrera erguida y transiciones.
9. Sombras de contacto, profundidad entre prendas, contorno y separación del fondo.
10. Actitud, asimetrías, gestos y ritmo propios incluso en reposo.

- [x] Comparador con Nico, Rafa del Taller Sur, Darío de la cancha y Vega de Radio 91.3. Hay variaciones de complexión, facciones, pelo, tatuajes, uniformes y accesorios.
- [~] Convertir los perfiles en un armario reutilizable para crear nuevos personajes con combinaciones compatibles de cuerpo, piel, barba, ojos, peinado, gorra, ropa, mochila y joyas. El probador guarda su selección aparte del inventario.
- [ ] Antes de incorporar cada diseño, mostrarlo junto a Nico a cuerpo entero, de frente, perfil y espalda, en reposo, marcha, carrera y primer plano. Comparar después a escala de juego. Igualar la calidad de vecinos y protagonistas sin disparar el coste.
- [~] Evitar cruces de prendas, brazos, manos, muslos, bolsillos y objetos en todo el reparto. La marcha natural de la KX-45 ya usa un arco continuo. Conservar el movimiento aprobado, sin empujar el hombro en cada paso. Probar también accesorios simultáneos, cambios de dirección, cansancio, caídas y combinaciones nuevas.

### Diez criterios de la esquina de La 13

Hay una base jugable en `barrio.js`, `acabados.js`, `detalle.js`, `motores.js` y `vecinos.js`. La revisión visual final de estos diez puntos permanece abierta.

1. Siluetas distintas, proporción ligeramente exagerada, bordes suaves y superficies imperfectas. Naranja quemado, terracota, carbón azulado, verde petróleo, ámbar y marfil sucio.
2. Vehículos con curvas, pasos de rueda, suspensión visual, interior, faros, matrículas, reflejos y variantes modificadas, abandonadas o de lujo.
3. Arquitectura con historia. Ampliaciones, ladrillo, reparaciones, persianas, cortinas, ropa tendida, balcones, toldos, aire acondicionado, cables y tuberías coherentes.
4. Desgaste según uso. Asfalto, rodaduras, baches, bordillos, humedad, óxido, pintura, cristales y arañazos.
5. Símbolo territorial, grafitis de firmas distintas, pegatinas, cartelería, pañuelos, tatuajes y marcas ficticias. Reconocer el barrio sin minimapa.
6. Atardecer, cielo degradado, luz rebotada, sombras de contacto, ventanas cálidas, oclusión precalculada cuando convenga, reflejos y profundidad sin desenfoque excesivo.
7. Palmeras estables, troncos irregulares, hojas secas, hierbas en grietas, arbustos desiguales y viento coherente.
8. Peatones de calidad comparable a Nico, con rutinas, temperamento y reacciones individuales.
9. Cámara con inercia discreta, anticipación, zoom acotado y solución de obstáculos. Revisar también en pantalla completa.
10. Vida cotidiana con ritmos irregulares. Hay ventilador, persiana, televisión, papeles y gato animados. Revisar aparcamiento, tráfico, balón, conversación y pausas para que no se perciban bucles.

**Dos pendientes expresos que no deben perderse**

- [~] Taller Sur. Se ve la persiana y hay actividad ambiental. Verificar profundidad e interior desde varios ángulos. Debe leerse como un taller en uso, con coche a medio reparar, herramientas y trabajo del mecánico con contacto real. Confirmar que Rafa y su versión de calle coinciden. Evitar fondo pintado y manos trabajando en el aire.
- [~] Gato de la azotea. Hay patas animadas, recorrido, frenada y giro periódico en `detalle.js`. Faltan apoyos convincentes, cambios de atención, mirada a la calle, pausas, cola y giros variables. Aplicar el mismo criterio de naturalidad al juego completo.

## Pertenencias, derrota y recuperación

**Ya jugable en local** · `patrimonio.mjs`, `partida.js`, `accesorios.js` y `hud.html`.

- [x] Seis piezas. Cadenas Palma 07 y Estrella del Sur, relojes Meridiano Oro y Marea Acero, anillos Sello de La 13 y Ónix de Palma. Datos de serie local, nombre, categoría, rareza, valor, procedencia, estado, ubicación e historial. Un objeto equipado por categoría. Inicio actual con 800 $ de efectivo y 2.400 $ en banco.
- [x] Duelo con Darío, ventana de registro de 10 s, interacción mantenida de 1,12 s, elección de una pieza, huida con botín provisional y 240 $, persecución y entrega en la caja del Taller Sur. La entrega confirma el historial y acredita el dinero.
- [x] Una derrota local devuelve el botín pendiente, descuenta el 30 % del efectivo redondeado hacia arriba y entrega a Darío como máximo una pieza equipada al azar. Banco y caja quedan a salvo. El reinicio contempla 3 s de protección.
- [~] Se puede volver a encontrar una pieza en poder del rival. Faltan aviso individual con serie y valor, plazo visible de recuperación antes de consolidar, recompensa para otros jugadores y titularidad persistente en servidor. El estado inicial es fijo. Definir desgaste e historial de transferencias sin duplicar bienes.
- [ ] Mantener protegidos básicos, zapatillas, cosméticos desbloqueados, nivel, experiencia, vivienda y compras reales si llegaran a existir. Evitar abuso de principiantes, robos repetidos al reaparecer y ventajas de combate por joyas caras.
- [ ] Riesgo por zona propuesto para validar antes de activarlo. Centro comercial sin accesorios en riesgo, barrio normal uno, enemigo dos, zona extrema todo lo equipado. Avisar antes de entrar. La regla vigente es la del duelo local.
- [ ] Más vías de obtención. Joyerías, tiendas, robos, misiones, eventos, desafíos, colecciones, reputación, bandas y conquistas. Incorporar prendas y zapatillas, exclusivas y trofeos. Dar valor por historia, prestigio y escasez.
- [ ] Objetos físicos con ubicación persistente. Mochila con capacidad y peso, contenedores, muebles, propiedades, maleteros, mercancía y efectivo de ventas. Ejemplos iniciales de colección incluyen teléfono, portátil, diamante, cuadro y maletín. Los precios de las propuestas no están aprobados.

## Multijugador real y economía · pendiente

**Prioridad de producto.** Robar pertenencias a otros jugadores en directo es parte central del concepto. Hoy se juega contra la IA. El servidor HTTP local solo sirve archivos. El guardado del navegador y el HTML sin conexión pueden ser distintos.

- [ ] Mantener modo individual. Para el modo conectado, servidor que valide posición, propiedad, dinero, inventario, viviendas y transferencias. Identificadores únicos, operación indivisible, historial, reconexión y repetición segura de solicitudes.
- [ ] Prueba con dos clientes. Registro en tiempo real susceptible de interrupción, mochila temporal, terceros que disputan el botín, ayuda al incapacitado y depósito definitivo. Probar dos solicitudes simultáneas sobre la misma pieza, desconexión antes y después de guardar y recuperación por su dueño. No pausar la ciudad al abrir un menú.
- [ ] Escalado propuesto de 2 a 4, 8, 16 y eventualmente 24–32 jugadores según pruebas de latencia, carga y FPS. No hay aforo garantizado.
- [ ] Interacciones de proximidad. Conversar, negociar, intercambiar, ofrecer dinero, solicitar objetos, invitar a grupo o vivienda, ayudar, aliarse o traicionar. Chat de proximidad, grupos y comunicación con mando.
- [ ] Trabajos, comercio entre jugadores, tiendas, banco, mercado, compra y venta, negocios, misiones, encargos y eventos. Equilibrar ingresos, costes y rotación de objetos. Explorar policía, búsqueda, detenciones y cárcel jugables.

## Progresión y expansión · propuestas que siguen abiertas

| Sistema | Alcance que se discutió |
|---|---|
| Inicio | Desconocido sin reputación. Habitación alquilada, teléfono, mochila pequeña y bicicleta. Los 500 € eran un ejemplo anterior al saldo actual. |
| Refugio | Habitación, apartamento, casa de barrio, chalet con garaje, ático, mansión y urbanización privada. Muebles, suelos, paredes, luces, cuadros, piscina, garaje, oficina, invitados, trofeos, armario, joyero, expositor de relojes, caja mejorable y almacén. |
| Interiores | Acceso continuo cuando sea viable, tejados ocultables, muebles con objetos, exploración y decoración. Valorar hambre, energía y estados físicos simplificados sin sobrecargar la partida. |
| Vehículos | Bicicleta, scooter, moto, compacto, deportivo, todoterreno, furgoneta y superdeportivo. Conducción arcade con peso, derrape, cámara y daños visuales. Compra, venta, garaje, maletero, color, llantas, interior, altura y matrícula. La flota ambiental no prueba conducción jugable. |
| Bandas | Jugadores y miembros IA. Descubrir, contratar, entrenar, ascender y delegar. Fundador, vicepresidente, capitán, miembro y recluta. Nombre, edad, aspecto, relaciones, experiencia, inteligencia, lealtad, valentía, liderazgo, ambición, conducción, resistencia y negociación. |
| Estrategia | Vista elevada para asignar tareas, presencia territorial, acompañamiento, regreso a sede, eventos y gestión de negocios. Alternar dirección y control personal. Panel táctil y R3 fueron alternativas, sin asignación definitiva. |
| Ciudad autónoma | Facciones que reclutan, compran, pactan, compiten, pierden terreno y sufren crisis. Fronteras, riqueza y presencia visibles en negocios, obras, grafitis, deterioro y coches. Sede y mejoras permanentes, reputación, clasificaciones, rivalidades y temporadas por validar. |
| Teléfono | Navegación, banco, chat, vehículos, inmobiliaria, banda, mercado, clasificación, perfil y fotos, gestión empresarial. Recorrer todo con DualSense. |
| Distritos | Sustituido por el plano de [JUEGO.md](JUEGO.md), que añade Centro. Primero La 13, residencial y cancha. Después El Puerto industrial, Las Colinas con villas y Neón Sur nocturno. Cada zona necesita arquitectura, economía, actividades, riesgo e influencia propios. |
| Publicación | Evaluar versión de escritorio para Steam, compatibilidad Mac y otros destinos elegidos, arranque sin servidor manual, guardado, mando, licencias de audio y recursos, estabilidad y pruebas de distribución. No hay versión de Steam validada. |

## Decisiones anteriores y propuestas sustituidas

- Se exploraron Eclipse, Blacktide, Overdrive, Street Kings, Empire City, Kingdom Rushers y varias versiones de Dominion. Se eligió la escala urbana de Santa Palma. Las preferencias por acción, estrategia, coleccionismo, competición y partidas repetibles siguen guiando el diseño.
- El mapa mundial, naciones, construcción militar, cartas, grandes batallas y estrategia global pertenecen a propuestas anteriores. La tercera persona estuvo descartada hasta el 25 de diciembre de 2026; ahora es la cámara principal para jugar, según [JUEGO.md](JUEGO.md). También se aplazaron cientos de actores, servidores masivos, todos los edificios accesibles, destrucción total, aviación y física completa permanente.
- Godot y Blender se consideraron antes de elegir web y modelos por código. No migrar por defecto. El prototipo de 200 × 200 m con doce edificios, tres interiores, tienda, apartamento, garaje, plaza, playa, dos vehículos y dos jugadores era una estimación. La alternativa de una calle, cinco edificios, dos coches y cuatro jugadores tampoco es un compromiso de alcance.
- Las Palmas, Puerto Azul, Costa Dorada, El Barranco, Downtown, Monte Verde, Zona Industrial y Old Town eran otra propuesta de mapa. Conservar ideas de playa, hoteles, muelles, oficinas, montaña y casco histórico sin duplicar distritos automáticamente.
- La alpha inicial comunicó cinco edificios con interiores, cuatro vehículos aparcados, mochila, rival, minimapa, economía, autoguardado y día/noche. Revisar `main.js` y `archivo/` antes de recuperar funciones. No computarlas como entregadas en `Jugar.html`. Los controles antiguos quedan sustituidos por el LEEME actual.
- Se aceptó prescindir de la partida de pruebas durante el desarrollo. Esa decisión no sustituye el diseño de migración de partidas ni autoriza borrar datos de jugadores futuros.

## Registro y comprobaciones

**16 de diciembre de 2026** · Auditoría inicial. Se sustituyeron las marcas basadas únicamente en el LEEME por estados con referencias al código. Se incorporaron la marcha aprobada, los dos visores, la economía, el mundo y las propuestas pendientes. La auditoría inicial fue documental. La revisión posterior incorporó los tres estados visuales y reordenó las prioridades.

| Entrada | Función y fuentes |
|---|---|
| [Jugar](Jugar.html) | Barrio y duelo. `barrio-build.py` combina escena, reparto, HUD y banco sonoro. |
| [Reparto](Reparto.html) | Comparativa y vestuario. `reparto-build.py`, `reparto.js` y `modelo13.py`. |
| [Arsenal](Arsenal.html) | Comparación de objetos y poses. `visor-build.py`, `visor.js` y `dist/arsenal.html`. |
| Verificación | `npm run build` regenera las tres entradas. `npm start` sirve `dist/`. `npm test` ejecuta las siete suites. Mantener todo bajo una carpeta. |

**Pruebas ejecutadas el 16 de diciembre.** Pasó `npm test`. Marcha y apoyo de pies, pérdida, protección, recuperación, historial, sustitución y 60 entregas, sombras PCF 25/25, 6.480 contactos de muñeca y 57.600 muestras de poses con comprobaciones de separación y continuidad. Las pruebas usan geometrías simplificadas. No cubren todos los vértices, prendas, transiciones ni gestos. No se ha repetido el benchmark del Mac ni una prueba física del mando en esta auditoría.

**Próximas sesiones.** Registrar fecha, cambio, archivo, prueba y limitación. Mantener separados los resultados del visor y de la partida. Conservar las comparativas aprobadas y documentar los descartes. Actualizar este documento antes de abrir otro roadmap.

**16 de diciembre de 2026 · Segunda revisión.** Se amplió la prueba de ropa a 86.400 muestras con Alerta y Combate. Se conservan las mediciones de continuidad de Natural. Quedan la validación en el Mac, la revisión visual por perfil y la respuesta audiovisual.

**16 de diciembre de 2026 · Arsenal.** Natural conserva la marcha aprobada. Alerta, Combate y Apuntar tienen poses distintas. El visor y el barrio comparten efectos de caída, rebote y reposo con audio de contacto. El visor permite repetir la recarga. En partida se inicia automáticamente cuando un intento de disparo encuentra energía insuficiente. Pendientes la valoración visual, la escucha en el Mac y la medición Retina.

**16 de diciembre · Continuidad corporal.** Nico conserva las costuras del pantalón sin los bolsillos exteriores de trabajo. Se redujo el volumen de la funda de cintura. La prueba de gesto muestrea ambos antebrazos a lo largo de la ida y la vuelta en visor y partida, además de la distancia de la mano al objeto. Usa volúmenes aproximados. Sigue pendiente la aprobación visual.

**16 de diciembre · Recarga en movimiento.** Se revisaron KX-45 y Vyper-9 en marcha y carrera en el visor. La funda y el objeto comparten anclaje en la chaqueta. Se ajustaron el arco del brazo y la separación de los dedos. La barra de Recargar permite pausar e inspeccionar el gesto. La prueba de gesto compara volúmenes aproximados de dedos y palmas en cuatro fases de paso. Queda por medir rendimiento Retina en partida.

**16 de diciembre · Funda y caída.** Se añadió una prueba de separación de la mano respecto a la funda y el repuesto al recogerlo. El cargador usado se separa progresivamente antes de caer. La barra del visor reconstruye la caída sin reproducir sonidos al arrastrar. La prueba de efectos comprueba la continuidad de posición al cambiar de malla.

20 dic. referencias/Retrato-ABC.png compara tres conceptos ilustrativos tras revisar ROB RUN. Pendiente elección. Sin cambios en los modelos.
