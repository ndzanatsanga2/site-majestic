export type Film = {
  id: string;
  titre: string;
  genre: string;
  duree: string;
  classement: string;
  synopsis: string;
  couleur: string;
};

// Liste de films à l'affiche (valeurs à remplacer par les vrais films).
export const FILMS: Film[] = [
  {
    id: "tigre",
    titre: "Le Tigre de Yaoundé",
    genre: "Action",
    duree: "1h55",
    classement: "12+",
    synopsis:
      "Dans les méandres de Yaoundé, un jeune pilote de moto défie un réseau de trafic par la route de Mbalmayo.",
    couleur: "#dc2626",
  },
  {
    id: "coeurs",
    titre: "Cœurs d'Acier",
    genre: "Drame",
    duree: "2h05",
    classement: "16+",
    synopsis:
      "Un jeune ouvrier revisite ses racines en retrouvant la famille qui l'a quitté des années plus tôt.",
    couleur: "#2563eb",
  },
  {
    id: "etoile",
    titre: "L'Étoile du Mboa",
    genre: "Comédie",
    duree: "1h40",
    classement: "Tous publics",
    synopsis:
      "Deux rivales de la scène cinématographique locale s'unissent pour un spectacle improvisé au festival.",
    couleur: "#d97706",
  },
  {
    id: "ombres",
    titre: "Ombres de la Forêt",
    genre: "Thriller",
    duree: "2h15",
    classement: "16+",
    synopsis:
      "Un détective découvre que les apparences dans la forêt de Mefou sont plus menaçantes qu'elles n'en ont l'air.",
    couleur: "#7c3aed",
  },
  {
    id: "reves",
    titre: "Rêves de Cinéma",
    genre: "Animation",
    duree: "1h35",
    classement: "Tous publics",
    synopsis:
      "Une petite fille découvre les secrets d'un cinéma imaginaire qui ne dort jamais vraiment.",
    couleur: "#059669",
  },
  {
    id: "soleil",
    titre: "Sous le Soleil du Cameroun",
    genre: "Romance",
    duree: "1h50",
    classement: "12+",
    synopsis:
      "Deux passagers d'un bus rallent entre Douala et Yaoundé trouvent l'amour dans les discussions quotidiennes.",
    couleur: "#db2777",
  },
];

// Placeholder d'affiche (SVG) — remplacer par les vrais affiches des films.
export function afficheSvg(couleur: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${couleur}"/><stop offset="1" stop-color="#0a0a0a"/></linearGradient></defs>` +
    `<rect width="400" height="560" fill="url(#g)"/>` +
    `<circle cx="200" cy="250" r="120" fill="rgba(0,0,0,0.35)"/>` +
    `<text x="200" y="262" text-anchor="middle" font-family="Arial, sans-serif" font-size="80" font-weight="bold" fill="#ffffff">M</text>` +
    `</svg>`
  );
}
