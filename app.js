const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...hijos);
  return e;
};
const DIAS = { 6: 'Sábado', 0: 'Domingo' };
const HORAS = {
  6: ['13:00', '13:30', '14:00', '14:30'],
  0: ['12:30', '13:00', '13:30', '14:00', '14:30'],
};
// Reservas inventadas para mostrar la planilla
const EJEMPLO = [
  { hora: '13:00', nombre: 'Reserva de ejemplo A', personas: 4 },
  { hora: '13:30', nombre: 'Reserva de ejemplo B', personas: 2 },
  { hora: '14:00', nombre: 'Reserva de ejemplo C', personas: 6 },
];
const MAX = 12;

// Carta
for (const { grupo, platos } of CARTA) {
  const ul = el('ul');
  for (const p of platos) {
    const texto = el('span', { className: 'plato' }, el('b', { textContent: p.nombre }));
    if (p.detalle) texto.append(el('span', { textContent: p.detalle }));
    const li = el('li', {}, texto);
    if (p.precio) li.append(el('span', { className: 'precio', textContent: '$ ' + p.precio.toLocaleString('es-AR') }));
    ul.append(li);
  }
  $('lista-carta').append(el('div', { className: 'grupo' }, el('h3', { textContent: grupo }), ul));
}

// Próximos cuatro mediodías abiertos
const proximas = () => {
  const lista = [];
  const ahora = new Date();
  const d = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  // Si ya es fin de semana y pasó el mediodía, se empieza por el día siguiente
  if (ahora.getHours() >= 12) d.setDate(d.getDate() + 1);
  while (lista.length < 4) {
    if (d.getDay() in DIAS) lista.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return lista;
};
const FECHAS = proximas();
const fechaCorta = (d) => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
const estado = { fecha: 0, hora: null, personas: 2 };

const opcion = (name, value, checked, hijos, alCambiar) => {
  const input = el('input', { type: 'radio', name, value, checked });
  input.addEventListener('change', alCambiar);
  return el('label', { className: 'opcion' }, input, el('span', {}, ...hijos));
};
function pintarFechas() {
  $('fechas').replaceChildren(...FECHAS.map((d, i) =>
    opcion('fecha', i, i === estado.fecha, [el('b', { textContent: DIAS[d.getDay()] }), el('small', { textContent: fechaCorta(d) })], () => {
      estado.fecha = i;
      pintarHoras();
      pintarBoton();
    })));
}
function pintarHoras() {
  const horas = HORAS[FECHAS[estado.fecha].getDay()];
  if (!horas.includes(estado.hora)) estado.hora = '13:00';
  $('horas').replaceChildren(...horas.map((h) =>
    opcion('hora', h, h === estado.hora, [h], () => { estado.hora = h; pintarBoton(); })));
}
const cuantos = (n) => (n === 1 ? '1 persona' : `${n} personas`);
function pintarBoton() {
  $('personas').textContent = estado.personas;
  $('menos').disabled = estado.personas <= 1;
  $('mas').disabled = estado.personas >= MAX;
}
$('menos').addEventListener('click', () => { estado.personas = Math.max(1, estado.personas - 1); pintarBoton(); });
$('mas').addEventListener('click', () => { estado.personas = Math.min(MAX, estado.personas + 1); pintarBoton(); });

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const irA = (nodo) => nodo.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' });
document.querySelectorAll('[data-dia]').forEach((b) => b.addEventListener('click', () => {
  estado.fecha = FECHAS.findIndex((d) => d.getDay() === Number(b.dataset.dia));
  $('form').hidden = false;
  $('listo').hidden = true;
  pintarFechas();
  pintarHoras();
  irA($('reservar'));
  $('fechas').querySelector('input:checked').focus({ preventScroll: true });
}));

const validar = (id, ok) => {
  $(id).setAttribute('aria-invalid', String(!ok));
  $('e-' + id).hidden = ok;
  return ok;
};
const valido = {
  nombre: () => $('nombre').value.trim().length > 1,
  tel: () => $('tel').value.replace(/\D/g, '').length >= 10,
};
for (const id of ['nombre', 'tel']) $(id).addEventListener('input', () => { if ($(id).getAttribute('aria-invalid') === 'true') validar(id, valido[id]()); });

$('form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const malos = ['nombre', 'tel'].filter((id) => !validar(id, valido[id]()));
  if (malos.length) return $(malos[0]).focus();
  const d = FECHAS[estado.fecha];
  const dia = `${DIAS[d.getDay()].toLowerCase()} ${fechaCorta(d)}`;
  const nombre = $('nombre').value.trim();
  const obs = $('obs').value.trim();
  $('ok-titulo').textContent = `Mesa para ${estado.personas}`;
  $('ok-detalle').textContent = `${nombre}, te esperamos el ${dia} a las ${estado.hora}.` + (obs ? ` Anotamos: ${obs}.` : '');
  const filas = [...EJEMPLO, { hora: estado.hora, nombre, personas: estado.personas, obs, nueva: true }].sort((a, b) => a.hora.localeCompare(b.hora));
  $('panel-total').textContent = `${dia[0].toUpperCase() + dia.slice(1)}: ${filas.length} mesas, ${cuantos(filas.reduce((t, f) => t + f.personas, 0))}.`;
  $('panel-filas').replaceChildren(...filas.map((f) => {
    const td = el('td', { textContent: f.nombre });
    if (f.obs) td.append(el('small', { textContent: f.obs }));
    return el('tr', { className: f.nueva ? 'nueva' : '' }, el('td', { textContent: f.hora }), td, el('td', { textContent: f.personas }));
  }));
  $('form').hidden = true;
  $('listo').hidden = false;
  $('listo').focus({ preventScroll: true });
  irA($('reservar'));
});
$('otra').addEventListener('click', () => { $('listo').hidden = true; $('form').hidden = false; $('nombre').focus(); });

$('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('coord').textContent);
    $('copiar').textContent = 'Copiadas';
  } catch {
    getSelection().selectAllChildren($('coord'));
    $('copiar').textContent = 'Seleccionadas, copialas con el teclado';
  }
  setTimeout(() => ($('copiar').textContent = 'Copiar'), 2500);
});

pintarFechas();
pintarHoras();
pintarBoton();
