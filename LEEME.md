# Bureau 0.2.0 (24-12-2026)

Suite que reúne Pliego, Celdas, Láminas, Apuntes y Diario en una PWA para GitHub Pages. Lleva los cinco. Faltan la copia de Bureau y el bloqueo.

- Montar: `python3 herramientas/montar.py` (Python con fontTools). Sale en `publicar/`, que es lo que se sube a GitHub. Todos los archivos van sueltos, sin carpetas, para poder subirlos desde la tablet.
- Cambiar un programa: sustituir `programas/<nombre>.html`, subir `app/version.txt` y montar. Si la versión nueva cambia sus nombres internos, retocar `puentes/<nombre>.js`.
- Anotar también su versión en `programas/versiones.json`. Si es Pliego, cambiar además `codigo-pliego/` (se publica: lo pide la licencia de TinyMCE).
- Lo que se cambia en un programa al montar está en `CAMBIOS` (`montar.py`): Pliego no pide letras a Google y Apuntes no lleva la dirección del artefacto.
- Pruebas: `cd pruebas && for i in 1 2 3 4 5; do python3 b$i.py; done` (Playwright y Chrome).

## Cómo funciona
- `index.html` es la portada. Cada programa se carga en un marco al pedirlo y se queda abierto, por eso volver es inmediato.
- `version.json` lleva la lista de archivos con su huella SHA-256. `instala.js` los baja a una caja propia de esa versión (`bureau-v-<versión>`) y solo cuando están todos apunta la versión en uso en `bureau-estado`. `sw.js` sirve lo apuntado y no decide nada: ninguna actualización entra sola.
- Antes de actualizar guardan todas las ventanas. Si una no puede o no contesta, no se actualiza.
- Cada programa solo puede estar abierto en una ventana (cerrojo `bureau:prog:<nombre>`).
- Puente: `listo`, `guarda` (devuelve '' o el motivo, tras releer lo guardado), `abre(id)`, `abreArchivo`, `tema`, `enfoca`.
- Los almacenes son los de siempre y no chocan: `pliego`, `celdas`, `laminas`, `apuntes`, `diario`, y `bureau:` para la portada. Nunca abrir uno que no existe sin cancelar su creación: quedaría vacío y el programa no arrancaría bien.
- `documentos.js` lee los almacenes sin cargar los programas (Recientes y buscar) y decide qué programa abre cada archivo (`Recibe`).
- Hoy: `puentes/diario.js` da lo del día. Diario se carga por detrás, solo si ya se ha usado. Lo que protege con contraseña no sale nunca.
- Apuntes y Diario pueden estar en dos ventanas (saben juntar los cambios); Pliego, Celdas y Láminas, solo en una.
- Compartir desde otra app: `sw.js` guarda el archivo en `bureau-recibido`, la portada lo abre y lo borra.
- Los archivos pasados a un programa hay que volver a crearlos dentro de su marco (`new File([await f.arrayBuffer()]…)` y leer de ahí): JSZip no reconoce los de fuera.
