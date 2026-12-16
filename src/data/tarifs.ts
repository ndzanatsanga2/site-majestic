export type Tarif = {
  libelle: string;
  prix: string;
  detail: string;
};

// ⚠️ Valeurs à remplacer par les tarifs officiels de la salle Majestic.
export const TARIFS: Tarif[] = [
  { libelle: "Adulte", prix: "7 000 FCFA", detail: "Place standard" },
  { libelle: "Enfant (3-12 ans)", prix: "4 000 FCFA", detail: "Tarif réduit" },
  { libelle: "Étudiant", prix: "5 000 FCFA", detail: "Sur présentation d'une carte étudiante" },
  { libelle: "Sénior (60 ans et +)", prix: "5 000 FCFA", detail: "Tarif réduit" },
  { libelle: "VIP / Confort", prix: "12 000 FCFA", detail: "Fauteuils inclinables, meilleur emplacement" },
];

export function prixUnitaire(libelle: string): number {
  const t = TARIFS.find((t) => t.libelle === libelle) ?? TARIFS[0];
  return parseInt(t.prix.replace(/\D/g, ""), 10);
}
