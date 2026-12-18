// Création des tables et chargement du programme (films + séances) dans PostgreSQL.
// Partagé par le site (au premier accès à la base) et par `npm run db:init`.
// Sans import : ce fichier est aussi exécuté directement par Node (scripts/db-init.mjs).
// Idempotent : les films sont mis à jour, les séances existantes et les réservations conservées.

export const SCHEMA = `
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
  annulee   boolean not null default false
);
create index if not exists seances_debut on seances (debut);

-- Plusieurs cinémas (Yaoundé I University, Bessengue à Douala) et séances en 3D.
alter table seances add column if not exists cinema text not null default 'yaounde-1';
alter table seances add column if not exists relief boolean not null default false;
alter table seances drop constraint if exists seances_film_id_debut_key;
create unique index if not exists seances_cinema_film_debut on seances (cinema, film_id, debut);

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
-- Talon détaché à l'entrée : le billet ne peut plus servir.
alter table reservations add column if not exists utilise_le timestamptz;
-- Annulation (par le personnel, ou réservation non réglée au début de la séance).
alter table reservations add column if not exists annulee_le timestamptz;
alter table reservations add column if not exists motif text;
create index if not exists reservations_statut on reservations (statut) where statut = 'a-regler';

-- Compteurs anti-abus : nombre de requêtes par clé (adresse IP, téléphone…) et par tranche de temps.
create table if not exists limites (
  cle     text not null,
  fenetre timestamptz not null,
  n       integer not null default 0,
  primary key (cle, fenetre)
);

-- Un siège ne peut être vendu qu'une fois par séance : la clé primaire empêche
-- deux réservations simultanées du même siège.
create table if not exists sieges_reserves (
  seance_id  integer not null references seances(id) on delete restrict,
  siege      text not null,
  ref        text not null references reservations(ref) on delete cascade,
  primary key (seance_id, siege)
);

-- Type d'import des films depuis le JSON du programme.
do $$ begin
  create type films_import as (
    id text, titre text, "titreOriginal" text, genres text[], minutes integer, classement text, realisation text,
    distribution text[], synopsis text, affiche text, origine text, afrikfilm boolean, sortie date
  );
exception when duplicate_object then null;
end $$;
`;

type ProgrammeBrut = {
  films: {
    id: string; titre: string; titreOriginal: string | null; genres: string[]; minutes: number; classement: string | null;
    realisation: string | null; distribution: string[]; synopsis: string; affiche: string; origine: string | null;
    afrikfilm: boolean; sortie: string | null;
  }[];
  seances: { cinema?: string; film: string; debut: string; version?: string; relief?: boolean }[];
};

type Requeteur = {
  unsafe: (q: string) => PromiseLike<unknown>;
  begin: <T>(f: (tx: TxSql) => Promise<T>) => PromiseLike<unknown>;
};
type TxSql = {
  (s: TemplateStringsArray, ...v: unknown[]): PromiseLike<{ count: number } & { nouvelle?: boolean }[]>;
  unsafe: (q: string) => PromiseLike<unknown>;
  json: (v: unknown) => unknown;
};

/** Applique le schéma puis ajoute le programme. Renvoie le nombre de séances ajoutées. */
export async function amorcer(sql: Requeteur, programme: ProgrammeBrut): Promise<number> {
  let ajoutees = 0;
  await sql.begin(async (tx) => {
    // Verrou : plusieurs instances qui démarrent ensemble n'exécutent pas le schéma en parallèle.
    await tx`select pg_advisory_xact_lock(4242001)`;
    await tx.unsafe(SCHEMA);
    await tx`
      insert into films (id, titre, titre_original, genres, minutes, classement, realisation, distribution, synopsis, affiche, origine, afrikfilm, sortie)
      select id, titre, "titreOriginal", genres, minutes, classement, realisation, distribution, synopsis, affiche, origine, afrikfilm, sortie
      from jsonb_populate_recordset(null::films_import, ${tx.json(programme.films)}::jsonb)
      on conflict (id) do update set
        titre = excluded.titre, titre_original = excluded.titre_original, genres = excluded.genres,
        minutes = excluded.minutes, classement = excluded.classement, realisation = excluded.realisation,
        distribution = excluded.distribution, synopsis = excluded.synopsis, affiche = excluded.affiche,
        origine = excluded.origine, afrikfilm = excluded.afrikfilm, sortie = excluded.sortie`;
    // Heures du programme = heure de Yaoundé (UTC+1, sans heure d'été).
    const r = await tx`
      insert into seances (cinema, film_id, debut, version, relief)
      select coalesce(cinema, 'yaounde-1'), film, (debut || ':00+01:00')::timestamptz, coalesce(version, 'VF'), coalesce(relief, false)
      from jsonb_to_recordset(${tx.json(programme.seances)}::jsonb)
        as s(cinema text, film text, debut text, version text, relief boolean)
      on conflict (cinema, film_id, debut) do update set version = excluded.version, relief = excluded.relief
      returning (xmax = 0) as nouvelle`;
    ajoutees = r.filter((x) => x.nouvelle).length;
  });
  return ajoutees;
}
