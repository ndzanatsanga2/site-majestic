"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { SALLES, type SalleId } from "@/data/cinema";
import { duree, type Film, type Seance } from "@/lib/reservation";
import { ProchainesSeances } from "../Seances";

const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** « ven. », « 18 », « déc. » : la date affichée dans le sélecteur de jours. */
function partiesJour(jour: string) {
  const [a, m, j] = jour.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j));
  return { semaine: JOURS[d.getUTCDay()], numero: j, mois: MOIS[m - 1] };
}

/** Les badges posés sur l'affiche : formats de la semaine, 3D, classement. */
function Badges({ film, seances, afrik }: { film: Film; seances: Seance[]; afrik: boolean }) {
  const versions = [...new Set(seances.map((s) => s.version))];
  return (
    <span className="badges" aria-hidden="true">
      {seances.some((s) => s.relief) && <span className="badge badge-3d">3D</span>}
      {versions.map((v) => (
        <span className="badge" key={v}>
          {v}
        </span>
      ))}
      {film.classement && <span className="badge badge-clair">{film.classement}</span>}
      {afrik && <span className="badge badge-clair">AFRIKFILM</span>}
    </span>
  );
}

export default function Affiche({ films: tousLesFilms, seances: toutesLesSeances }: { films: Film[]; seances: Seance[] }) {
  // Une affiche par ville : le spectateur ne voit que les séances du cinéma où il va.
  const salles = SALLES.filter((sl) => toutesLesSeances.some((s) => s.cinema === sl.id));
  const [salleId, setSalleId] = useState<SalleId>(salles[0]?.id ?? SALLES[0].id);
  const [jour, setJour] = useState<string | null>(null);
  const seancesSalle = toutesLesSeances.filter((s) => s.cinema === salleId);
  const jours = [...new Set(seancesSalle.map((s) => s.jour))].sort();
  const jourActif = jour && jours.includes(jour) ? jour : null;
  const seances = jourActif ? seancesSalle.filter((s) => s.jour === jourActif) : seancesSalle;
  const films = tousLesFilms.filter((f) => seances.some((s) => s.film === f.id));
  const genres = ["Tous", ...new Set(films.map((f) => f.genres[0]).filter(Boolean))];
  const [g, setG] = useState(0);
  const genre = genres[g] ?? "Tous";
  const liste = films.filter((f) => genre === "Tous" || f.genres.includes(genre));
  const iSalle = Math.max(0, salles.findIndex((sl) => sl.id === salleId));

  if (!tousLesFilms.length) {
    return <p className="lead">Le programme de la semaine n'est pas encore en ligne.</p>;
  }

  return (
    <>
      <div className="filtres">
        {salles.length > 1 && (
          <div className="tabs tabs-salle" style={{ "--n": salles.length } as CSSProperties} role="group" aria-label="Choisir le cinéma">
            <span className="tabs-ind" style={{ transform: `translateX(${iSalle * 100}%)` }} />
            {salles.map((sl) => (
              <button
                key={sl.id}
                type="button"
                aria-pressed={sl.id === salleId}
                onClick={() => {
                  setSalleId(sl.id);
                  setG(0);
                }}
              >
                {sl.ville}
                <small>{sl.nom}</small>
              </button>
            ))}
          </div>
        )}
        <div className="jours" role="group" aria-label="Choisir le jour">
          <button type="button" className="jour-tous" aria-pressed={!jourActif} onClick={() => setJour(null)}>
            <small>Toute la</small>
            <strong>Semaine</strong>
          </button>
          {jours.map((j) => {
            const p = partiesJour(j);
            return (
              <button key={j} type="button" aria-pressed={jourActif === j} onClick={() => setJour(j)} aria-label={`${p.semaine} ${p.numero} ${p.mois}`}>
                <small>{p.semaine}</small>
                <strong>{p.numero}</strong>
                <small>{p.mois}</small>
              </button>
            );
          })}
        </div>
        {genres.length > 2 && (
          <div className="tabs tabs-5" style={{ "--n": genres.length } as CSSProperties} role="group" aria-label="Filtrer par genre">
            <span className="tabs-ind" style={{ transform: `translateX(${g * 100}%)` }} />
            {genres.map((t, i) => (
              <button key={t} type="button" aria-pressed={i === g} onClick={() => setG(i)}>
                {t}
              </button>
            ))}
          </div>
        )}
      </div>
      {liste.length === 0 && <p className="lead">Pas de séance ce jour-là dans ce cinéma. Choisissez un autre jour.</p>}
      <div className="films">
        {liste.map((f) => {
          const sf = seances.filter((s) => s.film === f.id);
          return (
            <article className="film" key={f.id}>
              <Link className="poster" href={`/films/${f.id}`}>
                <img src={f.affiche} alt={`Affiche du film ${f.titre}`} />
                <Badges film={f} seances={sf} afrik={f.afrikfilm && salleId === "yaounde-1"} />
                <span className="go">
                  Voir la fiche du film
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
              </Link>
              <div className="film-txt">
                <h3 className="t-lg">
                  <Link href={`/films/${f.id}`}>{f.titre}</Link>
                </h3>
                <p className="film-meta">
                  <span>
                    <Clock size={14} aria-hidden="true" />
                    {duree(f.minutes)}
                  </span>
                  <span>{f.genres.join(", ")}</span>
                </p>
              </div>
              <Suspense
                fallback={
                  <Link className="tlink b-sm" href={`/films/${f.id}`}>
                    Voir les séances
                  </Link>
                }
              >
                <ProchainesSeances seances={sf} titre={f.titre} max={jourActif ? 12 : 3} sansJour={!!jourActif} />
              </Suspense>
            </article>
          );
        })}
      </div>
    </>
  );
}
