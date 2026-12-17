// Prix en FCFA, repris des tarifs déjà présents dans le projet. Snacks : prix à confirmer.
export type TarifId = "adulte" | "enfant" | "etudiant" | "senior";

export type Tarif = {
  id: TarifId;
  libelle: string;
  prix: number;
  detail: string;
};

export const TARIFS: Tarif[] = [
  { id: "adulte", libelle: "Adulte", prix: 7000, detail: "Place standard, toutes les séances." },
  { id: "enfant", libelle: "Enfant", prix: 4000, detail: "De 3 à 12 ans." },
  { id: "etudiant", libelle: "Étudiant", prix: 5000, detail: "Sur présentation de la carte étudiante." },
  { id: "senior", libelle: "Senior", prix: 5000, detail: "60 ans et plus." },
];

// Rangs VIP / Confort (fauteuils inclinables) : la place VIP coûte 12 000 FCFA,
// soit 5 000 FCFA de plus que la place adulte. Le supplément s'ajoute à chaque tarif.
export const SUPPLEMENT_CONFORT = 5000;
export const RANGS_CONFORT = ["E", "F"];

export type Snack = {
  id: "popcorn" | "boisson" | "lunettes";
  titre: string;
  detail: string;
  prix: number;
  img: string;
};

export const SNACKS: Snack[] = [
  { id: "popcorn", titre: "Pop-corn", detail: "Un grand seau, salé ou sucré au comptoir.", prix: 1500, img: "/img/popcorn.webp" },
  { id: "boisson", titre: "Boisson", detail: "Fraîche, avec ou sans bulles.", prix: 1000, img: "/img/boisson.webp" },
  { id: "lunettes", titre: "Lunettes 3D", detail: "Pour les séances en relief. À garder.", prix: 500, img: "/img/lunettes.webp" },
];

export const MAX_PLACES = 8;

export function fcfa(n: number): string {
  // Espace fine insécable comme séparateur de milliers, sans dépendre de la locale.
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") + "\u00a0FCFA";
}

export function prixTarif(id: string): number {
  return (TARIFS.find((t) => t.id === id) ?? TARIFS[0]).prix;
}
