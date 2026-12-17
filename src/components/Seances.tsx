"use client";

import { use } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { trouverFilm } from "@/data/films";
import { joursOuverts, libelleJour, seancePassee } from "@/lib/reservation";

/** Séances des 7 prochains jours, calculées à l'heure de Yaoundé. */
export default function Seances({ filmId }: { filmId: string }) {
  use(browser("Les séances dépendent de la date du jour."));
  const film = trouverFilm(filmId);
  if (!film) return null;
  return (
    <div className="days">
      {joursOuverts().map((j) => (
        <div className="day" key={j}>
          <h3 className="t-sm">{libelleJour(j)}</h3>
          <div className="times">
            {film.horaires.map((h) => {
              const passe = seancePassee(j, h);
              return passe ? (
                <span key={h} className="chip" aria-disabled="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="sr-only">Passée : </span>
                  {h}
                </span>
              ) : (
                <Link key={h} className="chip" href={`/reservation?film=${film.id}&jour=${j}&heure=${h}`} aria-label={`${libelleJour(j)} à ${h}`}>
                  {h}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
