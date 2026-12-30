# Premios Auditoría 2026

Votación divertida del área, pensada para celulares. Sitio estático
(`index.html`, `estilos.css`, `app.js`, `trofeos.js`) que guarda los votos en una
hoja de cálculo de Google. Las nominaciones se editan en `config.js`.

## Conectar los votos (una sola vez, desde una computadora)

1. Crea una hoja en https://sheets.new con tu cuenta personal de Google.
2. Menú **Extensiones → Apps Script**. Borra lo que haya, pega todo
   `google/Codigo.gs` y guarda.
3. Elige la función `preparar`, pulsa **Ejecutar** y acepta los permisos.
   Se crean las hojas *Personas* y *Votos*.
4. En *Personas*, escribe un nombre por fila desde `A2`.
5. En Apps Script: **Implementar → Nueva implementación → Aplicación web**.
   Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**.
6. Copia la URL que termina en `/exec` y pégala en `URL_VOTOS`, en `config.js`.

## Durante la votación

- Los ganadores están ocultos. Para revelarlos, escribe `SI` en la celda `C2` de *Personas*.
- Cada teléfono cuenta una vez; si vuelve a votar, se reemplaza su voto. No es a
  prueba de tramposos: otro navegador cuenta como otra persona.
- La hoja guarda la fecha y un código aleatorio, no quién votó.
- Para empezar de cero, borra las filas de *Votos* desde la 2.
- Si cambias los `id` de `config.js`, cámbialos también en `Codigo.gs` antes de votar.
