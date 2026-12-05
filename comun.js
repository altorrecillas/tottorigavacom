/* ═══════════════════════════════════════════════════════════════════════════
   TOTTORI GAVÀ — código común a todas las páginas
   Lo cargan index, carta, menu y avisolegal desde su <head> con «defer»: se ejecuta cuando
   la página ya está leída, sin frenar su pintado. El <script> propio de cada página que
   use algo de aquí espera a «DOMContentLoaded» (para entonces este fichero ya ha corrido).
   ═══════════════════════════════════════════════════════════════════════════ */

/* ══ DATOS DEL RESTAURANTE: se cambian aquí y se actualiza toda la web ══════

   HORARIO: 0 domingo … 6 sábado. Tramos en minutos desde medianoche
   (720 = 12:00, 960 = 16:00, 1140 = 19:00, 1380 = 23:00, 1440 = 24:00).
   Con él se calculan el «Abierto ahora / Cerrado», el horario que se lee en la
   portada y el aviso de la carta cuando se intenta pedir fuera de horario.
   ⚠ Si lo cambias, cambia también «openingHoursSpecification» en index.html
     (son los datos que lee Google) y el horario del PDF de la carta. */
const HORARIO = {
  0: [[720, 960], [1140, 1380]],
  1: [],
  2: [[720, 960], [1140, 1380]],
  3: [[720, 960], [1140, 1380]],
  4: [[720, 960], [1140, 1380]],
  5: [[720, 960], [1140, 1380]],
  6: [[720, 960], [1140, 1380]]
};

/* WHATSAPP: número que recibe los pedidos (con el 34 delante, sin espacios).
   Todos los enlaces a wa.me de la web se corrigen solos para usar este número.
   El número que se LEE en la portada (688 033 077) es texto: cámbialo también allí. */
const WHATSAPP = '34688033077';

/* ESTADÍSTICAS: el «Website ID» que da Umami (umami.is) al dar de alta la web, algo como
   'a1b2c3d4-0000-…'. Vacío = no se mide nada. Solo cuenta en la web publicada (https), nunca
   al abrirla desde el disco. Para que NO cuenten tus propias visitas, abre una vez en cada
   móvil u ordenador tuyo  https://tottorigava.com/#no-contarme   (y  #contarme  para deshacerlo).
   Además de las visitas apunta: Llamar, WhatsApp, Pedir online, Pedido enviado, Carta PDF y Cómo llegar.
   Una página con  <body data-sin-estadisticas>  no se cuenta (así está el aviso legal). */
const ESTADISTICAS = '8ca87a90-14bb-403b-8219-39c4411f045b';


/* ── Enlaces de WhatsApp: siempre al número de arriba ── */
document.querySelectorAll('a[href*="wa.me/"]').forEach(a => {
  a.setAttribute('href', a.getAttribute('href').replace(/wa\.me\/\d*/, 'wa.me/' + WHATSAPP));
});

/* ── Estadísticas de visitas (Umami: sin cookies, no hace falta aviso de cookies) ── */
(function () {
  let noContar = false;
  try {
    const h = location.hash;
    if (h === '#no-contarme' || h === '#contarme') {
      if (h === '#no-contarme') localStorage.setItem('tottori.noContar', '1'); else localStorage.removeItem('tottori.noContar');
      history.replaceState(null, '', location.pathname + location.search);
      alert(h === '#no-contarme' ? 'Hecho: las visitas desde este dispositivo ya no se cuentan en las estadísticas.'
                                 : 'Hecho: las visitas desde este dispositivo vuelven a contarse.');
    }
    noContar = !!localStorage.getItem('tottori.noContar');
  } catch (e) {}
  if (!ESTADISTICAS || noContar || location.protocol !== 'https:' || document.body.hasAttribute('data-sin-estadisticas')) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://cloud.umami.is/script.js';
  s.dataset.websiteId = ESTADISTICAS;
  document.head.appendChild(s);
})();
/* medir('Nombre', {datos}): apunta un evento en las estadísticas (si están activadas) */
function medir(evento, datos) { try { if (window.umami) window.umami.track(evento, datos); } catch (e) {} }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || a.hasAttribute('data-no-medir')) return;
  const h = a.getAttribute('href');
  const evento = h.startsWith('tel:') ? 'Llamar'
    : h.includes('wa.me/') ? 'WhatsApp'
    : h.includes('#como-pedir') ? 'Pedir online'
    : /\.pdf$/i.test(h) ? 'Carta PDF'
    : /maps\.google\.|google\.[a-z.]+\/maps|maps\.app\.goo\.gl/.test(h) ? 'Cómo llegar' : '';
  if (evento) medir(evento);
});

