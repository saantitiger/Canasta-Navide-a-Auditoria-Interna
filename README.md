# Canasta Navideña – Auditoría Interna

Broma navideña interna: cada persona recibe un código QR único, abre su canasta,
sale una mosca, le dan la vuelta, baja una araña… y suena un Short de YouTube (`VIDEO` en `app.js`).

- Sitio estático, sin compilación: `index.html`, `estilos.css`, `app.js`, `assets/`.
- No pide ni envía datos. El código es aleatorio y solo se guarda en el navegador.
- El QR abre la misma dirección en la que esté publicada la página.

## Probar

    python3 -m http.server 8000

Abrir http://localhost:8000. Con doble clic en el archivo no sirve: YouTube
exige que la página venga de un servidor web.
