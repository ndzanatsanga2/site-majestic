// Programme des films. Remplacez titres, affiches et horaires par la vraie programmation.
export type Genre = "Aventure" | "Comédie" | "Frissons" | "Famille";

export type Film = {
  id: string;
  titre: string;
  genre: Genre;
  duree: string;
  minutes: number;
  classement: string;
  synopsis: string;
  affiche: string;
  horaires: string[];
  salle: string;
  relief?: boolean;
};

export const FILMS: Film[] = [
  {
    id: "phare-ouest",
    titre: "Phare Ouest",
    genre: "Aventure",
    duree: "1 h 48",
    minutes: 108,
    classement: "Tous publics",
    synopsis: "Une gardienne de phare voit s'allumer, au large, une lumière qui ne devrait pas exister.",
    affiche: "/img/affiche-phare.webp",
    horaires: ["14:00", "17:30", "20:15"],
    salle: "Salle 1",
  },
  {
    id: "orbite-basse",
    titre: "Orbite basse",
    genre: "Aventure",
    duree: "2 h 06",
    minutes: 126,
    classement: "12+",
    synopsis: "Deux astronautes, une seule capsule, et une planète bien trop belle pour être honnête.",
    affiche: "/img/affiche-orbite.webp",
    horaires: ["16:45", "19:30", "22:10"],
    salle: "Salle 2",
    relief: true,
  },
  {
    id: "le-grand-souffle",
    titre: "Le Grand Soufflé",
    genre: "Comédie",
    duree: "1 h 34",
    minutes: 94,
    classement: "Tous publics",
    synopsis: "Un chef au bord de la faillite invente un soufflé qui refuse de retomber.",
    affiche: "/img/affiche-souffle.webp",
    horaires: ["14:30", "18:00", "20:45"],
    salle: "Salle 1",
  },
  {
    id: "sous-les-pins-rouges",
    titre: "Sous les pins rouges",
    genre: "Frissons",
    duree: "1 h 52",
    minutes: 112,
    classement: "16+",
    synopsis: "Elle est revenue chercher son frère. La forêt, elle, n'a rien oublié.",
    affiche: "/img/affiche-pins.webp",
    horaires: ["18:15", "21:00", "22:30"],
    salle: "Salle 3",
  },
  {
    id: "monsieur-cactus",
    titre: "Monsieur Cactus",
    genre: "Famille",
    duree: "1 h 22",
    minutes: 82,
    classement: "Tous publics",
    synopsis: "Un cactus très poli cherche quelqu'un à qui faire un câlin.",
    affiche: "/img/affiche-cactus.webp",
    horaires: ["10:30", "14:15", "16:30"],
    salle: "Salle 2",
    relief: true,
  },
  {
    id: "minuit-douze",
    titre: "Minuit douze",
    genre: "Comédie",
    duree: "1 h 41",
    minutes: 101,
    classement: "12+",
    synopsis: "Chaque nuit, à la même minute, deux inconnus partagent le même banc.",
    affiche: "/img/affiche-minuit.webp",
    horaires: ["17:00", "19:45", "22:20"],
    salle: "Salle 3",
  },
];

export const GENRES = ["Tous", "Aventure", "Comédie", "Frissons", "Famille"] as const;

export function trouverFilm(id: string | null | undefined): Film | undefined {
  return FILMS.find((f) => f.id === id);
}
