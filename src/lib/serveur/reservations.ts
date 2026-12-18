import "server-only";
import {
  detailPrix,
  nouvelleReference,
  trierSieges,
  verifierCommande,
  type Billet,
  type Commande,
  type Erreurs,
} from "@/lib/reservation";
import { salle as trouverSalle } from "@/data/cinema";
import { MAX_PLACES } from "@/data/tarifs";
import { db, estErreurUnicite } from "./db";
import { versSeance } from "./catalogue";
import { entretenir } from "./entretien";

type LigneSeance = {
  id: number;
  cinema: string;
  film_id: string;
  debut: Date;
  salle: string;
  version: string;
  relief: boolean;
  titre: string;
  affiche: string;
  minutes: number;
  afrikfilm: boolean;
};

/** Sièges déjà réservés pour une séance (réservations annulées exclues). */
export async function siegesPris(seanceId: number): Promise<string[]> {
  const sql = await db();
  if (!sql) return [];
  await entretenir();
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
    select s.id, s.cinema, s.film_id, s.debut, s.salle, s.version, s.relief, f.titre, f.affiche, f.minutes, f.afrikfilm
    from seances s join films f on f.id = s.film_id
    where s.id = ${c.seance} and not s.annulee`;
  const seance = s && versSeance(s);
  const pris = new Set(seance ? await siegesPris(seance.id) : []);
  const erreurs = verifierCommande(c, seance, pris);
  if (Object.keys(erreurs).length || !s || !seance) return { ok: false, statut: 422, erreurs };

  // Pas plus de MAX_PLACES places par numéro de téléphone et par séance, toutes réservations confondues.
  const tel = c.telephone.replace(/\D/g, "").slice(-9);
  const [deja] = await sql<{ n: number }[]>`
    select count(*)::int as n from sieges_reserves sr join reservations r on r.ref = sr.ref
    where sr.seance_id = ${seance.id} and right(regexp_replace(r.telephone, '[^0-9]', '', 'g'), 9) = ${tel}`;
  if (deja.n + c.sieges.length > MAX_PLACES) {
    return {
      ok: false,
      statut: 422,
      erreurs: { sieges: `${MAX_PLACES} places maximum par personne pour une séance. Ce numéro en a déjà ${deja.n}.` },
    };
  }

  // Pas de confiserie en ligne là où la carte n'est pas publiée.
  const snacks = trouverSalle(seance.cinema).confiserie ? c.snacks : {};
  const total = detailPrix({ billets: c.billets, snacks }, { afrikfilm: s.afrikfilm, cinema: seance.cinema, relief: seance.relief }).total;
  const sieges = trierSieges(c.sieges);
  const ref = nouvelleReference();
  const statut = c.paiement === "guichet" ? "a-regler" : "paye";

  try {
    const creeLe = await sql.begin(async (tx) => {
      const [r] = await tx<{ cree_le: Date }[]>`
        insert into reservations (ref, seance_id, nom, email, telephone, paiement, statut, billets, snacks, total)
        values (${ref}, ${seance.id}, ${c.nom.trim()}, ${c.email.trim()}, ${c.telephone.trim()}, ${c.paiement}, ${statut},
                ${tx.json(c.billets)}, ${tx.json(snacks)}, ${total})
        returning cree_le`;
      await tx`insert into sieges_reserves ${tx(sieges.map((siege) => ({ seance_id: seance.id, siege, ref })))}`;
      return r.cree_le;
    });
    return {
      ok: true,
      billet: {
        ...c,
        // Les coordonnées restent dans la base : le billet gardé sur le téléphone n'en a pas besoin.
        email: "",
        telephone: "",
        snacks,
        sieges,
        ref,
        seance: seance.id,
        cinema: seance.cinema,
        version: seance.version,
        relief: seance.relief,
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
