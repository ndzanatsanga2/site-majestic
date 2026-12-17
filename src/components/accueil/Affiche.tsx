"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { duree, type Film, type Seance } from "@/lib/reservation";
import { ProchainesSeances } from "../Seances";
import { Fleche } from "../Icones";

export default function Affiche({ films, seances }: { films: Film[]; seances: Seance[] }) {
  const genres = ["Tous", ...new Set(films.map((f) => f.genres[0]).filter(Boolean))];
  const [g, setG] = useState(0);
  const liste = films.filter((f) => g === 0 || f.genres.includes(genres[g]));

  if (!films.length) {
    return <p className="lead">Le programme de la semaine arrive bientôt.</p>;
  }

  return (
    <>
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
                  {f.genres.join(", ")} · {sf[0]?.version ?? "VF"}
                  {f.afrikfilm ? " · AFRIKFILM" : ""}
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