/* ── Barra de navegación: se compacta al bajar ──
   (en el aviso legal es fija: lleva data-fija y no cambia) */
const navbar = document.getElementById('navbar');
if (navbar && !navbar.hasAttribute('data-fija')) {
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 80);
  window.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll);   // en el primer fotograma: leer el scroll en pleno arranque obliga a maquetar la página a medias
}

/* ── Modo oscuro / modo blanco ──
   El blanco es el de los colores de la casa (blanco, rojo y negro): está en comun.css, bajo html[data-tema="blanco"].
   Lo que elige la visita se guarda en su navegador, y un guion del <head> de cada página lo pone antes de pintar. */
const temaBtn = document.getElementById('temaBtn');
function ponerTema(blanco, guardar) {
  const raiz = document.documentElement;
  if (blanco) raiz.setAttribute('data-tema', 'blanco'); else raiz.removeAttribute('data-tema');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = blanco ? '#ffffff' : '#0a0806';
  if (temaBtn) {
    temaBtn.setAttribute('aria-label', blanco ? 'Cambiar a modo oscuro' : 'Cambiar a modo blanco');
    temaBtn.title = blanco ? 'Modo oscuro' : 'Modo blanco';
  }
  if (guardar) { try { localStorage.setItem('tema', blanco ? 'blanco' : 'oscuro'); } catch (e) {} }
}
ponerTema(document.documentElement.getAttribute('data-tema') === 'blanco', false);
if (temaBtn) temaBtn.addEventListener('click', () => {
  const blanco = document.documentElement.getAttribute('data-tema') !== 'blanco';
  ponerTema(blanco, true);
  medir('tema', { modo: blanco ? 'blanco' : 'oscuro' });
});
window.addEventListener('storage', e => { if (e.key === 'tema') ponerTema(e.newValue === 'blanco', false); });   // cambiado en otra pestaña

/* ── Menú móvil ── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
function setMobile(open) {
  mobileMenu.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.body.style.overflow = open ? 'hidden' : '';
}
function closeMobile() { setMobile(false); }   // la usan los enlaces del menú (onclick)
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => setMobile(!mobileMenu.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (!mobileMenu.classList.contains('open')) return;
    if (e.key === 'Escape') { closeMobile(); hamburger.focus(); return; }
    if (e.key !== 'Tab') return;
    // el tabulador da la vuelta dentro del menú abierto (botón de cerrar + enlaces), sin irse a la página de detrás
    const f = [hamburger, ...mobileMenu.querySelectorAll('a[href]')];
    const i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });
  // al pasar a pantalla ancha con el menú abierto, se cierra (si no, la página se quedaba sin poder moverse)
  window.matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) closeMobile(); });
}

/* ── Aparición progresiva al hacer scroll ── */
const obs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) { setTimeout(() => e.target.classList.add('visible'), i * 60); obs.unobserve(e.target); }
  });
}, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

/* ── Barra de progreso de lectura ── */
(function(){
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  requestAnimationFrame(update);
})();

/* ── Horario ──
   estadoApertura(): ¿abierto ahora?, calculado en hora de Madrid (la usa también el pedido de la carta).
   horarioLineas() / horarioFrase(): el horario en texto, sacado de HORARIO. */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const hhmm = (m, fin) => (fin && m === 1440 ? '24' : String(Math.floor(m / 60) % 24).padStart(2, '0')) + ':' + String(m % 60).padStart(2, '0');

