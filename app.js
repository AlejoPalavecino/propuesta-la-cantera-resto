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
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

// Carta: la foto acompaña al plato que se está mirando
const visor = $('visor');
const filas = [];
for (const { grupo, platos } of CARTA) {
  const ul = el('ul');
  for (const p of platos) {
    const src = `assets/fotos/plato-${p.foto}.webp`;
    const pie = p.propia ? 'Servido en La Cantera' : 'Foto ilustrativa';
    const grande = el('img', { src, alt: '', loading: 'lazy' });
    visor.append(grande);
    const boton = el('button', { type: 'button' },
      el('b', { textContent: p.nombre }),
      el('span', { className: 'detalle', textContent: p.detalle }));
    if (p.precio) boton.append(el('span', { className: 'precio', textContent: '$ ' + p.precio.toLocaleString('es-AR') }));
    const plegable = el('div', { className: 'plegable' }, el('div', {},
      el('img', { src, alt: p.nombre, loading: 'lazy' }), el('small', { textContent: pie })));
    const li = el('li', {}, boton, plegable);
    const fila = { li, boton, grande, pie, nombre: p.nombre };
    filas.push(fila);
    boton.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mostrar(fila); });
    boton.addEventListener('focus', () => { if (boton.matches(':focus-visible')) mostrar(fila); });
    boton.addEventListener('click', () => {
      mostrar(fila);
      const abrir = !li.classList.contains('abierto');
      filas.forEach((f) => { f.li.classList.remove('abierto'); if (angosta.matches) f.boton.setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('abierto', abrir);
      if (angosta.matches) boton.setAttribute('aria-expanded', String(abrir));
    });
    ul.append(li);
  }
  $('lista-carta').append(el('div', { className: 'grupo' }, el('h3', { textContent: grupo }), ul));
}
const angosta = matchMedia('(max-width: 800px)');
let capa = 1;
function mostrar(fila) {
  if (fila.li.classList.contains('activo')) return;
  filas.forEach((f) => { f.li.classList.toggle('activo', f === fila); f.grande.classList.toggle('visible', f === fila); });
  fila.grande.style.zIndex = ++capa;
  $('visor-pie').textContent = `${fila.nombre}. ${fila.pie}.`;
}
mostrar(filas[0]);
if (angosta.matches) { filas[0].li.classList.add('abierto'); filas.forEach((f, i) => f.boton.setAttribute('aria-expanded', String(i === 0))); }
// Al recorrer la carta con el scroll, la foto sigue al plato que queda en el centro
const guia = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) mostrar(filas.find((f) => f.li === e.target));
}), { rootMargin: '-48% 0px -48% 0px' });
filas.forEach((f) => guia.observe(f.li));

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
  const salida = $('personas');
  if (salida.textContent !== String(estado.personas)) {
    const sube = estado.personas > Number(salida.textContent);
    salida.textContent = estado.personas;
    if (!sinMovimiento.matches) salida.animate([{ transform: `translateY(${sube ? 60 : -60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  $('menos').disabled = estado.personas <= 1;
  $('mas').disabled = estado.personas >= MAX;
}
$('menos').addEventListener('click', () => { estado.personas = Math.max(1, estado.personas - 1); pintarBoton(); });
$('mas').addEventListener('click', () => { estado.personas = Math.min(MAX, estado.personas + 1); pintarBoton(); });

const irA = (nodo) => nodo.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' });
document.querySelectorAll('[data-dia]').forEach((b) => b.addEventListener('click', () => {
  estado.fecha = FECHAS.findIndex((d) => d.getDay() === Number(b.dataset.dia));
  $('form').hidden = false;
  $('listo').hidden = true;
  pintarFechas();
  pintarHoras();
  irA(document.querySelector('.res-cuerpo'));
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
  irA(document.querySelector('.res-cuerpo'));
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
  setTimeout(() => ($('copiar').textContent = 'Copiar coordenadas'), 2500);
});

pintarFechas();
pintarHoras();
pintarBoton();

// Movimiento ligado al scroll: el frente se acerca y el panorama se abre
const limitar = (x) => Math.min(1, Math.max(0, x));
const suave = (x) => x * x * (3 - 2 * x);
const portada = $('inicio');
const panorama = $('panorama');
let pendiente = false;
function alDesplazar() {
  pendiente = false;
  const y = scrollY;
  $('cabecera').classList.toggle('solida', y > portada.offsetHeight - innerHeight * 0.9 || (sinMovimiento.matches && y > 40));
  if (sinMovimiento.matches) return;
  const p = limitar(y / (portada.offsetHeight - innerHeight));
  if (y < portada.offsetHeight) {
    $('frente').style.transform = `scale(${1 + suave(p) * 0.55})`;
    $('portada-texto').style.opacity = 1 - limitar(p * 2.2);
    $('portada-texto').style.transform = `translateY(${-p * 70}px)`;
  }
  const r = panorama.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) {
    const q = suave(limitar((innerHeight - r.top) / (innerHeight * 0.85)));
    panorama.style.clipPath = `inset(${(1 - q) * 14}% ${(1 - q) * 18}%)`;
    panorama.firstElementChild.style.transform = `scale(${1.22 - q * 0.17})`;
  }
}
const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); } };
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', pedir);
alDesplazar();

// Cada foto se descubre una sola vez
const vigia = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('vista'); vigia.unobserve(e.target); }
}), { threshold: 0.18 });
document.querySelectorAll('.marco').forEach((m) => vigia.observe(m));

// Ampliar fotos: la foto crece desde su lugar
const lupa = $('lupa');
let origen = null;
const curva = { duration: 480, easing: 'cubic-bezier(.2,.75,.2,1)' };
const desde = (img) => {
  const a = origen.getBoundingClientRect(), b = img.getBoundingClientRect();
  return { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` };
};
document.querySelectorAll('.ampliar').forEach((b) => b.addEventListener('click', async () => {
  origen = b.querySelector('img');
  const img = lupa.querySelector('img');
  img.src = origen.currentSrc || origen.src;
  img.alt = origen.alt;
  await img.decode().catch(() => {});
  lupa.showModal();
  if (!sinMovimiento.matches) img.animate([desde(img), { transform: 'none' }], curva);
}));
async function cerrarLupa() {
  if (!lupa.open) return;
  const img = lupa.querySelector('img');
  if (!sinMovimiento.matches) {
    lupa.classList.add('cerrando');
    await img.animate([{ transform: 'none' }, desde(img)], { ...curva, duration: 340, fill: 'forwards' }).finished;
    img.getAnimations().forEach((a) => a.cancel());
    lupa.classList.remove('cerrando');
  }
  lupa.close();
}
lupa.addEventListener('click', cerrarLupa);
lupa.addEventListener('cancel', (e) => { e.preventDefault(); cerrarLupa(); });
