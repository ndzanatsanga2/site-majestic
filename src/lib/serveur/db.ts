import "server-only";
import postgres from "postgres";

// Connexion PostgreSQL (Neon, Supabase, Prisma Postgres…) via DATABASE_URL.
// Sans DATABASE_URL, le site affiche le programme de src/data/programme.json
// et la réservation en ligne est fermée.
type Sql = postgres.Sql;

const g = globalThis as unknown as { __majesticSql?: Sql | null };

export function db(): Sql | null {
  if (g.__majesticSql !== undefined) return g.__majesticSql;
  const url = process.env.DATABASE_URL;
  if (!url) return (g.__majesticSql = null);
  const local = /localhost|127\.0\.0\.1/.test(url);
  g.__majesticSql = postgres(url, {
    ssl: local ? false : "require",
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    // Compatible avec les pools de connexions (PgBouncer) des hébergeurs.
    prepare: false,
    onnotice: () => {},
  });
  return g.__majesticSql;
}

export function estErreurUnicite(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "23505";
}
