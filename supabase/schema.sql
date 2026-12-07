-- Supabase SQL Schema per Partecipazione Matrimonio Michele & Miriana
-- Data Nozze: 2 Luglio 2027 • Tana di Volpe, Albanella (SA)

create table if not exists public.rsvp_submissions (
  id text primary key,
  full_name text not null,
  email text,
  phone text,
  attendance text not null check (attendance in ('attending', 'declined')),
  adults_count integer not null default 1,
  children_count integer not null default 0,
  dietary_notes text,
  dietary_tags text[] default '{}',
  song_suggestion text,
  wishes_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Abilita Row Level Security
alter table public.rsvp_submissions enable row level security;

-- Gli invitati possono solo inviare una risposta
create policy "Invitati: solo invio RSVP"
  on public.rsvp_submissions for insert to anon, authenticated with check (true);

-- Solo l'account admin autorizzato può leggere le risposte
create policy "Admin: lettura RSVP"
  on public.rsvp_submissions for select to authenticated
  using ((auth.jwt() ->> 'email') = 'm.gallone1@gmail.com');

-- Solo l'account admin autorizzato può eliminare una risposta
create policy "Admin: cancellazione RSVP"
  on public.rsvp_submissions for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'm.gallone1@gmail.com');

-- Indici per performance
create index if not exists idx_rsvp_created_at on public.rsvp_submissions (created_at desc);
create index if not exists idx_rsvp_attendance on public.rsvp_submissions (attendance);

-- Colonne usate dal form RSVP (accompagnatori e richiesta navetta).
-- Esegui questo blocco anche su un database già creato: è idempotente.
alter table public.rsvp_submissions add column if not exists companions jsonb;
alter table public.rsvp_submissions add column if not exists need_transfer boolean not null default false;