const estadoApertura = (function(){
  /* La hora de Madrid, esté donde esté quien mira la web. Lo exacto es preguntársela al navegador (Intl), pero
     preparar ese reloj es lo más lento de todo el arranque de la página. Así que se empieza con la regla del
     horario de verano europeo (del último domingo de marzo al último de octubre, a la 01:00 UTC), que es
     inmediata, y en cuanto el navegador queda libre se pasa al reloj de Intl: si algún día cambiara la regla,
     el cartel se corrige solo en ese momento. */
  let reloj = null, conIntl = false;
  const ultimoDomingo = (anio, mes) => {
    const d = new Date(Date.UTC(anio, mes + 1, 0, 1));       // último día del mes, a la 01:00 UTC
    return d.getTime() - d.getUTCDay() * 86400000;
  };
  function porRegla(ahora) {
    const t = ahora.getTime(), a = ahora.getUTCFullYear();
    const verano = t >= ultimoDomingo(a, 2) && t < ultimoDomingo(a, 9);
    const m = new Date(t + (verano ? 2 : 1) * 3600000);
    return { dia: m.getUTCDay(), min: m.getUTCHours() * 60 + m.getUTCMinutes() };
  }
  function porIntl(ahora) {
    reloj = reloj || new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    });
    const f = reloj.formatToParts(ahora);
    const g = t => f.find(p => p.type === t).value;
    const wd = { 'dom': 0, 'lun': 1, 'mar': 2, 'mié': 3, 'mie': 3, 'jue': 4, 'vie': 5, 'sáb': 6, 'sab': 6 };
    const key = g('weekday').toLowerCase().replace('.', '').slice(0, 3);
    return { dia: wd[key] ?? ahora.getDay(), min: +g('hour') % 24 * 60 + +g('minute') };
  }
  const ahoraMadrid = () => { const ahora = new Date(); return conIntl ? porIntl(ahora) : porRegla(ahora); };
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => {
    try {
      const ahora = new Date(), r = porRegla(ahora), i = porIntl(ahora);
      conIntl = true;
      if (r.dia !== i.dia || r.min !== i.min) pintarEstadoApertura();
    } catch (e) { /* navegador sin Intl: se queda con la regla */ }
  });
  return function() {
    const { dia, min } = ahoraMadrid();
    const hoy = HORARIO[dia];
    let abierto = null;
    for (const [a, b] of hoy) if (min >= a && min < b) { abierto = b; break; }
    if (abierto !== null) return { abierto: true, texto: 'Abierto ahora · hasta las ' + hhmm(abierto) };
    const prox = hoy.find(([a]) => min < a);
    if (prox) return { abierto: false, texto: 'Cerrado · abre a las ' + hhmm(prox[0]) };
    let d = dia, saltos = 0;
    do { d = (d + 1) % 7; saltos++; } while (!HORARIO[d].length && saltos < 8);
    return { abierto: false, texto: 'Cerrado · abre el ' + DIAS[d] + ' a las ' + hhmm(HORARIO[d][0][0]) };
  };
})();
function pintarEstadoApertura() {
  const { abierto, texto } = estadoApertura();
  document.querySelectorAll('[data-open-status]').forEach(n => {
    n.textContent = texto;
    n.classList.remove('is-open', 'is-closed');
    n.classList.add(abierto ? 'is-open' : 'is-closed');
  });
}
pintarEstadoApertura();
// con la página abierta, el cartel cambia solo a la hora de abrir o cerrar
setInterval(pintarEstadoApertura, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pintarEstadoApertura(); });

