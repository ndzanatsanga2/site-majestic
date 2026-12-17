// Tarifs officiels du Majestic Cinéma au Cameroun, relevés le 17 décembre 2026 : grille et carte de
// confiserie de Yaoundé I University (majesticcinema.cm), affiche du programme de Bessengue (Douala).
// Prix en FCFA, identiques dans les deux salles ; seuls les libellés des tarifs réduits changent.
import { salle as trouverSalle, type Salle } from "./cinema";

export type TarifId = "standard" | "enfant" | "etudiant";

export type Tarif = {
  id: TarifId;
  libelle: string;
  prix: number;
  detail: string;
};

export const TARIFS: Tarif[] = [
  { id: "standard", libelle: "Standard", prix: 3000, detail: "18 ans et plus, toutes les séances." },
  { id: "enfant", libelle: "Enfant", prix: 2500, detail: "De 3 à 18 ans." },
  {
    id: "etudiant",
    libelle: "Étudiant UY1",
    prix: 1500,
    detail: "Étudiants de l’Université de Yaoundé I, sur présentation de la carte de l’année en cours.",
  },
];

/** Tarif AFRIKFILM : prix de la place pour les films africains. */
export const AFRIKFILM = 2000;

/** Location des lunettes pour les séances en 3D. */
export const LUNETTES_3D = 1000;

export type SnackId = "popcorn-petit" | "popcorn-moyen" | "soda" | "boisson-plus" | "eau" | "chips" | "cookies";

export type Snack = {
  id: SnackId;
  titre: string;
  detail: string;
  prix: number;
  img: string;
};

export const SNACKS: Snack[] = [
  { id: "popcorn-petit", titre: "Pop-corn, petit", detail: "Le cornet Majestic.", prix: 1000, img: "/img/snack-popcorn.webp" },
  { id: "popcorn-moyen", titre: "Pop-corn, moyen", detail: "Pour partager, ou pas.", prix: 1500, img: "/img/snack-popcorn.webp" },
  { id: "soda", titre: "Soda", detail: "Top, Vimto, World Cola, Youzou ou D’jino, au choix au comptoir.", prix: 1000, img: "/img/snack-boissons.webp" },
  { id: "boisson-plus", titre: "Bière ou énergisant", detail: "Castel, Beaufort, Chill ou Booster, au choix au comptoir.", prix: 1500, img: "/img/snack-boissons.webp" },
  { id: "eau", titre: "Eau minérale", detail: "Bouteille fraîche.", prix: 500, img: "/img/snack-boissons.webp" },
  { id: "chips", titre: "Chips La Fiesta", detail: "Le sachet.", prix: 1000, img: "/img/snack-biscuits.webp" },
  { id: "cookies", titre: "Cookies Maxon", detail: "Le paquet.", prix: 1000, img: "/img/snack-biscuits.webp" },
];

export const MAX_PLACES = 8;

export function fcfa(n: number): string {
  // Espace fine insécable comme séparateur de milliers, sans dépendre de la locale.
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") + "\u00a0FCFA";
}

/** Les tarifs d'une salle, avec ses libellés (Étudiant UY1 à Yaoundé, Junior à Douala…). */
export function tarifsDe(s: Salle | string): Tarif[] {
  const sl = typeof s === "string" ? trouverSalle(s) : s;
  return TARIFS.map((t) => (t.id === "etudiant" ? { ...t, ...sl.etudiant } : t.id === "enfant" ? { ...t, ...sl.enfant } : t));
}

/** La séance donne droit au tarif AFRIKFILM : film africain, dans une salle qui l'applique. */
export function afrikfilmApplique(film: { afrikfilm: boolean }, salleId: string): boolean {
  return film.afrikfilm && trouverSalle(salleId).afrikfilm;
}

/** Prix d'une place : le tarif AFRIKFILM plafonne le prix des films africains. */
export function prixPlace(id: TarifId, afrikfilm: boolean): number {
  const base = (TARIFS.find((t) => t.id === id) ?? TARIFS[0]).prix;
  return afrikfilm ? Math.min(base, AFRIKFILM) : base;
}
