'use strict';
const VIDEO = 'rUnaMsdVDDM';
const $ = id => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Código QR único por persona ---------- */
function codigoPersonal() {
  const clave = 'canasta-codigo';
  try { const previo = localStorage.getItem(clave); if (previo) return previo; } catch {}
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 símbolos, sin I/O/0/1
  const azar = crypto.getRandomValues(new Uint8Array(12));
  const nuevo = [...azar].map(n => letras[n % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
  try { localStorage.setItem(clave, nuevo); } catch {}
  return nuevo;
}

function dibujarQR(codigo) {
  // Al escanearlo abre esta misma página; el código solo lo hace único.
  const texto = `${location.origin}${location.pathname}?c=${codigo}`;
  let qr;
  // Versión 10 (57×57), como el QR de referencia. Nivel H: tolera el logo encima.
  for (const version of [10, 0]) {
    try { qr = qrcode(version, 'H'); qr.addData(texto); qr.make(); break; } catch {}
  }
  const n = qr.getModuleCount();
  let ancho = Math.round(n * 0.5), alto = Math.round(n * 0.12);
  if ((n - ancho) % 2) ancho++;
  if ((n - alto) % 2) alto++;
  const x0 = (n - ancho) / 2, y0 = (n - alto) / 2;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const bajoLogo = x >= x0 && x < x0 + ancho && y >= y0 && y < y0 + alto;
    if (!bajoLogo && qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  }
  $('qr').innerHTML = `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Código QR ${codigo}">
    <path d="${d}" fill="#0b2f6b" shape-rendering="crispEdges"/>
    <image href="assets/logo-azul.svg" x="${x0 + .8}" y="${y0 + .5}" width="${ancho - 1.6}" height="${alto - 1}"/></svg>`;
  $('codigo').textContent = codigo.slice(0, 4) + '-••••-••••';
}

/* ---------- Canastas de cartón con asas ---------- */
function armarCanasta(el) {
  const usa = id => `<svg><use href="#c-${id}"/></svg>`;
  const lados = [['frente', 'larga'], ['atras', 'larga'], ['izq', 'corta'], ['der', 'corta']];
  const techo = g => `<div class="solapa techo" style="--g:${g}deg"><div class="hoja">
    <div class="papel"><img src="assets/logo-blanco.svg" alt=""></div><div class="carton"></div>
    <div class="asa"><div class="papel">${usa('asa')}</div><div class="carton">${usa('asa')}</div></div></div></div>`;
  const punta = g => `<div class="solapa punta" style="--g:${g}deg"><div class="hoja">
    <div class="papel forma">${usa('punta')}</div><div class="carton forma">${usa('punta')}</div></div></div>`;
  el.innerHTML = lados.map(([l, d]) => `<div class="cara fuera ${l}">${usa(d)}</div><div class="cara dentro ${l}"></div>`).join('')
    + '<div class="cara fuera fondo"></div><div class="cara dentro fondo"></div>'
    + techo(0) + techo(180) + punta(90) + punta(-90);
}
document.querySelectorAll('.caja').forEach(armarCanasta);

/* ---------- Decorado ---------- */
function decorar() {
  let ramas = '<path d="M0 20Q110 60 215 145" style="stroke:#5b5a3c"/>';
  for (let i = 1; i < 34; i++) {
    const t = i / 34, u = 1 - t;
    const x = 2 * u * t * 110 + t * t * 215, y = u * u * 20 + 2 * u * t * 60 + t * t * 145;
    const l = 46 * (1 - t * .75);
    ramas += `<path d="M${x} ${y}l${l * .75} ${-l * .45}M${x} ${y}l${l * .05} ${l * .9}"/>`;
  }
  document.querySelectorAll('.rama').forEach(s => { s.innerHTML = ramas; });

  const ancho = innerWidth, colores = ['#ffd766', '#ff5c6c', '#fff3c9', '#8fa8e6'];
  let cable = 'M0 4', focos = '';
  for (let x = 0, i = 0; x < ancho; x += 150) {
    cable += `Q${x + 75} 46 ${x + 150} 4`;
    for (const t of [.2, .4, .6, .8]) {
      const y = 4 + 2 * t * (1 - t) * 42;
      focos += `<g transform="translate(${x + 150 * t} ${y + 7})" fill="${colores[i % 4]}"><circle r="13" opacity=".1"/><circle r="8" opacity=".28" style="animation-delay:${-(i++ * .7) % 3}s"/><ellipse rx="3.5" ry="5"/></g>`;
    }
  }
  let casas = '';
  for (let i = 0; i < 22; i++) {
    const x = i < 11 ? i * 41 : 750 + (i - 11) * 41, a = 38 + (i * 37) % 34, y = 236 - a;
    casas += `<path fill="${i % 2 ? '#12357b' : '#0f2e6c'}" d="M${x} 240V${y}l20-15 20 15V240z"/><path fill="#dfe8fa" d="M${x - 2} ${y + 2}l22-17 22 17v-5l-22-17-22 17z"/>`;
    if (i % 3) casas += `<path fill="#ffd766" opacity=".85" d="M${x + 9} ${y + 12}h7v9h-7zM${x + 24} ${y + 12}h7v9h-7z"/>`;
  }
  $('casas').innerHTML = casas;
  $('luces').innerHTML = `<path d="${cable}" fill="none" stroke="#4a4633" stroke-width="1.5"/>${focos}`;
}

function nevar() {
  const lienzo = $('nieve'), c = lienzo.getContext('2d');
  const ajustar = () => { lienzo.width = innerWidth; lienzo.height = innerHeight; decorar(); };
  ajustar(); addEventListener('resize', ajustar);
  if (calma) return;
  const copos = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, f: Math.random() * 6 }));
  (function cuadro(t) {
    c.clearRect(0, 0, lienzo.width, lienzo.height);
    c.fillStyle = 'rgb(255 255 255 / .55)';
    for (const p of copos) {
      p.y = (p.y + p.r * .0006) % 1;
      c.beginPath();
      c.arc((p.x + Math.sin(t / 2600 + p.f) * .012) * lienzo.width, p.y * lienzo.height, p.r, 0, 7);
      c.fill();
    }
    requestAnimationFrame(cuadro);
  })(0);
}

