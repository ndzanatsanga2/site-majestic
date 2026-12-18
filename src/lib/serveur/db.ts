import "server-only";
import postgres from "postgres";
import programme from "@/data/programme.json";
import { amorcer } from "./amorcage";

// Connexion PostgreSQL (Neon, Supabase, Prisma Postgres…) via DATABASE_URL (ou POSTGRES_URL).
// Sans base, le site affiche le programme de src/data/programme.json
// et la réservation en ligne est fermée.
type Sql = postgres.Sql;

const g = globalThis as unknown as { __majesticSql?: Sql | null; __majesticPret?: Promise<Sql> };

export function urlBase(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

function connexion(): Sql | null {
  if (g.__majesticSql !== undefined) return g.__majesticSql;
  const url = urlBase();
  if (!url) return (g.__majesticSql = null);
  const local = /localhost|127\.0\.0\.1/.test(url);
  g.__majesticSql = postgres(url, {
    // Hors poste local : connexion chiffrée et certificat du serveur vérifié.
    ssl: local ? false : "verify-full",
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    // Compatible avec les pools de connexions (PgBouncer) des hébergeurs.
    prepare: false,
    onnotice: () => {},
  });
  return g.__majesticSql;
}

/** La base est-elle configurée ? (sans s'y connecter) */
export function baseConfiguree(): boolean {
  return !!urlBase();
}

/**
 * Connexion prête à l'emploi : au premier appel de chaque instance, crée les tables si besoin
 * et ajoute les séances de programme.json qui manquent. Renvoie null sans base configurée.
 */
export async function db(): Promise<Sql | null> {
  const sql = connexion();
  if (!sql) return null;
  g.__majesticPret ??= amorcer(sql as unknown as Parameters<typeof amorcer>[0], programme).then(
    () => sql,
    (e) => {
      g.__majesticPret = undefined; // nouvel essai au prochain appel
      throw e;
    },
  );
  return g.__majesticPret;
}

export function estErreurUnicite(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "23505";
}
