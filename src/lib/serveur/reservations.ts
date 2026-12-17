import "server-only";
import {
  detailPrix,
  heureLocale,
  jourLocal,
  nouvelleReference,
  trierSieges,
  verifierCommande,
  type Billet,
  type Commande,
  type Erreurs,
} from "@/lib/reservation";
import { db, estErreurUnicite } from "./db";

type LigneSeance = {
  id: number;
  film_id: string;
  debut: Date;
  salle: string;
  version: string;
  titre: string;
  affiche: string;
  minutes: number;
  afrikfilm: boolean;
};

/** Sièges déjà réservés pour une séance (réservations annulées exclues). */
export async function siegesPris(seanceId: number): Promise<string[]> {
  const sql = await db();
  if (!sql) return [];
  const r = await sql<{ siege: string }[]>`select siege from sieges_reserves where seance_id = ${seanceId}`;
  return r.map((x) => x.siege);
}

export type Resultat = { ok: true; billet: Billet } | { ok: false; statut: number; erreurs: Erreurs };

/** Vérifie puis enregistre une réservation. Les sièges sont verrouillés par la base. */
export async function reserver(c: Commande): Promise<Resultat> {
  const sql = await db();
  if (!sql) {
    return {
      ok: false,
      statut: 503,
      erreurs: { serveur: "La réservation en ligne n'est pas encore ouverte. Réservez par téléphone ou au guichet." },
    };
  }

  const [s] = await sql<LigneSeance[]>`
    select s.id, s.film_id, s.debut, s.salle, s.version, f.titre, f.affiche, f.minutes, f.afrikfilm
    from seances s join films f on f.id = s.film_id
    where s.id = ${c.seance} and not s.annulee`;
  const seance = s && {
    id: s.id,
    film: s.film_id,
    debut: s.debut.toISOString(),
    jour: jourLocal(s.debut),
    heure: heureLocale(s.debut),
    salle: s.salle,
    version: s.version,
  };
  const pris = new Set(seance ? await siegesPris(seance.id) : []);
  const erreurs = verifierCommande(c, seance, pris);
  if (Object.keys(erreurs).length || !s || !seance) return { ok: false, statut: 422, erreurs };

  const total = detailPrix(c, { afrikfilm: s.afrikfilm }).total;
  const sieges = trierSieges(c.sieges);
  const ref = nouvelleReference();
  const statut = c.paiement === "guichet" ? "a-regler" : "paye";

  try {
    const creeLe = await sql.begin(async (tx) => {
      const [r] = await tx<{ cree_le: Date }[]>`
        insert into reservations (ref, seance_id, nom, email, telephone, paiement, statut, billets, snacks, total)
        values (${ref}, ${seance.id}, ${c.nom.trim()}, ${c.email.trim()}, ${c.telephone.trim()}, ${c.paiement}, ${statut},
                ${tx.json(c.billets)}, ${tx.json(c.snacks)}, ${total})
        returning cree_le`;
      await tx`insert into sieges_reserves ${tx(sieges.map((siege) => ({ seance_id: seance.id, siege, ref })))}`;
      return r.cree_le;
    });
    return {
      ok: true,
      billet: {
        ...c,
        sieges,
        ref,
        seance: seance.id,
        film: s.film_id,
        titre: s.titre,
        affiche: s.affiche,
        minutes: s.minutes,
        salle: s.salle,
        debut: seance.debut,
        jour: seance.jour,
        heure: seance.heure,
        total,
        creeLe: creeLe.toISOString(),
        statut,
      },
    };
  } catch (e) {
    if (estErreurUnicite(e)) {
      return { ok: false, statut: 409, erreurs: { sieges: "Un des sièges vient d'être réservé par quelqu'un d'autre. Choisissez-en un autre." } };
    }
    throw e;
  }
}