/* ---------- Video ----------
   Arranca silenciado dentro del clic (así el navegador lo permite) mientras
   corre la animación; en la revelación vuelve al inicio y activa el sonido. */
let reproductor = null, fallo = false;
const apiLista = new Promise(ok => {
  if (window.YT && YT.Player) return ok();
  window.onYouTubeIframeAPIReady = ok;
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => { fallo = true; };
  document.head.append(s);
});
apiLista.then(() => {
  const p = new YT.Player('video', {
    videoId: VIDEO, width: '100%', height: '100%',
    playerVars: { playsinline: 1, rel: 0, controls: 1, loop: 1, playlist: VIDEO },
    events: {
      onReady: () => { reproductor = p; if (document.body.dataset.abierta) { p.mute(); p.playVideo(); } },
      onError: () => { fallo = true; if ($('cine').classList.contains('visible')) mostrarRespaldo(); }
    }
  });
});
function mostrarRespaldo() { $('cine').classList.add('sin-video'); $('respaldo').hidden = false; $('sonido').hidden = true; }

async function revelar() {
  $('cine').inert = false;
  document.body.classList.add('final');
  $('cine').classList.add('visible');
  titulo('Hallazgo: <em>este video.</em>');
  lanzarConfeti();
  if (innerWidth <= 720) setTimeout(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: calma ? 'auto' : 'smooth' }), 750);
  for (let i = 0; i < 25 && !reproductor && !fallo; i++) await espera(200);
  if (!reproductor || fallo) return mostrarRespaldo();
  reproductor.seekTo(0, true);
  reproductor.unMute(); reproductor.setVolume(100); reproductor.playVideo();
  await espera(1500);
  const sonando = () => [1, 3].includes(reproductor.getPlayerState()); // reproduciendo o cargando
  if (fallo) return mostrarRespaldo();
  if (sonando() && !reproductor.isMuted()) return;
  // El navegador bloqueó el sonido: sigue en silencio y se ofrece un botón.
  reproductor.mute(); reproductor.playVideo();
  $('sonido').hidden = false;
}
$('sonido').onclick = () => {
  reproductor.unMute(); reproductor.setVolume(100); reproductor.playVideo();
  $('sonido').hidden = true;
};

