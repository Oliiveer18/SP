# La 13 · Santa Palma

Prototipo web 3D en Three.js. [Jugar la práctica](https://raw.githack.com/Oliiveer18/SP/main/index.html) · [Controles](LEEME.md) · [Continuar el desarrollo](TRASPASO.md) · [Plan de juego](ROADMAP.md)

**Fase 4.2 · Pendiente de decisión sobre las axilas.** La última revisión está en el taller. La práctica sigue separada. Ver [el punto exacto y los criterios de revisión](TRASPASO.md).

## Retomar el taller

Desde la raíz de SP, con Node.js 22 o 24, npm y Python 3 disponible como `python3`, ejecutar `npm ci` en la primera instalación. Después basta un comando.

```sh
npm run retomar
```

El comando reconstruye los comparadores y muestra dos enlaces locales para [Nico](http://127.0.0.1:8754/tejidos.html?nico) y [Oli](http://127.0.0.1:8754/tejidos.html). Si el puerto 8754 está ocupado, usar los enlaces que imprime la terminal. Comparar **01 Antes** y **02 Sisa** desde la espalda. Ctrl+C cierra el servidor.

## Comprobar el juego

- `npm run verificar` reconstruye juego y taller y ejecuta las pruebas.
- `npm start` sirve la [práctica](http://127.0.0.1:8751/practica.html) y el [arsenal](http://127.0.0.1:8751/arsenal.html) una vez compilados.
- `index.html` abre la práctica autónoma sin instalar dependencias. El taller requiere servidor.
- `npm run estudio` sirve el taller ya compilado en 8753. No usarlo para reconstruir.

## Publicación

`npm run publicar:local` genera `dist/sp/index.html` sin enviar nada a GitHub. Revisar antes de copiar a la raíz pública como `index.html`. La copia de desarrollo incluye solo el banco de audio procesado del juego y arte de tinta vectorial. Los originales permanecen fuera del repositorio. Los HTML de dist usados como plantillas y los dibujos de estudio/web/tatuajes son fuentes necesarias.
