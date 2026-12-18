import "server-only";
import { db } from "./db";

let dernier = 0;

/**
 * Entretien de la base, au plus toutes les 30 secondes par instance :
 * - réservations non réglées au début de la séance : annulées, places libérées ;
 * - réservations de séances passées depuis plus de 12 mois : supprimées (données personnelles) ;
 * - vieux compteurs anti-abus : supprimés.
 */
export async function entretenir(): Promise<void> {
  if (Date.now() - dernier < 30_000) return;
  dernier = Date.now();
  const sql = await db();
  if (!sql) return;
  await sql`
    with expirees as (
      update reservations r set statut = 'annule', annulee_le = now(), motif = 'non-reglee'
      from seances s
      where s.id = r.seance_id and r.statut = 'a-regler' and r.utilise_le is null and s.debut < now()
      returning r.ref
    )
    delete from sieges_reserves where ref in (select ref from expirees)`;
  await sql`
    delete from reservations r using seances s
    where s.id = r.seance_id and s.debut < now() - interval '12 months'`;
  await sql`delete from limites where fenetre < now() - interval '2 days'`;
}
