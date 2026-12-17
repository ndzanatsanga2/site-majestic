"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useState } from "react";
import { FILMS, GENRES } from "@/data/films";
import { Fleche } from "../Icones";

export default function Affiche() {
  const [g, setG] = useState(0);
  const liste = FILMS.filter((f) => g === 0 || f.genre === GENRES[g]);

  return (
    <>
      <div className="tabs tabs-5" style={{ "--n": GENRES.length } as CSSProperties} role="group" aria-label="Filtrer par genre">
        <span className="tabs-ind" style={{ transform: `translateX(${g * 100}%)` }} />
        {GENRES.map((t, i) => (
          <button key={t} type="button" aria-pressed={i === g} onClick={() => setG(i)}>
            {t}
          </button>
        ))}
      </div>
      <div className="films">
        {liste.map((f) => (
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
                <span className="b-sm">{f.duree}</span>
              </div>
              <p className="b-sm">
                {f.genre} · {f.classement}
                {f.relief ? " · 3D" : ""}
              </p>
            </div>
            <div className="times">
              {f.horaires.map((h) => (
                <Link
                  key={h}
                  className="chip"
                  href={`/reservation?film=${f.id}&heure=${h}`}
                  aria-label={`Réserver ${f.titre} à ${h}`}
                >
                  {h}
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
