"""Sirve solo el taller generado. El navegador lo abre quien está revisando la entrega."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import errno

def main():
    web = Path(__file__).resolve().parent / "web"
    for file in ("piel-completa.html", "piel-completa.js"):
        if not (web / file).is_file():
            raise SystemExit("Falta el taller compilado. Ejecuta npm run taller.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(web))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8754), handler)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    with server:
        url = f"http://127.0.0.1:{server.server_port}/piel-completa.html"
        print(f"Nico  {url}?nico\nOli   {url}\nCtrl+C para cerrar el taller.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
