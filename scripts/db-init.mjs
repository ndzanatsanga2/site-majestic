// Crée les tables et ajoute le programme (films + séances) de src/data/programme.json.
// Usage : DATABASE_URL=postgres://… npm run db:init
// Le site fait la même chose tout seul au premier accès à la base ; ce script sert à
// préparer une base à l'avance ou à vérifier la connexion.
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { amorcer } from "../src/lib/serveur/amorcage.ts";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("DATABASE_URL manquante. Exemple : DATABASE_URL=postgres://user:mdp@hote/base npm run db:init");
  process.exit(1);
}

const local = /localhost|127\.0\.0\.1/.test(url);
const sql = postgres(url, { ssl: local ? false : "verify-full", max: 1, prepare: false, onnotice: () => {} });
const programme = JSON.parse(await readFile(new URL("../src/data/programme.json", import.meta.url), "utf8"));

try {
  const n = await amorcer(sql, programme);
  console.log(`${programme.films.length} films à jour, ${n} séance(s) ajoutée(s).`);
} finally {
  await sql.end();
}