/* ---------- Sonidos (sintetizados, sin archivos) ---------- */
let audio = null, salida = null;
function iniciarAudio() {
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    salida = audio.createDynamicsCompressor();
    salida.connect(audio.destination);
  } catch { audio = null; }
}
function volumen(t, dur, vol, ataque = .008) {
  const g = audio.createGain();
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  g.connect(salida);
  return g;
}
function nota(f, en, dur, vol = .2, tipo = 'sine', hasta = f) {
  if (!audio) return;
  const t = audio.currentTime + en, o = audio.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  o.connect(volumen(t, dur, vol));
  o.start(t); o.stop(t + dur);
}
function ruido(en, dur, vol, desde, hasta, ataque) {
  if (!audio) return;
  const t = audio.currentTime + en, b = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = audio.createBufferSource(), f = audio.createBiquadFilter();
  s.buffer = b; f.type = 'bandpass'; f.Q.value = .9;
  f.frequency.setValueAtTime(desde, t); f.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  s.connect(f); f.connect(volumen(t, dur, vol, ataque)); s.start(t);
}
const campana = (f, en) => { nota(f, en, 1.1, .16); nota(f * 2.76, en, .4, .05); };
const suena = {
  lector() { [0, .7].forEach(t => nota(700, t, .6, .05, 'triangle', 1300)); nota(1760, 1.42, .16, .15, 'square'); },
  temblor() { for (let i = 0; i < 6; i++) { ruido(i * .13, .09, .7, 420, 200); nota(110, i * .13, .09, .3, 'sine', 70); } },
  abrir() {
    nota(180, 0, .16, .6, 'sine', 700); ruido(0, .12, .6, 1800, 900);
    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => campana(f, .1 + i * .085));
  },
  vuelta() { ruido(0, 1, .6, 250, 1500, .5); },
  zumbido(dur) {
    if (!audio) return;
    const t = audio.currentTime, o = audio.createOscillator(), v = audio.createOscillator(), vg = audio.createGain(), f = audio.createBiquadFilter(), g = audio.createGain();
    o.type = 'sawtooth'; o.frequency.value = 205; v.frequency.value = 5; vg.gain.value = 22;
    v.connect(vg); vg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 1500;
    g.gain.setValueCurveAtTime([0, .16, .06, .2, .07, .18, .09, 0], t, dur);
    o.connect(f); f.connect(g); g.connect(salida);
    o.start(t); v.start(t); o.stop(t + dur); v.stop(t + dur);
  },
  arana() { [880, 740, 622, 523, 440].forEach((f, i) => nota(f, i * .12, .18, .14, 'triangle')); },
  pasitos(dur) { for (let t = 0; t < dur; t += .11) nota(900 + Math.random() * 500, t, .04, .07, 'triangle'); },
  decepcion() { // trombón triste
    [[311, .34], [294, .34], [277, .34], [262, 1.1]].reduce((t, [f, d]) => {
      nota(f, t, d, .16, 'sawtooth', d > 1 ? f * .9 : f); nota(f / 2, t, d, .16, 'triangle', d > 1 ? f * .45 : f / 2);
      return t + d;
    }, 0);
  }
};

/* ---------- Bichos y confeti ---------- */
function volarMosca() {
  const w = $('caja').querySelector('.cara').offsetWidth / 1.12 / 250, dur = 3600;
  const ruta = [[0, 20, 0, .4], [-60, -70, -25, .8], [40, -150, 30, 1], [130, -90, 60, 1.1], [60, -20, -40, 1.2], [-110, -60, -60, 1.2], [-60, -170, 20, 1.1], [90, -190, 50, 1], [330, -330, 60, .9]];
  suena.zumbido(dur / 1000);
  return mover($('mosca'), ruta.map(([x, y, r, e], i) => ({
    transform: `translate(${x * w}px,${y * w}px) rotate(${r}deg) scale(${e})`, opacity: i === ruta.length - 1 ? 0 : 1
  })), dur);
}
async function bajarArana() {
  const a = $('arana'), bicho = a.firstElementChild, w = $('caja').querySelector('.cara').offsetWidth / 1.12;
  const largo = w * .4 + 20;
  suena.arana();
  a.classList.add('colgando');
  await mover(a, [{ height: '0px', opacity: 1 }, { height: `${largo * 1.15}px`, opacity: 1, offset: .7 }, { height: `${largo}px`, opacity: 1 }], 1200);
  await espera(700);
  // Se suelta, rodea la canasta y se queda bailando encima
  a.classList.remove('colgando');
  a.classList.add('suelta');
  suena.pasitos(2.2);
  const p = (x, y, r, e) => ({ transform: `translate(${x * w}px,${y * w - (y < -.5 ? largo : 0)}px) rotate(${r}deg) scale(${e})` });
  await mover(bicho, [p(0, 0, 0, 1), p(.35, .06, -80, 1.15), p(.68, -.15, -30, 1.25), p(.7, -.75, 0, 1.3), p(.3, -1.12, 20, 1.3), p(0, -1.02, 0, 1.3)], 2200);
  if (!calma) bicho.animate([{ translate: '0 0' }, { translate: '-6px -9px' }, { translate: '0 0' }, { translate: '6px -9px' }, { translate: '0 0' }], { duration: 900, iterations: Infinity });
}
function lanzarConfeti() {
  if (calma) return;
  const colores = ['#fdb515', '#e4112b', '#fff', '#2a5fb8', '#1f9a72'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.className = 'confeti';
    p.style.background = colores[i % 5];
    document.body.append(p);
    const x = (Math.random() - .5) * Math.min(innerWidth, 1200), y = -100 - Math.random() * innerHeight * .35, g = Math.random() * 900;
    p.animate([{ transform: 'translate(0,0)', opacity: 1, easing: 'ease-out' }, { transform: `translate(${x * .8}px,${y}px) rotate(${g}deg)`, opacity: 1, offset: .3, easing: 'ease-in' }, { transform: `translate(${x}px,${innerHeight * .55}px) rotate(${g * 2}deg)`, opacity: 0 }],
      { duration: 2200 + Math.random() * 1400 }).finished.then(() => p.remove());
  }
}

