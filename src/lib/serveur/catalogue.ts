import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import programme from "@/data/programme.json";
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

function seance(id: number, film: string, debut: Date, salle: string, version: string): Seance {
  return { id, film, debut: debut.toISOString(), jour: jourLocal(debut), heure: heureLocale(debut), salle, version };
}

function depuisFichier(): Programme {
  const films: Film[] = programme.films.map((f) => ({ ...f, classement: f.classement ?? null }));
  const seances = programme.seances.map((s, i) => {
    const [jour, heure] = s.debut.split("T");
    return seance(i + 1, s.film, new Date(versIso(jour, heure)), "Salle principale", "VF");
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
    const seances = await sql<{ id: number; film_id: string; debut: Date; salle: string; version: string }[]>`
      select id, film_id, debut, salle, version from seances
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
      seances: seances.map((s) => seance(s.id, s.film_id, s.debut, s.salle, s.version)),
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
