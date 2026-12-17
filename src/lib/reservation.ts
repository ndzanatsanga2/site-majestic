// Logique de réservation partagée entre le navigateur et le serveur (/api/reservations).
import { FILMS, trouverFilm, type Film } from "@/data/films";
import {
  MAX_PLACES,
  RANGS_CONFORT,
  SNACKS,
  SUPPLEMENT_CONFORT,
  TARIFS,
  type TarifId,
} from "@/data/tarifs";
import { CINEMA } from "@/data/cinema";

export const RANGS = ["A", "B", "C", "D", "E", "F"];
export const SIEGES = [1, 2, 3, 4, 5, 6, 7, 8];
export const JOURS_OUVERTS = 7;

export type Paiement = "orange" | "mtn" | "guichet";

export type Commande = {
  film: string;
  jour: string; // AAAA-MM-JJ, heure de Yaoundé
  heure: string; // HH:MM
  sieges: string[]; // ex. ["D4", "D5"]
  billets: Partial<Record<TarifId, number>>;
  snacks: Partial<Record<string, number>>;
  nom: string;
  email: string;
  telephone: string;
  paiement: Paiement;
};

export type Billet = Commande & {
  ref: string;
  total: number;
  creeLe: string;
  statut: "paye" | "a-regler";
};

/* ---------- dates à l'heure de Yaoundé ---------- */

const fmtJour = new Intl.DateTimeFormat("fr-FR", {
  timeZone: CINEMA.fuseau,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const fmtHeure = new Intl.DateTimeFormat("fr-FR", {
  timeZone: CINEMA.fuseau,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Date du jour à Yaoundé, au format AAAA-MM-JJ. */
export function jourLocal(d: Date = new Date()): string {
  const [j, m, a] = fmtJour.format(d).split("/");
  return `${a}-${m}-${j}`;
}

export function heureLocale(d: Date = new Date()): string {
  return fmtHeure.format(d);
}

export function ajouterJours(jour: string, n: number): string {
  const [a, m, j] = jour.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j + n));
  return d.toISOString().slice(0, 10);
}

/** Les jours où l'on peut réserver : aujourd'hui et les 6 suivants. */
export function joursOuverts(maintenant: Date = new Date()): string[] {
  const auj = jourLocal(maintenant);
  return Array.from({ length: JOURS_OUVERTS }, (_, i) => ajouterJours(auj, i));
}

const JOURS_SEMAINE = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export function libelleJour(jour: string, maintenant: Date = new Date()): string {
  const auj = jourLocal(maintenant);
  if (jour === auj) return "Aujourd'hui";
  if (jour === ajouterJours(auj, 1)) return "Demain";
  const [a, m, j] = jour.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j));
  return majuscule(`${JOURS_SEMAINE[d.getUTCDay()].slice(0, 3)}. ${j} ${MOIS[m - 1]}`);
}

export function libelleJourLong(jour: string): string {
  const [a, m, j] = jour.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j));
  return majuscule(`${JOURS_SEMAINE[d.getUTCDay()]} ${j} ${MOIS[m - 1]} ${a}`);
}

