-- Premios Auditoría 2026. Pega todo en Supabase → SQL Editor → Run.
-- Las tablas quedan cerradas: la página solo puede usar las funciones estado() y votar().

create table if not exists public.personas (
  nombre text primary key check (nombre = trim(nombre) and length(nombre) between 1 and 40)
);

create table if not exists public.votos (
  votante text not null,
  premio  text not null,
  persona text not null references public.personas (nombre) on update cascade on delete cascade,
  fecha   timestamptz not null default now(),
  primary key (votante, premio)
);

-- resultados: 'ocultos' = se vota y nadie ve nada
--             'en_vivo' = se vota y todos ven cómo va
--             'sobres'  = se cierra la votación y se abren los sobres
create table if not exists public.ajustes (
  id boolean primary key default true check (id),
  resultados text not null default 'ocultos' check (resultados in ('ocultos', 'en_vivo', 'sobres'))
);
insert into public.ajustes default values on conflict do nothing;

alter table public.personas enable row level security;
alter table public.votos    enable row level security;
alter table public.ajustes  enable row level security;
revoke all on public.personas, public.votos, public.ajustes from anon, authenticated;

create or replace function public.estado() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'modo', a.resultados,
    'personas', (select coalesce(jsonb_agg(p.nombre order by p.nombre), '[]') from public.personas p),
    'votantes', (select count(distinct v.votante) from public.votos v),
    'resultados', case when a.resultados <> 'ocultos' then (
      select coalesce(jsonb_object_agg(t.premio, t.cuenta), '{}') from (
        select c.premio, jsonb_object_agg(c.persona, c.n) as cuenta from (
          select v.premio, v.persona, count(*) as n from public.votos v group by v.premio, v.persona
        ) c group by c.premio
      ) t) end)
  from public.ajustes a;
$$;

create or replace function public.votar(p_id text, p_votos jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  guardados int;
begin
  if (select a.resultados from public.ajustes a) = 'sobres' then
    return jsonb_build_object('ok', false, 'error', 'cerrada');
  end if;
  if p_id is null or p_id !~ '^[a-z0-9]{16,40}$' or jsonb_typeof(p_votos) is distinct from 'object' then
    return jsonb_build_object('ok', false, 'error', 'invalido');
  end if;
  -- Si el mismo teléfono vuelve a votar, se reemplaza su voto.
  delete from public.votos v where v.votante = p_id;
  insert into public.votos (votante, premio, persona)
    select p_id, e.key, p.nombre
    from jsonb_each_text(p_votos) e
    join public.personas p on p.nombre = e.value
    where e.key in ('bano', 'madrugador', 'tarde', 'cafe', 'almuerzo', 'chiste',
                    'chisme', 'lupa', 'excel', 'fiesta', 'mute', 'frio');
  get diagnostics guardados = row_count;
  return jsonb_build_object('ok', guardados > 0);
end;
$$;

revoke execute on function public.estado(), public.votar(text, jsonb) from public;
grant execute on function public.estado(), public.votar(text, jsonb) to anon, authenticated;
