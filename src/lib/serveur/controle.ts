import "server-only";
import { salle as trouverSalle } from "@/data/cinema";
import { FORMAT_REF, trierSieges, type Controle } from "@/lib/reservation";
import { db } from "./db";
import { versSeance } from "./catalogue";

type Ligne = {
  ref: string;
  nom: string;
  statut: Controle["statut"];
  billets: Record<string, number>;
  total: number;
  utilise_le: Date | null;
  id: number;
  cinema: string;
  film_id: string;
  debut: Date;
  salle: string;
  version: string;
  relief: boolean;
  titre: string;
  affiche: string;
  sieges: string[] | null;
};

/** État d'un billet pour le contrôle à l'entrée. null si la référence est inconnue. */
export async function lireBillet(ref: string): Promise<Controle | null> {
  if (!FORMAT_REF.test(ref)) return null;
  const sql = await db();
  if (!sql) return null;
  const [l] = await sql<Ligne[]>`
    select r.ref, r.nom, r.statut, r.billets, r.total, r.utilise_le,
           s.id, s.cinema, s.film_id, s.debut, s.salle, s.version, s.relief, f.titre, f.affiche,
           (select array_agg(siege) from sieges_reserves sr where sr.ref = r.ref) as sieges
    from reservations r join seances s on s.id = r.seance_id join films f on f.id = s.film_id
    where r.ref = ${ref}`;
  if (!l) return null;
  const s = versSeance(l);
  return {
    ref: l.ref,
    titre: l.titre,
    affiche: l.affiche,
    cinema: trouverSalle(l.cinema).id,
    jour: s.jour,
    heure: s.heure,
    version: l.version,
    relief: l.relief,
    sieges: trierSieges(l.sieges ?? []),
    nom: l.nom,
    places: Object.values(l.billets ?? {}).reduce((a, n) => a + Number(n || 0), 0),
    total: l.total,
    statut: l.statut,
    utiliseLe: l.utilise_le ? l.utilise_le.toISOString() : null,
  };
}

/**
 * Détache le talon : l'entrée est validée une fois pour toutes.
 * Un billet annulé ne peut pas être validé ; un billet déjà validé garde sa première date.
 */
export async function validerBillet(ref: string): Promise<{ billet: Controle | null; deja: boolean }> {
  if (!FORMAT_REF.test(ref)) return { billet: null, deja: false };
  const sql = await db();
  if (!sql) return { billet: null, deja: false };
  const maj = await sql`
    update reservations set utilise_le = now()
    where ref = ${ref} and utilise_le is null and statut <> 'annule'
    returning ref`;
  return { billet: await lireBillet(ref), deja: maj.length === 0 };
}
