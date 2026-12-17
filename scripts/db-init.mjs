// Crée les tables et ajoute le programme (films + séances) de src/data/programme.json.
// Usage : DATABASE_URL=postgres://… npm run db:init
// Relançable sans risque : les films sont mis à jour, les séances existantes conservées.
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquante. Exemple : DATABASE_URL=postgres://user:mdp@hote/base npm run db:init");
  process.exit(1);
}

const local = /localhost|127\.0\.0\.1/.test(url);
const sql = postgres(url, { ssl: local ? false : "require", max: 1, onnotice: () => {} });

const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
const programme = JSON.parse(await readFile(new URL("../src/data/programme.json", import.meta.url), "utf8"));

try {
  await sql.unsafe(schema);
  await sql.begin(async (tx) => {
    for (const f of programme.films) {
      await tx`
        insert into films (id, titre, titre_original, genres, minutes, classement, realisation, distribution, synopsis, affiche, origine, afrikfilm, sortie)
        values (${f.id}, ${f.titre}, ${f.titreOriginal}, ${f.genres}, ${f.minutes}, ${f.classement}, ${f.realisation},
                ${f.distribution}, ${f.synopsis}, ${f.affiche}, ${f.origine}, ${f.afrikfilm}, ${f.sortie})
        on conflict (id) do update set
          titre = excluded.titre, titre_original = excluded.titre_original, genres = excluded.genres,
          minutes = excluded.minutes, classement = excluded.classement, realisation = excluded.realisation,
          distribution = excluded.distribution, synopsis = excluded.synopsis, affiche = excluded.affiche,
          origine = excluded.origine, afrikfilm = excluded.afrikfilm, sortie = excluded.sortie`;
    }
    let ajoutees = 0;
    for (const s of programme.seances) {
      // Heures du programme = heure de Yaoundé (UTC+1, sans heure d'été).
      const r = await tx`
        insert into seances (film_id, debut, version)
        values (${s.film}, ${s.debut + ":00+01:00"}, ${s.version ?? "VF"})
        on conflict (film_id, debut) do nothing`;
      ajoutees += r.count;
    }
    console.log(`${programme.films.length} films à jour, ${ajoutees} séance(s) ajoutée(s).`);
  });
} finally {
  await sql.end();
}
