// Carta del restaurante. Para cargar un precio, escribilo como número: precio: 12500
// propia: true cuando la foto es de un plato servido en La Cantera.
const CARTA = [
  { grupo: 'Para empezar', platos: [
    { nombre: 'Empanadas de carne', detalle: 'Al horno de barro', foto: 'empanadas', precio: null },
    { nombre: 'Focaccia picante', detalle: 'De la casa', foto: 'focaccia', precio: null },
    { nombre: 'Provoleta', detalle: 'A la parrilla', foto: 'parrilla', precio: null },
    { nombre: 'Tortilla de papas', detalle: 'Para compartir', foto: 'tortilla', precio: null },
  ]},
  { grupo: 'Pastas', platos: [
    { nombre: 'Ravioles de osobuco', detalle: 'Hechos a mano', foto: 'ravioles', precio: null },
    { nombre: 'Ñoquis con salsa de carne', detalle: 'Pasta casera', foto: 'noquis', propia: true, precio: null },
    { nombre: 'Lasaña', detalle: 'Casera', foto: 'lasana', precio: null },
  ]},
  { grupo: 'Carnes', platos: [
    { nombre: 'Entraña', detalle: 'A la parrilla', foto: 'entrana', precio: null },
    { nombre: 'Matambre', detalle: 'A la parrilla', foto: 'matambre', precio: null },
    { nombre: 'Milanesa a caballo', detalle: 'Con huevos fritos y papas', foto: 'milanesa', propia: true, precio: null },
  ]},
  { grupo: 'Postre', platos: [
    { nombre: 'Flan casero', detalle: 'Con caramelo', foto: 'flan', propia: true, precio: null },
  ]},
];