// Días con el mismo horario, agrupados y en orden de lunes a domingo; cada grupo en tramos de días seguidos.
function horarioGrupos() {
  const semana = [1, 2, 3, 4, 5, 6, 0], grupos = [];
  semana.forEach((d, pos) => {
    const firma = JSON.stringify(HORARIO[d]);
    let g = grupos.find(x => x.firma === firma);
    if (!g) grupos.push(g = { firma, tramos: HORARIO[d], seguidos: [] });
    const ult = g.seguidos[g.seguidos.length - 1];
    if (ult && ult.hasta === pos - 1) { ult.hasta = pos; ult.dias.push(d); }
    else g.seguidos.push({ desde: pos, hasta: pos, dias: [d] });
  });
  return grupos;
}
// «Lunes: cerrado», «Mar–Jue & Dom: 12:00–16:00 & 19:00–23:00», …
// (\u2060 junto a cada guion: «19:00–23:00» no se parte en dos líneas)
function horarioLineas() {
  return horarioGrupos().map(g => {
    const unDia = g.seguidos.length === 1 && g.seguidos[0].dias.length === 1;
    const dias = unDia ? DIAS[g.seguidos[0].dias[0]].replace(/^./, c => c.toUpperCase())
      : g.seguidos.map(s => DIAS_CORTO[s.dias[0]] + (s.dias.length > 1 ? '\u2060–\u2060' + DIAS_CORTO[s.dias[s.dias.length - 1]] : '')).join(' & ');
    const horas = g.tramos.length ? g.tramos.map(([a, b]) => hhmm(a) + '\u2060–\u2060' + hhmm(b, true)).join(' & ') : 'cerrado';
    return dias + ': ' + horas;
  });
}
// «de martes a jueves y domingo, de 12:00 a 16:00 y de 19:00 a 23:00; viernes y sábado, …»
function horarioFrase() {
  const y = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0];
  return horarioGrupos().filter(g => g.tramos.length).map(g => {
    const dias = y(g.seguidos.map(s => s.dias.length === 1 ? DIAS[s.dias[0]]
      : DIAS[s.dias[0]] + (s.dias.length === 2 ? ' y ' : ' a ') + DIAS[s.dias[s.dias.length - 1]]));
    return dias + ', ' + y(g.tramos.map(([a, b]) => 'de ' + hhmm(a) + ' a ' + hhmm(b, true)));
  }).join('; ');
}
// Los elementos con data-horario muestran el horario, una línea por grupo de días
document.querySelectorAll('[data-horario]').forEach(el => {
  el.textContent = '';
  horarioLineas().forEach((l, i) => { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(l)); });
});

/* ── Años abiertos: data-anios-desde="2017" muestra los años desde entonces (no hay que tocarlo cada año) ── */
document.querySelectorAll('[data-anios-desde]').forEach(el => {
  const n = new Date().getFullYear() - +el.dataset.aniosDesde;
  if (n > 0) el.textContent = n;
});

/* ── Año del pie de página: data-anio muestra el año en curso (no hay que tocarlo cada enero) ── */
document.querySelectorAll('[data-anio]').forEach(el => { el.textContent = new Date().getFullYear(); });

/* ── Foto que no carga: en su lugar queda el rótulo (clase .sin-foto, en comun.css) ── */
document.querySelectorAll('.dish-card-img img, .menu-card-img img, .g-item img').forEach(im => {
  const sinFoto = () => {
    const caja = im.parentElement;
    caja.classList.add('sin-foto');
    im.remove();
    // sin foto no hay nada que ampliar: la caja deja de anunciarse como botón del visor
    ['role', 'tabindex', 'aria-label'].forEach(at => caja.removeAttribute(at));
  };
  if (im.complete && im.getAttribute('src') && !im.naturalWidth) sinFoto();
  else im.addEventListener('error', sinFoto, { once: true });
});

