// Informations officielles du Majestic Cinéma Yaoundé I University, relevées le 17 décembre 2026
// sur majesticcinema.cm (contact, horaires, localisation) et IciCiné (capacité, e-mail).
export const CINEMA = {
  nom: "Majestic Cinéma",
  salle: "Yaoundé I University",
  nomComplet: "Majestic Cinéma Yaoundé I University",
  ville: "Yaoundé",
  pays: "Cameroun",
  fuseau: "Africa/Douala",
  places: 300,
  telephone: "(+237) 654 49 15 92",
  telephoneLien: "+237654491592",
  whatsapp: "https://wa.me/237654491592",
  email: "info@majesticcinema.com",
  adresse: "Campus de l’Université de Yaoundé I, Ngoa-Ekélé, Yaoundé",
  // Coordonnées publiées par IciCiné pour la salle.
  plan: "https://www.openstreetmap.org/?mlat=3.8596089&mlon=11.4964127#map=18/3.8596089/11.4964127",
  horaires: [
    { j: "Lundi", h: "13 h – 23 h" },
    { j: "Mardi", h: "13 h – 23 h" },
    { j: "Mercredi", h: "9 h – 23 h" },
    { j: "Jeudi", h: "13 h – 23 h" },
    { j: "Vendredi", h: "13 h – 23 h" },
    { j: "Samedi", h: "9 h – 1 h" },
    { j: "Dimanche", h: "9 h – 23 h" },
  ],
  siteOfficiel: "https://majesticcinema.cm",
  reseaux: [
    { nom: "Facebook", url: "https://www.facebook.com/MajesticYde1" },
    { nom: "Instagram", url: "https://www.instagram.com/majestic_cinemacm" },
    { nom: "TikTok", url: "https://www.tiktok.com/@majestic.cinema.cmr" },
    { nom: "YouTube", url: "https://www.youtube.com/@MajesticCinemaCameroun" },
    { nom: "LinkedIn", url: "https://www.linkedin.com/company/majestic-cin%C3%A9ma-cameroun/" },
  ],
} as const;

export const FAQ = [
  {
    q: "Comment se passe le paiement ?",
    r: "Vous réservez vos places en ligne, puis vous réglez au guichet au moins 20 minutes avant la séance, avec votre référence. Le paiement Orange Money et MTN Mobile Money en ligne arrive bientôt.",
  },
  {
    q: "Dois-je imprimer mon billet ?",
    r: "Non. Le billet s'affiche à la fin de la réservation et reste dans « Mes billets ». Montrez sa référence ou son QR code au guichet.",
  },
  {
    q: "Puis-je choisir ma place ?",
    r: "Oui, sur le plan de la salle. Le bouton « Meilleures places » choisit pour vous les sièges libres les mieux placés, côte à côte. Les places déjà réservées apparaissent hachurées.",
  },
  {
    q: "Qui a droit aux tarifs réduits ?",
    r: "Les enfants de 3 à 18 ans (2 500 FCFA) et les étudiants de l'Université de Yaoundé I, sur présentation de la carte de l'année en cours (1 500 FCFA). Les films africains sont au tarif AFRIKFILM : 2 000 FCFA.",
  },
  {
    q: "Peut-on louer la salle ?",
    r: "Oui. La salle accueille aussi spectacles, concerts et événements culturels ou professionnels : environ 300 personnes à l'intérieur, plusieurs milliers à l'extérieur. Contactez-nous.",
  },
] as const;
