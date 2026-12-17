"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { SALLES, type SalleId } from "@/data/cinema";
import { duree, type Film, type Seance } from "@/lib/reservation";
import { ProchainesSeances } from "../Seances";
import { Fleche } from "../Icones";

export default function Affiche({ films: tousLesFilms, seances: toutesLesSeances }: { films: Film[]; seances: Seance[] }) {
  // Une affiche par ville : le spectateur ne voit que les séances du cinéma où il va.
  const salles = SALLES.filter((sl) => toutesLesSeances.some((s) => s.cinema === sl.id));
  const [salleId, setSalleId] = useState<SalleId>(salles[0]?.id ?? SALLES[0].id);
  const seances = toutesLesSeances.filter((s) => s.cinema === salleId);
  const films = tousLesFilms.filter((f) => seances.some((s) => s.film === f.id));
  const genres = ["Tous", ...new Set(films.map((f) => f.genres[0]).filter(Boolean))];
  const [g, setG] = useState(0);
  const genre = genres[g] ?? "Tous";
  const liste = films.filter((f) => genre === "Tous" || f.genres.includes(genre));
  const iSalle = Math.max(0, salles.findIndex((sl) => sl.id === salleId));

  if (!tousLesFilms.length) {
    return <p className="lead">Le programme de la semaine arrive bientôt.</p>;
  }

  return (
    <>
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
      <div className="films">
        {liste.map((f) => {
          const sf = seances.filter((s) => s.film === f.id);
          return (
            <article className="film" key={f.id}>
              <Link className="poster" href={`/films/${f.id}`}>
                <img src={f.affiche} alt={`Affiche du film ${f.titre}`} />
                <span className="go">
                  Voir la fiche
                  <Fleche />
                </span>
              </Link>
              <div>
                <div className="film-h">
                  <h3 className="t-lg">{f.titre}</h3>
                  <span className="b-sm">{duree(f.minutes)}</span>
                </div>
                <p className="b-sm">
                  {f.genres.join(", ")} · {[...new Set(sf.map((s) => s.version))].join(", ") || "VF"}
                  {sf.some((s) => s.relief) ? " · 3D" : ""}
                  {f.afrikfilm && salleId === "yaounde-1" ? " · AFRIKFILM" : ""}
                </p>
              </div>
              <Suspense
                fallback={
                  <Link className="tlink b-sm" href={`/films/${f.id}`}>
                    Voir les séances
                  </Link>
                }
              >
                <ProchainesSeances seances={sf} titre={f.titre} />
              </Suspense>
            </article>
          );
        })}
      </div>
    </>
  );
}