/* ---------- Animación de la caja ---------- */
const mover = (el, cuadros, duration, easing = 'ease-in-out') =>
  el.animate(cuadros, { duration: calma ? 1 : duration, easing, fill: 'forwards' }).finished;
const pose = (x, y, z, dy = 0) => ({ transform: `translateY(${dy}px) rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg)` });
const titulo = html => { $('titulo').innerHTML = html; };

function soltarPolvo() {
  if (calma) return;
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i');
    p.className = 'polvo';
    $('escena').append(p);
    const x = (Math.random() - .5) * 110;
    p.animate([{ transform: `translate(${x}px,60px)`, opacity: 0 }, { opacity: .9, offset: .2 }, { transform: `translate(${x * 1.4}px,${190 + Math.random() * 50}px)`, opacity: 0 }],
      { duration: 1100 + Math.random() * 700, easing: 'ease-in' }).finished.then(() => p.remove());
  }
}

async function abrir() {
  const caja = $('caja');
  iniciarAudio();
  document.body.dataset.abierta = '1';
  document.body.classList.add('leyendo');
  $('codigo').textContent = codigo;
  $('bajada').textContent = 'Leyendo tu código…';
  if (reproductor) { reproductor.mute(); reproductor.playVideo(); }

  await espera(500);
  suena.lector();
  await mover($('lector'), [{ top: '0%', opacity: 1 }, { top: '98%', opacity: 1 }, { top: '0%', opacity: 1 }], 1500);
  await espera(500);
  document.body.classList.add('abriendo');
  titulo('Abriendo <em>canasta…</em>');
  $('bajada').textContent = '';
  $('escena').scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' });
  await espera(850);

  // Tiembla
  suena.temblor();
  await mover(caja, [pose(-20, 38, 0), pose(-20, 38, -4), pose(-20, 38, 4), pose(-20, 38, -5), pose(-20, 38, 5), pose(-20, 38, 0)], 800);
  // Se abren las solapas
  suena.abrir();
  const abrirHoja = (sel, de, a) => caja.querySelectorAll(sel).forEach((el, i) =>
    setTimeout(() => mover(el, [{ transform: `rotateX(${de}deg)` }, { transform: `rotateX(${a - 14}deg)`, offset: .7 }, { transform: `rotateX(${a}deg)` }], 700, 'ease-out'), calma ? 0 : i * 130));
  abrirHoja('.techo .hoja', 58, -128);
  abrirHoja('.asa', -58, -8);
  abrirHoja('.punta .hoja', 3, -122);
  await espera(1100);
  // Se asoma al interior
  await mover(caja, [pose(-20, 38, 0), pose(-56, 24, 0, 10)], 900);
  titulo('¿Y <em>mi canasta?</em>');
  await espera(500);
  // Sale una mosca
  await volarMosca();
  // Le dan la vuelta
  suena.vuelta();
  mover($('sombra'), [{ opacity: 1 }, { opacity: .35 }], 900);
  await mover(caja, [pose(-56, 24, 0, 10), pose(-18, 30, 90, -40), pose(-14, 32, 180, -50)], 1100);
  soltarPolvo();
  // La sacuden
  suena.temblor(); setTimeout(suena.temblor, 600);
  const s = (z, dy) => pose(-14, 32, z, dy);
  await mover(caja, [s(180, -50), s(172, -10), s(188, -60), s(172, -10), s(188, -60), s(174, -15), s(180, -50)], 1300);
  titulo('No hay <em>nada.</em>');
  suena.decepcion();
  await espera(2300);
  // Bueno, sí: una araña
  titulo('Bueno, <em>una araña.</em>');
  await bajarArana();
  await espera(1000);
  revelar();
}

nevar();
const codigo = codigoPersonal();
dibujarQR(codigo);
$('abrir').addEventListener('click', abrir, { once: true });
