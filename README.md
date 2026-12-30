# Premios Auditoría 2026

Votación divertida del área, pensada para celulares. Sitio estático
(`index.html`, `estilos.css`, `app.js`, `trofeos.js`) con los votos en Supabase.
Las nominaciones y la conexión están en `config.js`.

## Conectar Supabase (una sola vez)

1. **SQL Editor**: pega todo `supabase/crear.sql` y pulsa **Run**.
2. En una consulta nueva, agrega a la gente (no guardes los nombres en este repo):

       insert into personas (nombre) values ('Nombre 1'), ('Nombre 2');

3. Pon la dirección del proyecto en `SUPABASE_URL`, en `config.js`.

## Durante la votación

En el SQL Editor (o en **Table Editor → ajustes**), según el momento:

    update ajustes set resultados = 'ocultos' where id;  -- se vota, nadie ve resultados
    update ajustes set resultados = 'en_vivo' where id;  -- se vota y se ve cómo va
    update ajustes set resultados = 'sobres' where id;   -- se cierra y se abren los sobres

Para borrar los votos de prueba: `delete from votos where true;`

## Límites

- Cada navegador cuenta una vez; si vuelve a votar, se reemplaza su voto. No es a
  prueba de tramposos.
- Se guarda un código aleatorio y la fecha, no quién votó.
- Cualquiera con el enlace puede ver la lista de nombres.
- El plan gratuito pausa los proyectos sin uso; se reactivan desde el panel.
- Si cambias los `id` de `config.js`, cámbialos también en `supabase/crear.sql`.
