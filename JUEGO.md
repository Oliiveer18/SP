# La 13 · Santa Palma — Plan oficial del juego

**Aprobado por el usuario el 25 de diciembre de 2026.** Este documento manda sobre las propuestas anteriores del [ROADMAP](ROADMAP.md). Es un plan: solo está hecho lo que se indique como hecho.

## De qué va

Oli llega a La 13 sin nombre: una habitación alquilada, un teléfono, una mochila pequeña y una bicicleta. Monta su propia organización hasta que Santa Palma le respeta. No hay misiones lineales obligatorias. **Oli es el protagonista** y Nico es su socio, que le acompaña en los golpes. Los dos siguen siendo jugables y se revisan siempre ambos.

Regla central: **lo que llevas encima se puede perder; lo que guardas está a salvo.**

- **Rafa**, Taller Sur: guarda la caja, arregla coches y vende piezas.
- **Vega**, Radio 91.3: avisa de golpes, rivales y policía. La radio puede llevar la música del usuario.
- **Darío**, cancha: primer rival y quizá primer fichaje.

## Cómo se juega

- **Vuelta corta, unos 2 min:** salir, conseguir algo, volver y guardarlo.
- **Golpe grande, 10–15 min:** preparar, robar, huir y repartir.
- **Largo plazo:** mejorar la casa, fichar gente y ganar calles. El control se ve en grafitis, negocios y coches.
- **Dos cámaras:** al hombro para jugar; la isométrica aprobada para dirigir la banda y ver el territorio.

## Riesgo al caer

Se pierde el botín sin entregar, el 30 % del efectivo encima y piezas puestas según la zona:

| Zona | Carácter | Piezas |
|---|---|---|
| La 13 | Tu barrio | 1 |
| Centro | Comercio, banco y policía. Neutral | Ninguna, salvo durante un golpe |
| El Puerto | Contrabando, enemigo | 2 |
| Neón Sur | Clubes y noche, enemigo | 2 |
| Las Colinas | Mansiones | Todo lo puesto |

## La ciudad

600 × 430 m, con el mar al sur. Se abre con `?mapa=ciudad`. Está en bloques: sirve para decidir distancias y recorridos, no es el acabado. La esquina ya terminada ocupa su sitio real en La 13.

### Preparada para crecer

El plano se divide en **sectores de 150 m, un archivo por sector**. El juego solo tiene cargados los cercanos, 13 como máximo en los ensayos, mida lo que mida el mapa. Ensayado con el plano repetido 49 veces (588 sectores, 4,2 × 3,1 km): mismas mallas y triángulos en una punta que en la otra. Se abre con `?mapa=x49`. Todavía **no** hay contenido para ese tamaño y no se hará hasta comprobar que el juego divierte.

Para ampliar:

1. Añadir calles, zona y lugares en `ciudad/plano.json`. Valen coordenadas negativas: las carreteras ya salen hacia Monte Verde (norte), el Casco (oeste) y la Isla (este).
2. Quitar el edificio de `borde` o la valla que cerraba ese lado.
3. `node ciudad/generar.mjs` y `node prueba-ciudad.mjs`. La prueba comprueba que se llega andando a todos los lugares y que ampliar no cambia los edificios existentes.

Archivos: `ciudad/generar.mjs` convierte el plano en sectores, `ciudad/mundo.js` los carga y resuelve suelo y choques, `ciudad/ciudad.js` los dibuja y contiene minimapa y mapa.

Pendiente para mapas muy grandes: guardar qué ha cambiado en cada sector, y vecinos y tráfico que aparezcan alrededor del jugador.

## Regla de calidad

**La calidad visual no se baja nunca por rendimiento** (decisión del usuario, 25 dic): ni resolución, ni sombras, ni luz, ni materiales. Solo optimizaciones que no se vean.

## La vuelta corta, primera versión

Se juega en `?mapa=ciudad`. Vega avisa de un paquete, Oli va a por él, vuelve al Taller Sur y Rafa lo guarda.

- **Seis sitios** en La 13, Neón Sur, Centro y El Puerto. El pago sube con la distancia, el riesgo de la zona y la racha (hasta +50 %). Llegar dentro del plazo da un 25 % más.
- **Darío** sale a por el paquete en uno de cada dos encargos, nunca en el primero. Se le puede dejar atrás corriendo (a 30 m, o a los 40 s, se rinde), tumbar o registrar. El taller es zona segura.
- **Tumbado no revive a tu lado.** Se queda en el suelo hasta que te alejas 30 m y después deja 90 s de tregua. Registrarlo ya no provoca una persecución. Conserva el daño si lo pierdes de vista.
- Con el dedo o el mando, la mira se acerca sola a Darío y el cargador vacío se recarga solo. Con ratón no hay ayuda.
- **Al caer** se pierde el paquete, el 30 % del efectivo encima y las piezas de la tabla de riesgo según dónde caiga. Lo guardado no se toca y se recuerda al cerrar el juego.
- Con el paquete encima no se puede viajar por el mapa.

Reglas en `encargos.mjs`, pantalla en `ciudad/encargo.js`, sitios y textos en `ciudad/plano.json`. `prueba-vuelta.mjs` juega doce encargos, una derrota y una defensa sin gráficos.

Falta: en qué gastar el dinero, la bolsa a la espalda de Oli, más rivales que Darío y las voces.

## Orden de trabajo

1. **Ciudad en bloques**, recorrible con Oli y Nico. Hecha, pendiente de que el usuario la pruebe en su iPhone.
2. **La 13 terminada con la vuelta corta**, fluida en iPhone. Vuelta corta jugable, pendiente de que el usuario la pruebe. El acabado de La 13 sigue pendiente. Rendimiento medido: 33–47 FPS.
3. Primer golpe grande, con policía y coches.
4. El Puerto, Neón Sur, Centro y Las Colinas, uno a uno, con bandas y casa mejorable.
5. En línea: 2 jugadores robando de verdad, luego 4, 8 y 16.

## Qué cambia respecto al plan anterior

- La cámara al hombro pasa a ser la principal para jugar. Antes estaba descartada.
- Oli sustituye a Nico como protagonista.
- Centro es una zona nueva.
- ROB RUN (Kefir, Steam) queda como referencia de género, no como modelo a copiar.
