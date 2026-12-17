// Identité de la salle Majestics. Les valeurs entre crochets sont à compléter.
export const CINEMA = {
  nom: "Majestics",
  slogan: "Votre soirée ciné commence ici",
  ville: "Yaoundé",
  pays: "Cameroun",
  fuseau: "Africa/Douala",
  telephone: "[TÉLÉPHONE À COMPLÉTER]",
  telephoneLien: "",
  email: "contact@majestics.cm",
  adresse: "[ADRESSE À COMPLÉTER], Yaoundé, Cameroun",
  plan: "https://www.openstreetmap.org/search?query=Yaound%C3%A9%2C%20Cameroun",
  heures: "Tous les jours, de 10 h à 23 h",
  reseaux: [
    { nom: "Facebook", url: "" },
    { nom: "Instagram", url: "" },
    { nom: "TikTok", url: "" },
  ],
} as const;

export const FAQ = [
  {
    q: "Dois-je imprimer mon billet ?",
    r: "Non. Le billet s'affiche à la fin de la réservation et reste dans « Mes billets ». Montrez son QR code sur votre téléphone à l'entrée.",
  },
  {
    q: "Puis-je choisir ma place ?",
    r: "Oui, sur le plan de la salle. Le bouton « Meilleures places » choisit pour vous les sièges libres les mieux placés, côte à côte.",
  },
  {
    q: "Quels moyens de paiement sont acceptés ?",
    r: "Orange Money, MTN Mobile Money et le paiement au guichet. Au guichet, présentez votre référence au moins 20 minutes avant la séance.",
  },
  {
    q: "Y a-t-il des tarifs réduits ?",
    r: "Oui : enfants de 3 à 12 ans, étudiants (sur présentation de la carte) et seniors de 60 ans et plus. Tous les tarifs sont sur la page Tarifs.",
  },
  {
    q: "Puis-je annuler ou échanger ?",
    r: "Conditions d'annulation et d'échange : [À COMPLÉTER par la salle].",
  },
] as const;
