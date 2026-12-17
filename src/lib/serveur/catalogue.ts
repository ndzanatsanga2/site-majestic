import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import programme from "@/data/programme.json";
import { salle as trouverSalle } from "@/data/cinema";
import { heureLocale, jourLocal, versIso, type Film, type Seance } from "@/lib/reservation";
import { baseConfiguree, db } from "./db";

export type Programme = { films: Film[]; seances: Seance[]; source: "base" | "fichier" };

type LigneFilm = {
  id: string;
  titre: string;
  titre_original: string | null;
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

type LigneSeance = { id: number; cinema: string; film_id: string; debut: Date; salle: string; version: string; relief: boolean };

export function versSeance(l: LigneSeance): Seance {
  return {
    id: l.id,
    cinema: trouverSalle(l.cinema).id,
    film: l.film_id,
    debut: l.debut.toISOString(),
    jour: jourLocal(l.debut),
    heure: heureLocale(l.debut),
    salle: l.salle,
    version: l.version,
    relief: l.relief,
  };
}

function depuisFichier(): Programme {
  const films: Film[] = programme.films.map((f) => ({ ...f, classement: f.classement ?? null }));
  const seances = programme.seances.map((s, i) => {
    const [jour, heure] = s.debut.split("T");
    return versSeance({
      id: i + 1,
      cinema: s.cinema,
      film_id: s.film,
      debut: new Date(versIso(jour, heure)),
      salle: "Salle principale",
      version: s.version ?? "VF",
      relief: "relief" in s && s.relief === true,
    });
  });
  return { films, seances, source: "fichier" };
}

/**
 * Films et séances à venir (et celles des dernières 24 heures, que le navigateur grise).
 * Mis en cache quelques minutes, et vidé dès qu'un administrateur modifie le programme.
 */
export async function getProgramme(): Promise<Programme> {
  "use cache";
  cacheTag("programme");
  cacheLife("minutes");
  if (!baseConfiguree()) return depuisFichier();
  try {
    const sql = (await db())!;
    const seances = await sql<LigneSeance[]>`
      select id, cinema, film_id, debut, salle, version, relief from seances
      where not annulee and debut > now() - interval '1 day'
      order by debut`;
    const ids = [...new Set(seances.map((s) => s.film_id))];
    const films = ids.length
      ? await sql<LigneFilm[]>`
          select id, titre, titre_original, genres, minutes, classement, realisation, distribution,
                 synopsis, affiche, origine, afrikfilm
          from films where id = any(${ids}) order by titre`
      : [];
    return {
      films: films.map((f) => ({
        id: f.id,
        titre: f.titre,
        titreOriginal: f.titre_original,
        genres: f.genres,
        minutes: f.minutes,
        classement: f.classement,
        realisation: f.realisation,
        distribution: f.distribution,
        synopsis: f.synopsis,
        affiche: f.affiche,
        origine: f.origine,
        afrikfilm: f.afrikfilm,
      })),
      seances: seances.map(versSeance),
      source: "base",
    };
  } catch (e) {
    console.error("Programme : base injoignable, repli sur programme.json", e);
    return depuisFichier();
  }
}

export async function getFilm(id: string) {
  const p = await getProgramme();
  const film = p.films.find((f) => f.id === id);
  return film ? { film, seances: p.seances.filter((s) => s.film === id) } : null;
}
