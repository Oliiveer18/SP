# La 13 · Santa Palma

Prototipo web 3D en Three.js. [Jugar la práctica](https://raw.githack.com/Oliiveer18/SP/main/index.html) · [Controles](LEEME.md) · [Continuar el desarrollo](TRASPASO.md) · [Plan de juego](ROADMAP.md)

**En revisión — materiales de ropa de Oli y Nico, fase 4.2.** El taller conserva los cambios de personajes pendientes de integrar. La práctica funciona por separado.

## Arranque

Instalar Node.js 22 o 24, npm y Python 3 disponible como `python3`. Desde la raíz ejecutar

```sh
npm ci
npm run verificar
npm run estudio
```

Abrir [Oli](http://127.0.0.1:8753/tejidos.html) o [Nico](http://127.0.0.1:8753/tejidos.html?nico). Para regenerar solo los comparadores usar `npm run taller`. En otra terminal ejecutar `npm start` y abrir [práctica](http://127.0.0.1:8751/practica.html). Para jugar sin instalar, abrir el archivo autónomo `index.html` de SP.

## Publicación

`npm run publicar:local` genera `dist/sp/index.html` sin enviar nada a GitHub. Revisar antes de copiar a la raíz pública como `index.html`. La copia de desarrollo incluye solo el banco de audio procesado del juego y arte de tinta vectorial. Los originales permanecen fuera del repositorio. Los HTML de dist usados como plantillas y los dibujos de estudio/web/tatuajes son fuentes necesarias.
