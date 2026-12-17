"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { duree, type Film } from "@/lib/reservation";
import { Fleche, Lecture, Pause, Precedent, Suivant } from "../Icones";
import { useMouvementReduit } from "../useMouvementReduit";

const DUREE = 6000;

export default function Projecteur({ films: FILMS }: { films: Film[] }) {
  const reduit = useMouvementReduit();
  const [i, setI] = useState(0);
  const [stop, setStop] = useState(false);
  const [survol, setSurvol] = useState(false);
  const reste = useRef(DUREE);
  const arrete = stop || reduit;

  const aller = (n: number) => {
    reste.current = DUREE;
    setI((n + FILMS.length) % FILMS.length);
  };

  useEffect(() => {
    const t = setInterval(() => {
      if (arrete || survol || document.hidden) return;
      reste.current -= 200;
      if (reste.current <= 0) {
        reste.current = DUREE;
        setI((x) => (x + 1) % FILMS.length);
      }
    }, 200);
    return () => clearInterval(t);
  }, [arrete, survol, FILMS.length]);

  const f = FILMS[i % Math.max(1, FILMS.length)];
  if (!f) return null;
  return (
    <div
      className="panel"
      data-paused={String(arrete || survol)}
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      aria-roledescription="carrousel"
    >
      <div className="spot" key={f.id} aria-live={arrete ? "polite" : "off"}>
        <div className="spot-art">
          <img src={f.affiche} alt={`Affiche du film ${f.titre}`} />
        </div>
        <div className="spot-txt">
          <span className="cap">
            {f.genres.join(", ")}, {duree(f.minutes)}
          </span>
          <h2 className="d-xl" style={{ color: "var(--on-dark)" }}>
            {f.titre}
          </h2>
          <p className="lead">{f.synopsis}</p>
          <Link className="btn btn-p" href={`/films/${f.id}`}>
            Voir les séances
            <Fleche />
          </Link>
        </div>
      </div>
      <div className="spot-nav">
        <button type="button" className="rnd" aria-label="Film précédent" onClick={() => aller(i - 1)}>
          <Precedent />
        </button>
        {FILMS.map((x, k) => (
          <button key={x.id} type="button" className="bar" aria-label={`Voir ${x.titre}`} aria-current={k === i || undefined} onClick={() => aller(k)}>
            <i>
              <b key={k === i ? `run-${i}` : k} data-s={k < i ? "done" : k === i ? "run" : "todo"} />
            </i>
          </button>
        ))}
        <button type="button" className="rnd" aria-label="Film suivant" onClick={() => aller(i + 1)}>
          <Suivant />
        </button>
        <button
          type="button"
          className="rnd"
          aria-label={arrete ? "Relancer le défilement" : "Arrêter le défilement"}
          onClick={() => setStop(!stop)}
        >
          {arrete ? <Lecture size={20} /> : <Pause size={20} />}
        </button>
      </div>
    </div>
  );
}
