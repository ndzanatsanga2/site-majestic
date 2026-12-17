"use client";

import { use } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { libelleJour, parJour, seancePassee, type Seance } from "@/lib/reservation";

/** Séances à venir d'un film, groupées par jour (heure de Yaoundé). */
export default function Seances({ seances, titre }: { seances: Seance[]; titre: string }) {
  use(browser("Les séances passées dépendent de l'heure actuelle."));
  const jours = parJour(seances.filter((s) => !seancePassee(s)));
  if (!jours.length) return <p className="b-sm">Aucune séance programmée pour le moment.</p>;
  return (
    <div className="days">
      {jours.map(([j, liste]) => (
        <div className="day" key={j}>
          <h3 className="t-sm">{libelleJour(j)}</h3>
          <div className="times">
            {liste.map((s) => (
              <Link key={s.id} className="chip" href={`/reservation?seance=${s.id}`} aria-label={`Réserver ${titre}, ${libelleJour(j)} à ${s.heure}`}>
                {s.heure}
                <small className="vf">{s.version}</small>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Les prochaines séances d'un film, sur la carte de l'affiche. */
export function ProchainesSeances({ seances, titre, max = 3 }: { seances: Seance[]; titre: string; max?: number }) {
  use(browser("Les séances passées dépendent de l'heure actuelle."));
  const prochaines = seances.filter((s) => !seancePassee(s)).slice(0, max);
  if (!prochaines.length) return <p className="b-sm">Plus de séance cette semaine.</p>;
  return (
    <div className="times">
      {prochaines.map((s) => (
        <Link key={s.id} className="chip" href={`/reservation?seance=${s.id}`} aria-label={`Réserver ${titre}, ${libelleJour(s.jour)} à ${s.heure}`}>
          <small>{libelleJour(s.jour)}</small>
          {s.heure}
        </Link>
      ))}
    </div>
  );
}