/* ── Visor de fotos a pantalla completa ── */
(function(){
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const img = document.getElementById('lbImg');
  const elNum = document.getElementById('lbNum'), elName = document.getElementById('lbName');
  const elDesc = document.getElementById('lbDesc'), elPrice = document.getElementById('lbPrice');
  const elCount = document.getElementById('lbCounter');
  const btPrev = document.getElementById('lbPrev'), btNext = document.getElementById('lbNext');
  const txt = (el, sel) => { const n = el.querySelector(sel); return n ? n.textContent.trim() : ''; };
  const items = [...document.querySelectorAll('.dish-card, .menu-card, .g-item, .strip-item, .about-img, .daily-img')]
    .filter(el => el.querySelector('img'))
    .map(el => ({
      el,
      src:   el.querySelector('img').getAttribute('src'),
      num:   txt(el, '.dish-num') || txt(el, '.card-num'),
      name:  txt(el, '.dish-name') || txt(el, 'h3') || el.querySelector('img').alt || '',
      desc:  txt(el, '.dish-desc') || txt(el, '.menu-card-body p'),
      price: txt(el, '.dish-price') || txt(el, '.card-price')
    }));
  if (!items.length) return;

  items.forEach((it, i) => {
    // Para teclado y lectores de pantalla lo que abre el visor es la foto (así el nombre, la descripción
    // y el precio de la ficha se siguen leyendo como texto); con el ratón, toda la ficha salvo los botones del pedido.
    const disparador = it.el.querySelector('.dish-card-img, .menu-card-img') || it.el;
    disparador.setAttribute('role', 'button');
    disparador.setAttribute('tabindex', '0');
    disparador.setAttribute('aria-label', 'Ampliar la foto: ' + it.name);
    it.el.addEventListener('click', e => { if (!e.target.closest('.pd-ctl')) abrir(i); });
    disparador.addEventListener('keydown', e => {
      if (e.target !== disparador) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(i); }
    });
  });

  let idx = -1, previo = null;
  const conFoto = it => !!it.el.querySelector('img');   // una foto que no cargó se quita de la ficha
  const visibles = () => items.filter(it => !it.el.hidden && it.el.offsetParent !== null && conFoto(it));

  function pintar(i) {
    const lista = visibles();
    const pos = lista.findIndex(x => x === items[i]);
    const it = items[i];
    img.classList.remove('ready');
    const tmp = new Image();
    tmp.onload = () => { img.src = it.src; img.alt = it.name; img.classList.add('ready'); };
    tmp.src = it.src;
    if (tmp.complete) tmp.onload();
    elNum.textContent = it.num;
    elName.textContent = it.name;
    elDesc.textContent = it.desc;
    elPrice.textContent = it.price;
    elCount.textContent = pos >= 0 ? (pos + 1) + ' / ' + lista.length : '';
    const varios = lista.length > 1;
    btPrev.hidden = btNext.hidden = !varios;
    // precarga vecinos
    if (pos >= 0) [lista[pos - 1], lista[pos + 1]].forEach(v => { if (v) new Image().src = v.src; });
  }

  function abrir(i) {
    if (!conFoto(items[i])) return;
    previo = document.activeElement;
    idx = i;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('show'));
    document.body.style.overflow = 'hidden';
    pintar(idx);
    document.getElementById('lbClose').focus();
  }
  function cerrar() {
    lb.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; img.removeAttribute('src'); }, 280);
    if (previo && previo.focus) previo.focus();
  }
  function mover(paso) {
    const lista = visibles();
    if (lista.length < 2) return;
    let pos = lista.findIndex(x => x === items[idx]);
    if (pos < 0) pos = 0;
    const sig = lista[(pos + paso + lista.length) % lista.length];
    idx = items.indexOf(sig);
    pintar(idx);
  }

  document.getElementById('lbClose').addEventListener('click', cerrar);
  btPrev.addEventListener('click', () => mover(-1));
  btNext.addEventListener('click', () => mover(1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target === img || e.target.classList.contains('lb-figure') || e.target.classList.contains('lb-media')) cerrar(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowLeft') mover(-1);
    else if (e.key === 'ArrowRight') mover(1);
    else if (e.key === 'Tab') {
      // el tabulador da la vuelta entre los botones del visor, sin irse a la página de detrás
      const f = [...lb.querySelectorAll('button')].filter(b => !b.hidden);
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* gestos: deslizar para cambiar o cerrar */
  let x0 = null, y0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) mover(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) cerrar();
    x0 = y0 = null;
  }, { passive: true });
})();

/* ── Las fotos entran con un fundido en cuanto cargan ── */
(function(){
  const fotos = document.querySelectorAll('.dish-card-img img, .menu-card-img img, .g-item img, .strip-item img, .about-img img, .daily-img img');
  if (!fotos.length) return;
  document.documentElement.classList.add('js-fade');
  const marcar = im => im.classList.add('cargada');
  fotos.forEach(im => {
    im.style.transition = 'opacity .55s ease, transform .6s, filter .5s';
    if (im.complete && im.naturalWidth) marcar(im);
    else { im.addEventListener('load', () => marcar(im)); im.addEventListener('error', () => marcar(im)); }
  });
  // red de seguridad: pase lo que pase, a los 4 s se ven todas
  setTimeout(() => document.querySelectorAll('.js-fade img:not(.cargada)').forEach(marcar), 4000);
})();
