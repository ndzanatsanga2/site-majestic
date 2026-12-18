// Logique de réservation partagée entre le navigateur et le serveur.
// Aucun accès à la base ici : ce fichier ne contient que des types et des calculs.
import { LUNETTES_3D, MAX_PLACES, SNACKS, afrikfilmApplique, prixPlace, tarifsDe, type SnackId, type TarifId } from "@/data/tarifs";
import { CINEMA, salle as trouverSalle, type SalleId } from "@/data/cinema";

export type Film = {
  id: string;
  titre: string;
  titreOriginal: string | null;
  genres: string[];
  minutes: number;
  classement: string | null;
  realisation: string | null;
  distribution: string[];
  synopsis: string;
  affiche: string;
  origine: string | null;
  afrikfilm: boolean;
};

export type Seance = {
  id: number;
  cinema: SalleId;
  film: string;
  debut: string; // ISO 8601, en UTC
  jour: string; // AAAA-MM-JJ, heure de Yaoundé
  heure: string; // HH:MM, heure de Yaoundé
  salle: string;
  version: string; // VF ou VOSTFR
  relief: boolean; // séance en 3D
};

/** « VF », « VOSTFR 3D »… */
export function libelleVersion(s: Pick<Seance, "version" | "relief">): string {
  return s.relief ? `${s.version} 3D` : s.version;
}

export type Paiement = "guichet" | "orange" | "mtn";

/** Moyens de paiement ouverts. Mobile Money en ligne : à brancher (voir reprise.md). */
export const PAIEMENTS_OUVERTS: Paiement[] = ["guichet"];

export type Commande = {
  seance: number;
  sieges: string[]; // ex. ["G11", "G12"]
  billets: Partial<Record<TarifId, number>>;
  snacks: Partial<Record<SnackId, number>>;
  nom: string;
  email: string;
  telephone: string;
  paiement: Paiement;
};

/** Billet tel que gardé sur l'appareil : il contient tout ce qu'il faut pour s'afficher hors ligne. */
export type Billet = Commande & {
  ref: string;
  cinema?: SalleId; // absent des billets créés avant l'ouverture de Douala sur le site : Yaoundé I
  version?: string;
  relief?: boolean;
  film: string;
  titre: string;
  affiche: string;
  minutes: number;
  salle: string;
  debut: string;
  jour: string;
  heure: string;
  total: number;
  creeLe: string;
  statut: "paye" | "a-regler" | "annule";
  utiliseLe?: string | null; // talon détaché (entrée validée) : définitif
};

/** Ce que voit la personne qui scanne le QR code d'un billet. Nom et montant : personnel seulement. */
export type Controle = {
  ref: string;
  titre: string;
  affiche: string;
  cinema: SalleId;
  jour: string;
  heure: string;
  version: string;
  relief: boolean;
  sieges: string[];
  places: number;
  statut: Billet["statut"];
  utiliseLe: string | null;
  motif: string | null; // « non-reglee » : annulée faute de paiement au début de la séance
  nom?: string;
  telephone?: string;
  total?: number;
};

export const FORMAT_REF = /^MJ-[A-HJ-NP-Z2-9]{6}$/;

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

/** Convertit un jour et une heure de Yaoundé (UTC+1 toute l'année) en date ISO UTC. */
export function versIso(jour: string, heure: string): string {
  return new Date(`${jour}T${heure}:00+01:00`).toISOString();
}

export function ajouterJours(jour: string, n: number): string {
  const [a, m, j] = jour.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j + n));
  return d.toISOString().slice(0, 10);
}

const JOURS_SEMAINE = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export function libelleJour(jour: string, maintenant: Date = new Date()): string {
  const auj = jourLocal(maintenant);
  if (jour === auj) return "Aujourd'hui";
  if (jour === ajouterJours(auj, 1)) return "Demain";
  return libelleJourCourt(jour);
}

