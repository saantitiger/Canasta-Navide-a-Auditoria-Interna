'use strict';
const VIDEO = 'dQw4w9WgXcQ';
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
  $('codigo').textContent = codigo;
}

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
      focos += `<g transform="translate(${x + 150 * t} ${y + 7})" fill="${colores[i % 4]}"><circle r="10" opacity=".25" style="animation-delay:${-(i++ * .7) % 3}s"/><ellipse rx="3.5" ry="5"/></g>`;
    }
  }
  $('luces').innerHTML = `<path d="${cable}" fill="none" stroke="#4a4633" stroke-width="1.5"/>${focos}`;
}

function nevar() {
  const lienzo = $('nieve'), c = lienzo.getContext('2d');
  const ajustar = () => { lienzo.width = innerWidth; lienzo.height = innerHeight; decorar(); };
  ajustar(); addEventListener('resize', ajustar);
  if (calma) return;
  const copos = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, f: Math.random() * 6 }));
  (function cuadro(t) {
    if ($('cine').classList.contains('visible')) return;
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
    playerVars: { playsinline: 1, rel: 0, controls: 1 },
    events: {
      onReady: () => { reproductor = p; if (document.body.dataset.abierta) { p.mute(); p.playVideo(); } },
      onError: () => { fallo = true; if ($('cine').classList.contains('visible')) mostrarRespaldo(); }
    }
  });
});
function mostrarRespaldo() { $('respaldo').hidden = false; $('sonido').hidden = true; }

async function revelar() {
  $('cine').inert = false;
  $('cine').classList.add('visible');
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
  const boton = $('abrir'), caja = $('caja'), tapa = $('tapa');
  boton.disabled = true;
  boton.textContent = 'Leyendo tu código…';
  document.body.dataset.abierta = '1';
  if (reproductor) { reproductor.mute(); reproductor.playVideo(); }

  await mover($('lector'), [{ top: '0%', opacity: 1 }, { top: '98%', opacity: 1 }, { top: '0%', opacity: 1 }], 1500);
  document.body.classList.add('abriendo');
  titulo('Abriendo <em>tu canasta…</em>');
  $('escena').scrollIntoView({ block: 'center', behavior: calma ? 'auto' : 'smooth' });
  await espera(850);

  // Tiembla
  await mover(caja, [pose(-22, -32, 0), pose(-22, -32, -4), pose(-22, -32, 4), pose(-22, -32, -5), pose(-22, -32, 5), pose(-22, -32, 0)], 800);
  // Salta la tapa
  mover(tapa, [
    { transform: 'translate3d(0,0,0)', opacity: 1 },
    { transform: 'translate3d(20px,-150px,0) rotateZ(25deg)', opacity: 1, offset: .5 },
    { transform: 'translate3d(260px,-330px,0) rotateZ(130deg)', opacity: 0 }
  ], 1000, 'cubic-bezier(.2,.7,.4,1)');
  await espera(650);
  // Se asoma al interior
  await mover(caja, [pose(-22, -32, 0), pose(-58, -20, 0, 10)], 900);
  titulo('¿Y <em>mi canasta?</em>');
  await espera(1100);
  // Le dan la vuelta
  mover($('sombra'), [{ opacity: 1 }, { opacity: .35 }], 900);
  await mover(caja, [pose(-58, -20, 0, 10), pose(-18, -28, 90, -40), pose(-14, -28, 180, -50)], 1100);
  soltarPolvo();
  // La sacuden
  const s = (z, dy) => pose(-14, -28, z, dy);
  await mover(caja, [s(180, -50), s(172, -10), s(188, -60), s(172, -10), s(188, -60), s(174, -15), s(180, -50)], 1300);
  titulo('No hay <em>nada.</em>');
  await espera(1700);
  revelar();
}

nevar();
dibujarQR(codigoPersonal());
$('abrir').addEventListener('click', abrir, { once: true });
