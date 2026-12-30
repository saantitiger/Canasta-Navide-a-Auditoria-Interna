'use strict';
const $ = id => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));
const prueba = !SUPABASE_URL;
const total = NOMINACIONES.length;

/* ---------- Memoria del teléfono ---------- */
const memoria = {
  leer(k, x) { try { return JSON.parse(localStorage.getItem(k)) ?? x; } catch { return x; } },
  poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let miId = memoria.leer('premios-id', null);
if (!miId) {
  miId = [...crypto.getRandomValues(new Uint8Array(12))].map(n => n.toString(16).padStart(2, '0')).join('');
  memoria.poner('premios-id', miId);
}
const votos = memoria.leer('premios-votos', {});
let personas = [], paso = 0, pasoG = 0, resultados = null, editando = false;
const abiertos = new Set();

/* ---------- Datos ---------- */
async function pedir(funcion, datos = {}) {
  const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 25000);
  try {
    const r = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/rpc/${funcion}`, {
      method: 'POST', signal: corte.signal, body: JSON.stringify(datos),
      headers: { apikey: SUPABASE_CLAVE, 'Content-Type': 'application/json' }
    });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally { clearTimeout(reloj); }
}
async function cargar() {
  if (!prueba) return pedir('estado');
  const enviados = memoria.leer('premios-prueba', null), r = {};
  for (const n of NOMINACIONES) r[n.id] = enviados?.[n.id] ? { [enviados[n.id]]: 1 } : {};
  return { personas: PERSONAS_PRUEBA, modo: enviados ? 'sobres' : 'ocultos', votantes: enviados ? 1 : 0, resultados: enviados ? r : null };
}
async function guardar() {
  if (prueba) { memoria.poner('premios-prueba', votos); return { ok: true }; }
  return pedir('votar', { p_id: miId, p_votos: votos });
}

// 404: el proyecto responde, pero aún no se ha ejecutado supabase/crear.sql
const motivo = (error, texto) => error.message === '404' ? 'La votación todavía no abre. Vuelve en un rato.' : texto;

/* ---------- Sonido y confeti ---------- */
let audio;
function nota(f, en = 0, dur = .18, vol = .14, tipo = 'triangle') {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const t = audio.currentTime + en, o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const redoble = () => { for (let i = 0; i < 22; i++) nota(95 + (i % 2) * 12, i * .05, .07, .1 + i * .012); };
const fanfarria = () => [[523, 0], [523, .13], [523, .26], [784, .39], [659, .62], [784, .75]].forEach(([f, t]) => { nota(f, t, .4, .13); nota(f * 1.5, t, .4, .06); });
function confeti() {
  if (calma) return;
  const colores = ['#fdb515', '#e4112b', '#fff', '#5b93f5', '#ffd978'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.className = 'confeti'; p.style.background = colores[i % 5];
    document.body.append(p);
    const x = (Math.random() - .5) * Math.min(innerWidth, 900), y = -100 - Math.random() * innerHeight * .35, g = Math.random() * 900;
    p.animate([{ transform: 'none', opacity: 1, easing: 'ease-out' }, { transform: `translate(${x * .8}px,${y}px) rotate(${g}deg)`, opacity: 1, offset: .3, easing: 'ease-in' }, { transform: `translate(${x}px,${innerHeight * .55}px) rotate(${g * 2}deg)`, opacity: 0 }],
      { duration: 2000 + Math.random() * 1200 }).finished.then(() => p.remove());
  }
}

/* ---------- Pantallas ---------- */
function mostrar(id) {
  document.querySelectorAll('.vista').forEach(v => { v.hidden = v.id !== id; });
  const v = $(id);
  v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra');
  v.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
}
const barra = (el, aqui, hecho) => {
  el.innerHTML = NOMINACIONES.map((n, i) => `<i class="${i === aqui ? 'aqui' : hecho(n) ? 'hecho' : ''}"></i>`).join('');
};

function pintarVoto() {
  const n = NOMINACIONES[paso];
  $('trofeo').innerHTML = trofeo(n.id);
  $('premio').textContent = `Premio ${n.premio}`;
  $('titulo').innerHTML = n.titulo;
  $('frase').textContent = n.frase;
  $('cuenta').textContent = `${paso + 1} de ${total}`;
  $('atras').textContent = editando ? 'Volver' : 'Atrás';
  $('saltar').textContent = votos[n.id] ? (editando ? 'Listo' : 'Siguiente') : 'Saltar';
  barra($('avance'), paso, x => votos[x.id]);
  let ocupado = false;
  $('nombres').replaceChildren(...personas.map(nombre => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = nombre;
    b.setAttribute('aria-pressed', votos[n.id] === nombre);
    b.onclick = async () => {
      if (ocupado) return;
      ocupado = true;
      votos[n.id] = nombre; memoria.poner('premios-votos', votos);
      $('nombres').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
      nota(520 + paso * 40); nota(780 + paso * 60, .08);
      await espera(380);
      if (!$('votar').hidden && NOMINACIONES[paso] === n) avanzar();
    };
    return b;
  }));
  $('nombres').scrollTop = 0;
  mostrar('votar');
}
function avanzar() {
  if (editando || paso === total - 1) return pintarResumen();
  paso++; pintarVoto();
}
function pintarResumen() {
  editando = false;
  $('lista').replaceChildren(...NOMINACIONES.map((n, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'), q = document.createElement('b');
    b.type = 'button'; s.textContent = n.premio; q.textContent = votos[n.id] || 'Sin voto';
    b.classList.toggle('vacio', !votos[n.id]);
    b.append(s, q); b.onclick = () => { paso = i; editando = true; pintarVoto(); };
    li.append(b); return li;
  }));
  const n = NOMINACIONES.filter(x => votos[x.id]).length;
  $('enviar').disabled = !n;
  $('enviar').textContent = 'Enviar mis votos';
  $('aviso').textContent = n ? '' : 'Vota al menos en un premio para enviar.';
  mostrar('resumen');
}

/* ---------- Ganadores ---------- */
function pintarGanador() {
  const n = NOMINACIONES[pasoG];
  $('trofeo-g').innerHTML = trofeo(n.id);
  $('premio-g').textContent = `Premio ${n.premio}`;
  $('titulo-g').innerHTML = n.titulo;
  $('cuenta-g').textContent = `${pasoG + 1} de ${total}`;
  $('sig-g').textContent = pasoG === total - 1 ? 'Terminar' : 'Siguiente';
  barra($('avance-g'), pasoG, x => abiertos.has(x.id));
  const abierto = abiertos.has(n.id);
  $('sobre').className = 'sobre'; $('sobre').disabled = false; $('sobre').hidden = abierto; $('ganador').hidden = !abierto;
  if (abierto) escribirGanador(n);
  mostrar('ganadores');
}
function escribirGanador(n) {
  const orden = Object.entries(resultados[n.id] || {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const caja = $('ganador'), fuerte = document.createElement('strong');
  caja.replaceChildren(fuerte);
  if (!orden.length) { fuerte.textContent = 'Desierto'; caja.append('Nadie votó aquí. Sospechoso.'); return false; }
  const max = orden[0][1], primeros = orden.filter(x => x[1] === max).map(x => x[0]);
  fuerte.textContent = primeros.length > 3 ? `Empate entre ${primeros.length}` : primeros.join(' y ');
  if (primeros.length > 1 && primeros.length <= 3) caja.append('Empate. Que lo resuelvan bailando.');
  const ol = document.createElement('ol');
  for (const [nombre, v] of orden.slice(0, 3)) {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    li.style.setProperty('--p', `${v / max * 100}%`);
    a.textContent = nombre; b.textContent = `${v} ${v === 1 ? 'voto' : 'votos'}`;
    li.append(a, b); ol.append(li);
  }
  caja.append(ol);
  return true;
}
$('sobre').onclick = async () => {
  const n = NOMINACIONES[pasoG], s = $('sobre');
  s.disabled = true; s.classList.add('redoble'); redoble();
  await espera(calma ? 0 : 1150);
  if (NOMINACIONES[pasoG] !== n || $('ganadores').hidden) return;
  s.classList.replace('redoble', 'abierto');
  await espera(calma ? 0 : 350);
  if (NOMINACIONES[pasoG] !== n || $('ganadores').hidden) return;
  abiertos.add(n.id);
  s.hidden = true; $('ganador').hidden = false;
  if (escribirGanador(n)) { fanfarria(); confeti(); }
};
$('atras-g').onclick = () => { if (pasoG) { pasoG--; pintarGanador(); } else mostrar('portada'); };
$('sig-g').onclick = () => { if (pasoG < total - 1) { pasoG++; pintarGanador(); } else mostrar('portada'); };

async function verGanadores(boton, estado) {
  boton.disabled = true; estado.textContent = 'Contando votos…';
  try {
    const d = await cargar();
    resultados = d.resultados;
    if (d.modo === 'en_vivo') { estado.textContent = ''; abrirVivo(d); }
    else if (resultados) { estado.textContent = ''; pasoG = 0; pintarGanador(); }
    else estado.textContent = prueba ? 'Vota primero para probar esta parte.'
      : `Los sobres siguen cerrados. Ya ${d.votantes === 1 ? 'votó 1 persona' : `votaron ${d.votantes} personas`}.`;
  } catch (error) { estado.textContent = motivo(error, 'No pudimos cargar los votos. Revisa tu conexión e intenta otra vez.'); }
  boton.disabled = false;
}

/* ---------- Tablero en vivo ---------- */
let relojVivo;
function armarTablero() {
  $('tablero').innerHTML = NOMINACIONES.map(n => `<li>${trofeo(n.id)}<div><h3>${n.premio}</h3><ol></ol></div></li>`).join('');
}
function pintarVivo(d) {
  $('vivo-cuenta').textContent = d.votantes === 1 ? 'Ya votó 1 persona' : `Ya votaron ${d.votantes} personas`;
  $('tablero').querySelectorAll('ol').forEach((ol, i) => {
    const orden = Object.entries(d.resultados[NOMINACIONES[i].id] || {}).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 2);
    while (ol.children.length > Math.max(1, orden.length)) ol.lastChild.remove();
    while (ol.children.length < Math.max(1, orden.length)) {
      const li = document.createElement('li');
      li.style.setProperty('--p', '0%');
      li.append(document.createElement('span'), document.createElement('span'));
      ol.append(li); void li.offsetWidth;
    }
    [...ol.children].forEach((li, k) => {
      const [nombre, v] = orden[k] || ['Sin votos todavía', 0];
      li.children[0].textContent = nombre; li.children[1].textContent = v || '';
      li.style.setProperty('--p', `${v ? v / orden[0][1] * 100 : 0}%`);
    });
  });
}
function abrirVivo(d) {
  armarTablero(); mostrar('vivo'); pintarVivo(d);
  clearInterval(relojVivo);
  relojVivo = setInterval(async () => {
    if ($('vivo').hidden) return clearInterval(relojVivo);
    if (document.hidden) return;
    try {
      const n = await cargar();
      if ($('vivo').hidden) return;
      $('vivo-aviso').textContent = '';
      if (n.modo === 'en_vivo') return pintarVivo(n);
      clearInterval(relojVivo); // cambió el modo: se abren los sobres o se ocultan
      if (n.modo === 'sobres') { resultados = n.resultados; pasoG = 0; pintarGanador(); } else mostrar('portada');
    } catch { $('vivo-aviso').textContent = 'Reconectando…'; }
  }, 4000);
}
$('atras-v').onclick = () => mostrar('portada');

/* ---------- Botones ---------- */
async function empezar() {
  const b = $('empezar');
  b.disabled = true; $('estado').textContent = 'Preparando la alfombra roja…';
  try {
    const d = await cargar();
    personas = d.personas;
    if (!prueba && d.modo === 'sobres') {
      $('estado').textContent = 'La votación ya cerró. Mira a los ganadores.';
      b.disabled = false;
      return;
    }
    for (const k of Object.keys(votos)) if (!personas.includes(votos[k])) delete votos[k];
    if (personas.length) {
      $('estado').textContent = ''; editando = false;
      paso = Math.max(0, NOMINACIONES.findIndex(n => !votos[n.id]));
      NOMINACIONES.every(n => votos[n.id]) ? pintarResumen() : pintarVoto();
    } else $('estado').textContent = 'Todavía no hay nominados. Vuelve en un rato.';
  } catch (error) { $('estado').textContent = motivo(error, 'No pudimos cargar a los nominados. Revisa tu conexión e intenta otra vez.'); }
  b.disabled = false;
}
$('empezar').onclick = empezar;
$('ver').onclick = () => verGanadores($('ver'), $('estado'));
$('ver2').onclick = () => verGanadores($('ver2'), $('estado2'));
$('cambiar').onclick = pintarResumen;
$('saltar').onclick = avanzar;
$('atras').onclick = () => { if (editando) pintarResumen(); else if (paso) { paso--; pintarVoto(); } else mostrar('portada'); };
$('enviar').onclick = async () => {
  const b = $('enviar');
  b.disabled = true; b.textContent = 'Enviando…'; $('aviso').textContent = '';
  try {
    const r = await guardar();
    if (r.error === 'cerrada') {
      b.textContent = 'Votación cerrada';
      $('aviso').textContent = 'Llegaste tarde: la votación ya cerró.';
      return;
    }
    if (!r.ok) throw new Error('rechazado');
    $('estado2').textContent = '';
    mostrar('gracias'); fanfarria(); confeti();
  } catch {
    b.disabled = false; b.textContent = 'Enviar mis votos';
    $('aviso').textContent = 'No se enviaron tus votos. Intenta otra vez; siguen guardados aquí.';
  }
};

$('prueba').hidden = !prueba;
$('cuantos').textContent = total;
$('trofeo-portada').innerHTML = $('trofeo-gracias').innerHTML = trofeo('copa');
