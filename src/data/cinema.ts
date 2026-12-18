// Informations officielles du réseau Majestic Cinéma au Cameroun, relevées le 17 décembre 2026
// sur majesticcinema.cm (contact, horaires, localisation) et IciCiné (capacité, e-mail, salle de Douala).

/** Le réseau : identité commune aux deux salles. */
export const CINEMA = {
  nom: "Majestic Cinéma",
  nomComplet: "Majestic Cinéma Cameroun",
  pays: "Cameroun",
  fuseau: "Africa/Douala",
  // Numéro publié pour la salle de Yaoundé I, seul numéro public du réseau.
  telephone: "(+237) 654 49 15 92",
  telephoneLien: "+237654491592",
  whatsapp: "https://wa.me/237654491592",
  // Pas d'adresse e-mail publiée qui fonctionne : majesticcinema.com ne reçoit pas de courrier.
  siteOfficiel: "https://majesticcinema.cm",
  reseaux: [
    { nom: "Facebook", url: "https://www.facebook.com/MajesticYde1" },
    { nom: "Instagram", url: "https://www.instagram.com/majestic_cinemacm" },
    { nom: "TikTok", url: "https://www.tiktok.com/@majestic.cinema.cmr" },
    { nom: "YouTube", url: "https://www.youtube.com/@MajesticCinemaCameroun" },
    { nom: "LinkedIn", url: "https://www.linkedin.com/company/majestic-cin%C3%A9ma-cameroun/" },
  ],
} as const;

export type SalleId = "yaounde-1" | "bessengue";

export type Salle = {
  id: SalleId;
  nom: string; // court : « Yaoundé I University »
  nomComplet: string;
  ville: string;
  places: number;
  presentation: string;
  adresse: string;
  plan: string;
  telephone: string | null;
  telephoneLien: string | null;
  horaires: { j: string; h: string }[] | null;
  facebook: string;
  /** Tarif AFRIKFILM appliqué aux films africains. */
  afrikfilm: boolean;
  /** Libellés des tarifs réduits, qui diffèrent d'une salle à l'autre. */
  etudiant: { libelle: string; detail: string };
  enfant: { libelle: string; detail: string };
  /** Carte de la confiserie publiée (prix connus). */
  confiserie: boolean;
};

export const SALLES: Salle[] = [
  {
    id: "yaounde-1",
    nom: "Yaoundé I University",
    nomComplet: "Majestic Cinéma Yaoundé I University",
    ville: "Yaoundé",
    places: 300,
    presentation: "L'ancienne salle CanalOlympia du campus de l'Université de Yaoundé I, à Ngoa-Ekélé.",
    adresse: "Campus de l'Université de Yaoundé I, Ngoa-Ekélé, Yaoundé",
    // Coordonnées publiées par IciCiné pour la salle.
    plan: "https://www.openstreetmap.org/?mlat=3.8596089&mlon=11.4964127#map=18/3.8596089/11.4964127",
    telephone: "(+237) 654 49 15 92",
    telephoneLien: "+237654491592",
    horaires: [
      { j: "Lundi", h: "13 h – 23 h" },
      { j: "Mardi", h: "13 h – 23 h" },
      { j: "Mercredi", h: "9 h – 23 h" },
      { j: "Jeudi", h: "13 h – 23 h" },
      { j: "Vendredi", h: "13 h – 23 h" },
      { j: "Samedi", h: "9 h – 1 h" },
      { j: "Dimanche", h: "9 h – 23 h" },
    ],
    facebook: "https://www.facebook.com/MajesticYde1",
    afrikfilm: true,
    etudiant: {
      libelle: "Étudiant UY1",
      detail: "Étudiants de l'Université de Yaoundé I, sur présentation de la carte de l'année en cours.",
    },
    enfant: { libelle: "Enfant", detail: "De 3 à 18 ans." },
    confiserie: true,
  },
  {
    id: "bessengue",
    nom: "Bessengue",
    nomComplet: "Majestic Cinéma Bessengue",
    ville: "Douala",
    places: 300,
    presentation:
      "L'ancienne salle CanalOlympia de Bessengue, près de la gare ferroviaire CAMRAIL, ouverte par Majestic le 23 décembre 2025.",
    adresse: "Quartier Bessengue, près de la gare CAMRAIL, Douala",
    plan: "https://www.google.com/maps/dir/?api=1&destination=Majestic+Cin%C3%A9ma+Bessengue%2C+Gare+Bessengue%2C+Douala%2C+Cameroon",
    telephone: null,
    telephoneLien: null,
    horaires: null,
    facebook: "https://www.facebook.com/MajesticCM",
    afrikfilm: false,
    etudiant: { libelle: "Étudiant", detail: "Sur présentation de la carte d'étudiant de l'année en cours." },
    enfant: { libelle: "Junior", detail: "Moins de 18 ans." },
    confiserie: false,
  },
];

export function salle(id: string | null | undefined): Salle {
  return SALLES.find((s) => s.id === id) ?? SALLES[0];
}

export const FAQ = [
  {
    q: "Comment se passe le paiement ?",
    r: "Vous réservez vos places en ligne, puis vous réglez au guichet au moins 20 minutes avant la séance, avec votre référence. Le paiement en ligne par Orange Money et MTN Mobile Money n'est pas encore ouvert.",
  },
  {
    q: "Dois-je imprimer mon billet ?",
    r: "Non. Le billet s'affiche à la fin de la réservation et reste dans « Mes billets ». Montrez sa référence ou son QR code au guichet.",
  },
  {
    q: "Puis-je choisir ma place ?",
    r: "Oui, sur le plan de la salle. Le bouton « Meilleures places » choisit des sièges libres côte à côte, au centre de la salle. Les places déjà réservées apparaissent hachurées.",
  },
  {
    q: "Qui a droit aux tarifs réduits ?",
    r: "Les moins de 18 ans (2 500 FCFA) et les étudiants (1 500 FCFA), sur justificatif. À Yaoundé, le tarif étudiant est réservé aux étudiants de l'Université de Yaoundé I, et les films africains sont au tarif AFRIKFILM : 2 000 FCFA.",
  },
  {
    q: "Les séances en 3D coûtent-elles plus cher ?",
    r: "Les lunettes 3D sont facturées 1 000 FCFA par place. Elles s'ajoutent automatiquement au total pour les séances marquées 3D.",
  },
  {
    q: "Peut-on louer une salle ?",
    r: "Oui. Les salles de Yaoundé et de Douala accueillent aussi spectacles, concerts et événements culturels ou professionnels, environ 300 personnes chacune. Contactez-nous.",
  },
] as const;
