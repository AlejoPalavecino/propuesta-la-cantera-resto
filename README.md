# Demo web de La Cantera Restó

Propuesta de Cumbres Digitales. Sitio estático, sin instalación: se abre `index.html` desde un servidor o desde GitHub Pages.

- `carta.js`: platos y precios de la carta.
- `app.js`: fechas, horarios y reserva. La reserva es una simulación; no envía ni guarda datos.
- `estilos.css`: colores y tipografías, al principio del archivo.
- `tools/ilustraciones.mjs`: genera las ilustraciones de `assets/` (`node tools/ilustraciones.mjs`).

## Antes de publicarla como web definitiva

1. Confirmar con el restaurante los horarios, la carta y los precios.
2. Reemplazar el nombre en tipografía por su logo y sumar fotos propias.
3. Conectar las reservas a WhatsApp o a una planilla.
4. Quitar la franja de demo y la etiqueta `noindex` de `index.html`.
