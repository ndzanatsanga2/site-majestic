"use client";

import { use } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { salle } from "@/data/cinema";
import { libelleJour, libelleVersion, parJour, parSalle, seancePassee, type Seance } from "@/lib/reservation";

/** Séances à venir d'un film, par cinéma puis par jour (heure du Cameroun). */
export default function Seances({ seances, titre }: { seances: Seance[]; titre: string }) {
  use(browser("Les séances passées dépendent de l'heure actuelle."));
  const salles = parSalle(seances.filter((s) => !seancePassee(s)));
  if (!salles.length) return <p className="b-sm">Aucune séance programmée pour le moment.</p>;
  return (
    <div className="stack" style={{ gap: 32 }}>
      {salles.map(([id, liste]) => {
        const sl = salle(id);
        return (
          <section className="stack" style={{ gap: 12 }} key={id} aria-label={sl.nomComplet}>
            {salles.length > 1 && (
              <h3 className="t-md salle-titre">
                {sl.ville} <small>{sl.nomComplet}</small>
              </h3>
            )}
            <div className="days">
              {parJour(liste).map(([j, duJour]) => (
                <div className="day" key={j}>
                  <h4 className="t-sm">{libelleJour(j)}</h4>
                  <div className="times">
                    {duJour.map((s) => (
                      <Link
                        key={s.id}
                        className="chip"
                        href={`/reservation?seance=${s.id}`}
                        aria-label={`Réserver ${titre} à ${sl.ville}, ${libelleJour(j)} à ${s.heure}, ${libelleVersion(s)}`}
                      >
                        {s.heure}
                        <small className="vf">{libelleVersion(s)}</small>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Les prochaines séances d'un film, sur la carte de l'affiche. */
export function ProchainesSeances({
  seances,
  titre,
  max = 3,
  sansJour = false,
}: {
  seances: Seance[];
  titre: string;
  max?: number;
  /** Quand un jour est déjà choisi au-dessus, on n'affiche que l'heure. */
  sansJour?: boolean;
}) {
  use(browser("Les séances passées dépendent de l'heure actuelle."));
  const prochaines = seances.filter((s) => !seancePassee(s)).slice(0, max);
  if (!prochaines.length) return <p className="b-sm">Plus de séance cette semaine.</p>;
  return (
    <div className={sansJour ? "times times-jour" : "times"}>
      {prochaines.map((s) => (
        <Link
          key={s.id}
          className="chip"
          href={`/reservation?seance=${s.id}`}
          aria-label={`Réserver ${titre} à ${salle(s.cinema).ville}, ${libelleJour(s.jour)} à ${s.heure}, ${libelleVersion(s)}`}
        >
          {!sansJour && <small>{libelleJour(s.jour)}</small>}
          {s.heure}
          {s.relief || s.version !== "VF" ? <small className="vf">{libelleVersion(s)}</small> : null}
        </Link>
      ))}
    </div>
  );
}
