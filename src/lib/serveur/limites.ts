import "server-only";
import { db } from "./db";

/** Adresse IP du visiteur, telle que transmise par l'hébergeur. */
export function ipDe(req: Request): string {
  const f = req.headers.get("x-forwarded-for");
  return (f ? f.split(",")[0] : req.headers.get("x-real-ip") ?? "inconnue").trim().slice(0, 64);
}

/**
 * Compte une requête pour `cle` dans la tranche de `secondes` en cours.
 * Renvoie false au-delà de `max` requêtes. Les compteurs sont dans la base,
 * partagés par toutes les instances du site.
 */
export async function autoriser(cle: string, max: number, secondes: number): Promise<boolean> {
  const sql = await db();
  if (!sql) return true;
  const pas = secondes * 1000;
  const fenetre = new Date(Math.floor(Date.now() / pas) * pas);
  const [r] = await sql<{ n: number }[]>`
    insert into limites (cle, fenetre, n) values (${cle}, ${fenetre}, 1)
    on conflict (cle, fenetre) do update set n = limites.n + 1
    returning n`;
  return r.n <= max;
}

export function tropDeRequetes(message = "Trop de demandes. Réessayez dans quelques minutes.") {
  return Response.json({ erreur: message, erreurs: { serveur: message } }, { status: 429, headers: { "Retry-After": "300" } });
}

/** Refuse les requêtes envoyées depuis un autre site (formulaire ou script tiers). */
export function origineAutorisee(req: Request): boolean {
  const origine = req.headers.get("origin");
  if (!origine) return true; // requête du même site sans en-tête Origin (anciens navigateurs)
  try {
    return new URL(origine).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}