function majuscule(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Une séance est passée si elle a commencé il y a plus de 15 minutes. */
export function seancePassee(jour: string, heure: string, maintenant: Date = new Date()): boolean {
  const auj = jourLocal(maintenant);
  if (jour !== auj) return jour < auj;
  const [h, m] = heure.split(":").map(Number);
  const [hn, mn] = heureLocale(maintenant).split(":").map(Number);
  return h * 60 + m + 15 < hn * 60 + mn;
}

/* ---------- plan de salle ---------- */

/**
 * Sièges déjà vendus pour une séance. Sans base de données, on simule une salle
 * déjà remplie à 30 % environ, toujours de la même façon pour une même séance.
 */
export function siegesPris(film: string, jour: string, heure: string): Set<string> {
  const cle = film + jour + heure;
  const pris = new Set<string>();
  for (const r of RANGS) {
    for (const k of SIEGES) {
      let h = 7;
      for (const c of cle + r + k) h = (h * 33 + c.charCodeAt(0)) % 9973;
      if (h % 10 < 3) pris.add(r + k);
    }
  }
  return pris;
}

/** Choisit n sièges libres côte à côte, au centre de la salle de préférence. */
export function meilleuresPlaces(n: number, pris: Set<string>): string[] | null {
  const ordreRangs = ["D", "C", "E", "B", "F", "A"];
  const centre = 4.5;
  let mieux: string[] | null = null;
  let meilleurScore = Infinity;
  for (const [ri, r] of ordreRangs.entries()) {
    for (let debut = 1; debut + n - 1 <= SIEGES.length; debut++) {
      const places = Array.from({ length: n }, (_, i) => r + (debut + i));
      if (places.some((p) => pris.has(p))) continue;
      const score = ri * 10 + Math.abs(debut + (n - 1) / 2 - centre);
      if (score < meilleurScore) {
        meilleurScore = score;
        mieux = places;
      }
    }
  }
  return mieux;
}

export function estConfort(siege: string): boolean {
  return RANGS_CONFORT.includes(siege[0]);
}

/* ---------- prix ---------- */

export function nbBillets(billets: Commande["billets"]): number {
  return Object.values(billets).reduce<number>((a, n) => a + (n ?? 0), 0);
}

export function detailPrix(c: Pick<Commande, "sieges" | "billets" | "snacks">) {
  const lignesBillets = TARIFS.filter((t) => (c.billets[t.id] ?? 0) > 0).map((t) => ({
    libelle: `${t.libelle} × ${c.billets[t.id]}`,
    montant: t.prix * (c.billets[t.id] ?? 0),
  }));
  const confort = c.sieges.filter(estConfort).length;
  const lignesSnacks = SNACKS.filter((s) => (c.snacks[s.id] ?? 0) > 0).map((s) => ({
    libelle: `${s.titre} × ${c.snacks[s.id]}`,
    montant: s.prix * (c.snacks[s.id] ?? 0),
  }));
  const lignes = [
    ...lignesBillets,
    ...(confort ? [{ libelle: `Supplément VIP × ${confort}`, montant: confort * SUPPLEMENT_CONFORT }] : []),
    ...lignesSnacks,
  ];
  return { lignes, total: lignes.reduce((a, l) => a + l.montant, 0) };
}

/* ---------- vérification d'une commande ---------- */

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Numéro camerounais : 9 chiffres commençant par 6 ou 2, avec ou sans +237.
const RE_TEL = /^(?:\+?237)?[62]\d{8}$/;

export function telephoneValide(t: string): boolean {
  return RE_TEL.test(t.replace(/[\s.-]/g, ""));
}
export function emailValide(e: string): boolean {
  return RE_EMAIL.test(e.trim());
}

export type Erreurs = Partial<Record<"film" | "seance" | "sieges" | "billets" | "nom" | "email" | "telephone" | "paiement", string>>;

export function verifierCommande(c: Commande, maintenant: Date = new Date()): Erreurs {
  const e: Erreurs = {};
  const film: Film | undefined = trouverFilm(c.film);
  if (!film) e.film = "Film inconnu.";
  if (!joursOuverts(maintenant).includes(c.jour) || !film?.horaires.includes(c.heure)) {
    e.seance = "Cette séance n'existe pas.";
  } else if (seancePassee(c.jour, c.heure, maintenant)) {
    e.seance = "Cette séance a déjà commencé.";
  }
  const valides = new Set(RANGS.flatMap((r) => SIEGES.map((k) => r + k)));
  const pris = siegesPris(c.film, c.jour, c.heure);
  if (!c.sieges.length) e.sieges = "Choisissez au moins un siège.";
  else if (c.sieges.length > MAX_PLACES) e.sieges = `${MAX_PLACES} places maximum par commande.`;
  else if (new Set(c.sieges).size !== c.sieges.length || c.sieges.some((s) => !valides.has(s))) e.sieges = "Sièges invalides.";
  else if (c.sieges.some((s) => pris.has(s))) e.sieges = "Un des sièges vient d'être pris.";
  if (nbBillets(c.billets) !== c.sieges.length) e.billets = "Le nombre de billets doit égaler le nombre de sièges.";
  if (!c.nom.trim()) e.nom = "Indiquez votre nom.";
  if (!emailValide(c.email)) e.email = "Indiquez un e-mail comme nom@exemple.com.";
  if (!telephoneValide(c.telephone)) e.telephone = "Indiquez un numéro camerounais, par exemple 6 90 12 34 56.";
  if (!["orange", "mtn", "guichet"].includes(c.paiement)) e.paiement = "Choisissez un moyen de paiement.";
  return e;
}

export function nouvelleReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const octets = new Uint8Array(6);
  crypto.getRandomValues(octets);
  return "MJ-" + Array.from(octets, (o) => alphabet[o % alphabet.length]).join("");
}

export { FILMS };
