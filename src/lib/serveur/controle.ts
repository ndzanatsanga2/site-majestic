import "server-only";
import { salle as trouverSalle } from "@/data/cinema";
import { FORMAT_REF, trierSieges, type Controle } from "@/lib/reservation";
import { db } from "./db";
import { versSeance } from "./catalogue";
import { entretenir } from "./entretien";

type Ligne = {
  ref: string;
  nom: string;
  telephone: string;
  statut: Controle["statut"];
  billets: Record<string, number>;
  total: number;
  utilise_le: Date | null;
  motif: string | null;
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

function versControle(l: Ligne, complet: boolean): Controle {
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
    places: Object.values(l.billets ?? {}).reduce((a, n) => a + Number(n || 0), 0),
    statut: l.statut,
    utiliseLe: l.utilise_le ? l.utilise_le.toISOString() : null,
    motif: l.motif,
    ...(complet ? { nom: l.nom, telephone: l.telephone, total: l.total } : {}),
  };
}

const SELECTION = (sql: NonNullable<Awaited<ReturnType<typeof db>>>) => sql`
  select r.ref, r.nom, r.telephone, r.statut, r.billets, r.total, r.utilise_le, r.motif,
         s.id, s.cinema, s.film_id, s.debut, s.salle, s.version, s.relief, f.titre, f.affiche,
         (select array_agg(siege) from sieges_reserves sr where sr.ref = r.ref) as sieges
  from reservations r join seances s on s.id = r.seance_id join films f on f.id = s.film_id`;

/** État d'un billet. `complet` : avec le nom, le téléphone et le montant (personnel). null si inconnu. */
export async function lireBillet(ref: string, complet = false): Promise<Controle | null> {
  if (!FORMAT_REF.test(ref)) return null;
  const sql = await db();
  if (!sql) return null;
  await entretenir();
  const [l] = await sql<Ligne[]>`${SELECTION(sql)} where r.ref = ${ref}`;
  return l ? versControle(l, complet) : null;
}

export type Resultat = { billet: Controle | null; deja?: boolean; erreur?: string; statut?: number };

/**
 * Valide l'entrée (talon détaché, définitif). Un billet à régler n'est validé que si le
 * contrôleur confirme avoir reçu le paiement (`paye`) : il passe alors en « payé ».
 */
export async function validerBillet(ref: string, paye: boolean): Promise<Resultat> {
  const avant = await lireBillet(ref, true);
  if (!avant) return { billet: null, erreur: "Billet introuvable.", statut: 404 };
  if (avant.statut === "annule") return { billet: avant, erreur: "Cette réservation est annulée.", statut: 409 };
  if (avant.utiliseLe) return { billet: avant, deja: true };
  if (avant.statut === "a-regler" && !paye) {
    return { billet: avant, erreur: "Ce billet n'est pas encore réglé. Encaissez-le avant de valider l'entrée.", statut: 409 };
  }
  const sql = (await db())!;
  await sql`
    update reservations set utilise_le = now(), statut = case when statut = 'a-regler' then 'paye' else statut end
    where ref = ${ref} and utilise_le is null and statut <> 'annule'`;
  return { billet: await lireBillet(ref, true), deja: false };
}

/** Encaissement au guichet. */
export async function encaisser(ref: string): Promise<Resultat> {
  const sql = await db();
  if (!sql || !FORMAT_REF.test(ref)) return { billet: null, erreur: "Billet introuvable.", statut: 404 };
  await sql`update reservations set statut = 'paye' where ref = ${ref} and statut = 'a-regler'`;
  const billet = await lireBillet(ref, true);
  return billet ? { billet } : { billet: null, erreur: "Billet introuvable.", statut: 404 };
}

/** Annulation par le personnel : les places redeviennent libres. Un billet déjà utilisé ne s'annule pas. */
export async function annuler(ref: string): Promise<Resultat> {
  const sql = await db();
  if (!sql || !FORMAT_REF.test(ref)) return { billet: null, erreur: "Billet introuvable.", statut: 404 };
  await sql.begin(async (tx) => {
    const r = await tx`
      update reservations set statut = 'annule', annulee_le = now(), motif = 'personnel'
      where ref = ${ref} and statut <> 'annule' and utilise_le is null returning ref`;
    if (r.length) await tx`delete from sieges_reserves where ref = ${ref}`;
  });
  const billet = await lireBillet(ref, true);
  if (!billet) return { billet: null, erreur: "Billet introuvable.", statut: 404 };
  if (billet.utiliseLe) return { billet, erreur: "Ce billet a déjà servi : il ne peut plus être annulé.", statut: 409 };
  return { billet };
}

export type LigneSeance = { id: number; cinema: string; jour: string; heure: string; titre: string; reservations: Controle[] };

/** Réservations d'un jour (heure du Cameroun), groupées par séance, pour le personnel. */
export async function reservationsDuJour(jour: string, cinema: string): Promise<LigneSeance[]> {
  const sql = await db();
  if (!sql || !/^\d{4}-\d{2}-\d{2}$/.test(jour)) return [];
  await entretenir();
  const lignes = await sql<Ligne[]>`${SELECTION(sql)}
    where s.cinema = ${cinema} and (s.debut at time zone 'Africa/Douala')::date = ${jour}::date
    order by s.debut, r.cree_le`;
  const parSeance = new Map<number, LigneSeance>();
  for (const l of lignes) {
    const c = versControle(l, true);
    const g = parSeance.get(l.id) ?? { id: l.id, cinema: c.cinema, jour: c.jour, heure: c.heure, titre: l.titre, reservations: [] };
    g.reservations.push(c);
    parSeance.set(l.id, g);
  }
  return [...parSeance.values()];
}
