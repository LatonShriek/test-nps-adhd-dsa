-- Batteria ADHD/DSA · schema del database (Supabase).
-- Incollare tutto in SQL Editor ed eseguire. Si può rieseguire: non cancella dati.

-- 1. Operatori ---------------------------------------------------------------
create table if not exists public.profili (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  ruolo text not null default 'esaminatore'
    check (ruolo in ('amministratore', 'esaminatore', 'analista')),
  attivo boolean not null default false,
  creato timestamptz not null default now()
);

-- Ogni nuovo account nasce DISATTIVATO: lo attiva l'amministratore.
create or replace function public.crea_profilo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profili (id, nome) values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists crea_profilo on auth.users;
create trigger crea_profilo after insert on auth.users
  for each row execute function public.crea_profilo();

-- Account creati prima di eseguire questo script.
insert into public.profili (id, nome)
  select id, coalesce(email, '') from auth.users on conflict (id) do nothing;

-- Ruolo di chi è collegato, solo se attivo.
create or replace function public.ruolo_attivo() returns text
language sql stable security definer set search_path = '' as $$
  select ruolo from public.profili where id = (select auth.uid()) and attivo
$$;

-- 2. Impostazioni dello studio ----------------------------------------------
-- Il server rifiuta prove NON di collaudo finché la fase non è 'studio'.
create table if not exists public.impostazioni (
  unica boolean primary key default true check (unica),
  fase text not null default 'collaudo' check (fase in ('collaudo', 'studio'))
);
insert into public.impostazioni (unica) values (true) on conflict do nothing;

-- 3. Dati ---------------------------------------------------------------------
create table if not exists public.partecipanti (
  operatore_id uuid not null references auth.users (id),
  codice text not null check (codice ~ '^[A-Za-z0-9_-]{2,20}$'),
  dati jsonb not null,
  aggiornato timestamptz not null default now(),
  primary key (operatore_id, codice)
);

create table if not exists public.sedute (
  id uuid primary key,
  operatore_id uuid not null references auth.users (id),
  codice text not null check (codice ~ '^[A-Za-z0-9_-]{2,20}$'),
  test text not null,
  versione_compito text not null,
  versione_app text not null,
  collaudo boolean not null,
  esito text not null check (esito in ('in corso', 'conclusa', 'interrotta')),
  creata timestamptz not null,
  revisione integer not null,
  dati jsonb not null,
  aggiornata timestamptz not null default now()
);
create index if not exists sedute_operatore on public.sedute (operatore_id);

-- 4. Protezione dei dati grezzi ----------------------------------------------
create or replace function public.proteggi_seduta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not new.collaudo and (select fase from public.impostazioni) <> 'studio' then
    raise exception 'Il server è in fase di collaudo: prova non di collaudo rifiutata';
  end if;
  if tg_op = 'UPDATE' then
    if new.operatore_id <> old.operatore_id or new.codice <> old.codice
       or new.test <> old.test or new.collaudo <> old.collaudo
       or new.versione_compito <> old.versione_compito or new.creata <> old.creata then
      raise exception 'Identità della prova non modificabile';
    end if;
    if new.revisione < old.revisione then
      raise exception 'Sul server c''è una versione più recente';
    end if;
    -- A prova chiusa restano modificabili solo attenzione, motivazione e note.
    if old.esito <> 'in corso' and (
         new.esito <> old.esito
         or (new.dati - array['attenzione','motivazione','note','revisione','segnalazioni'])
            is distinct from
            (old.dati - array['attenzione','motivazione','note','revisione','segnalazioni'])) then
      raise exception 'Dati grezzi di una prova chiusa non modificabili';
    end if;
  end if;
  new.aggiornata := now();
  return new;
end $$;
drop trigger if exists proteggi_seduta on public.sedute;
create trigger proteggi_seduta before insert or update on public.sedute
  for each row execute function public.proteggi_seduta();

-- 5. Permessi: nulla agli anonimi, regole per riga agli operatori ------------
alter table public.profili enable row level security;
alter table public.impostazioni enable row level security;
alter table public.partecipanti enable row level security;
alter table public.sedute enable row level security;

revoke all on public.profili, public.impostazioni, public.partecipanti, public.sedute
  from anon, authenticated;
grant select on public.profili, public.impostazioni to authenticated;
grant select, insert, update on public.partecipanti, public.sedute to authenticated;
-- Nessun permesso di cancellazione: dall'app non si cancella nulla.

drop policy if exists profili_lettura on public.profili;
create policy profili_lettura on public.profili for select to authenticated
  using (id = (select auth.uid()) or (select public.ruolo_attivo()) = 'amministratore');

drop policy if exists impostazioni_lettura on public.impostazioni;
create policy impostazioni_lettura on public.impostazioni for select to authenticated
  using ((select public.ruolo_attivo()) is not null);

do $$
declare t text;
begin
  foreach t in array array['partecipanti', 'sedute'] loop
    execute format('drop policy if exists lettura on public.%I', t);
    execute format($p$create policy lettura on public.%I for select to authenticated using (
      (select public.ruolo_attivo()) in ('amministratore', 'analista')
      or ((select public.ruolo_attivo()) = 'esaminatore' and operatore_id = (select auth.uid())))$p$, t);
    execute format('drop policy if exists inserimento on public.%I', t);
    execute format($p$create policy inserimento on public.%I for insert to authenticated with check (
      (select public.ruolo_attivo()) in ('amministratore', 'esaminatore')
      and operatore_id = (select auth.uid()))$p$, t);
    execute format('drop policy if exists modifica on public.%I', t);
    execute format($p$create policy modifica on public.%I for update to authenticated using (
      (select public.ruolo_attivo()) in ('amministratore', 'esaminatore')
      and operatore_id = (select auth.uid()))
      with check (operatore_id = (select auth.uid()))$p$, t);
  end loop;
end $$;

-- 6. Funzioni: non richiamabili dagli anonimi --------------------------------
revoke execute on function public.crea_profilo(), public.proteggi_seduta() from public, anon, authenticated;
revoke execute on function public.ruolo_attivo() from public, anon;
grant execute on function public.ruolo_attivo() to authenticated;

-- Chiamata di controllo, senza dati, usata dal flusso "keepalive" di GitHub.
create or replace function public.ping() returns integer
language sql stable set search_path = '' as $$ select 1 $$;
grant execute on function public.ping() to anon, authenticated;
