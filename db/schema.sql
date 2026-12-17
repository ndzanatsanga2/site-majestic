-- Base de données de la billetterie Majestic Yaoundé I University (PostgreSQL).
-- Appliquée par `npm run db:init`, qui ajoute ensuite le programme de src/data/programme.json.
-- Les commandes sont idempotentes : on peut relancer le script sans perdre de réservations.

create table if not exists films (
  id            text primary key,
  titre         text not null,
  titre_original text,
  genres        text[] not null default '{}',
  minutes       integer not null check (minutes > 0),
  classement    text,
  realisation   text,
  distribution  text[] not null default '{}',
  synopsis      text not null default '',
  affiche       text not null,
  origine       text,
  afrikfilm     boolean not null default false, -- film africain : tarif AFRIKFILM
  sortie        date,
  cree_le       timestamptz not null default now()
);

create table if not exists seances (
  id        serial primary key,
  film_id   text not null references films(id) on delete restrict,
  debut     timestamptz not null,
  salle     text not null default 'Salle principale',
  version   text not null default 'VF',
  annulee   boolean not null default false,
  unique (film_id, debut)
);
create index if not exists seances_debut on seances (debut);

create table if not exists reservations (
  ref        text primary key,
  seance_id  integer not null references seances(id) on delete restrict,
  nom        text not null,
  email      text not null,
  telephone  text not null,
  paiement   text not null check (paiement in ('guichet', 'orange', 'mtn')),
  statut     text not null default 'a-regler' check (statut in ('a-regler', 'paye', 'annule')),
  billets    jsonb not null,
  snacks     jsonb not null default '{}',
  total      integer not null check (total >= 0),
  cree_le    timestamptz not null default now()
);
create index if not exists reservations_seance on reservations (seance_id);

-- Un siège ne peut être vendu qu'une fois par séance : la clé primaire empêche
-- deux réservations simultanées du même siège.
create table if not exists sieges_reserves (
  seance_id  integer not null references seances(id) on delete restrict,
  siege      text not null,
  ref        text not null references reservations(ref) on delete cascade,
  primary key (seance_id, siege)
);