/** « Sam. 19 déc. », sans dépendre de la date du jour (utilisable au rendu serveur). */
export function libelleJourCourt(jour: string): string {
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

/** Les réservations ferment 15 minutes après le début de la séance. */
export function seancePassee(s: Pick<Seance, "debut">, maintenant: Date = new Date()): boolean {
  return new Date(s.debut).getTime() + 15 * 60_000 < maintenant.getTime();
}

export function duree(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}

/** Regroupe des séances par salle, dans l'ordre des salles du réseau. */
export function parSalle(seances: Seance[]): [SalleId, Seance[]][] {
  const ordre: SalleId[] = ["yaounde-1", "bessengue"];
  return ordre.map((id) => [id, seances.filter((s) => s.cinema === id)] as [SalleId, Seance[]]).filter(([, l]) => l.length > 0);
}

/** Regroupe des séances par jour de Yaoundé, dans l'ordre chronologique. */
export function parJour(seances: Seance[]): [string, Seance[]][] {
  const m = new Map<string, Seance[]>();
  for (const s of [...seances].sort((a, b) => a.debut.localeCompare(b.debut))) {
    m.set(s.jour, [...(m.get(s.jour) ?? []), s]);
  }
  return [...m.entries()];
}

/* ---------- plan de salle ---------- */

// Salle d'environ 300 places : 12 rangs (A au premier rang) de 24 fauteuils,
// avec deux allées (6 | 12 | 6). Plan indicatif, à ajuster au plan réel de la salle.
export const RANGS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
export const BLOCS = [6, 12, 6];
export const SIEGES = Array.from({ length: BLOCS.reduce((a, b) => a + b, 0) }, (_, i) => i + 1);
export const TOUS_LES_SIEGES = new Set(RANGS.flatMap((r) => SIEGES.map((k) => r + k)));

/** Choisit n sièges libres côte à côte dans un même bloc, au centre de la salle de préférence. */
export function meilleuresPlaces(n: number, pris: Set<string>): string[] | null {
  const ordreRangs = ["G", "H", "F", "I", "E", "J", "D", "K", "C", "L", "B", "A"];
  const centre = (SIEGES.length + 1) / 2;
  const blocs: [number, number][] = [];
  let debutBloc = 1;
  for (const t of BLOCS) {
    blocs.push([debutBloc, debutBloc + t - 1]);
    debutBloc += t;
  }
  let mieux: string[] | null = null;
  let meilleurScore = Infinity;
  for (const [ri, r] of ordreRangs.entries()) {
    for (const [a, b] of blocs) {
      for (let debut = a; debut + n - 1 <= b; debut++) {
        const places = Array.from({ length: n }, (_, i) => r + (debut + i));
        if (places.some((p) => pris.has(p))) continue;
        const score = ri * 4 + Math.abs(debut + (n - 1) / 2 - centre);
        if (score < meilleurScore) {
          meilleurScore = score;
          mieux = places;
        }
      }
    }
  }
  return mieux;
}

/** Trie les sièges par rang puis par numéro (G2 avant G10). */
export function trierSieges(s: string[]): string[] {
  return [...s].sort((a, b) => a[0].localeCompare(b[0]) || Number(a.slice(1)) - Number(b.slice(1)));
}

/* ---------- prix ---------- */

export function nbBillets(billets: Commande["billets"]): number {
  return Object.values(billets).reduce<number>((a, n) => a + (n ?? 0), 0);
}

/** Ce qu'il faut savoir de la séance pour calculer le prix. */
export type ContextePrix = { afrikfilm: boolean; cinema: string; relief: boolean };

export function detailPrix(c: Pick<Commande, "billets" | "snacks">, ctx: ContextePrix) {
  const afrik = afrikfilmApplique(ctx, ctx.cinema);
  const lignesBillets = tarifsDe(ctx.cinema)
    .filter((t) => (c.billets[t.id] ?? 0) > 0)
    .map((t) => ({
      libelle: `${t.libelle}${afrik ? " (AFRIKFILM)" : ""} × ${c.billets[t.id]}`,
      montant: prixPlace(t.id, afrik) * (c.billets[t.id] ?? 0),
    }));
  const places = nbBillets(c.billets);
  const lignesLunettes = ctx.relief && places > 0 ? [{ libelle: `Lunettes 3D × ${places}`, montant: LUNETTES_3D * places }] : [];
  const lignesSnacks = trouverSalle(ctx.cinema).confiserie
    ? SNACKS.filter((s) => (c.snacks[s.id] ?? 0) > 0).map((s) => ({
        libelle: `${s.titre} × ${c.snacks[s.id]}`,
        montant: s.prix * (c.snacks[s.id] ?? 0),
      }))
    : [];
  const lignes = [...lignesBillets, ...lignesLunettes, ...lignesSnacks];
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

export type Erreurs = Partial<Record<"seance" | "sieges" | "billets" | "nom" | "email" | "telephone" | "paiement" | "serveur", string>>;

/** Vérifie une commande. `pris` : sièges déjà réservés pour la séance. */
export function verifierCommande(c: Commande, seance: Seance | undefined, pris: Set<string>, maintenant: Date = new Date()): Erreurs {
  const e: Erreurs = {};
  if (!seance) e.seance = "Cette séance n'existe pas.";
  else if (seancePassee(seance, maintenant)) e.seance = "Cette séance a déjà commencé.";
  if (!c.sieges.length) e.sieges = "Choisissez au moins un siège.";
  else if (c.sieges.length > MAX_PLACES) e.sieges = `${MAX_PLACES} places maximum par commande.`;
  else if (new Set(c.sieges).size !== c.sieges.length || c.sieges.some((s) => !TOUS_LES_SIEGES.has(s))) e.sieges = "Sièges invalides.";
  else if (c.sieges.some((s) => pris.has(s))) e.sieges = "Un des sièges vient d'être réservé. Choisissez-en un autre.";
  if (nbBillets(c.billets) !== c.sieges.length) e.billets = "Le nombre de billets doit égaler le nombre de sièges.";
  if (!c.nom.trim()) e.nom = "Indiquez votre nom.";
  if (!emailValide(c.email)) e.email = "Indiquez un e-mail comme nom@exemple.com.";
  if (!telephoneValide(c.telephone)) e.telephone = "Indiquez un numéro camerounais, par exemple 6 90 12 34 56.";
  if (!PAIEMENTS_OUVERTS.includes(c.paiement)) e.paiement = "Ce moyen de paiement n'est pas encore disponible.";
  return e;
}

export function nouvelleReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const octets = new Uint8Array(6);
  crypto.getRandomValues(octets);
  return "MJ-" + Array.from(octets, (o) => alphabet[o % alphabet.length]).join("");
}
