"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Film } from "@/lib/reservation";
import { Lecture, Pause } from "../Icones";
import { useMouvementReduit } from "../useMouvementReduit";

const EXTRAS = [
  { t: "Pop-corn Majestic", img: "/img/popcorn.webp" },
  { t: "Yaoundé et Douala", img: "/img/siege.webp" },
  { t: "Étudiants : 1 500 FCFA", img: "/img/billet.webp" },
];

export default function Ticker({ films }: { films: Film[] }) {
  const router = useRouter();
  const reduit = useMouvementReduit();
  const [stop, setStop] = useState(false);
  const arrete = stop || reduit;

  const items: { t: string; img: string; raw?: boolean; href: string }[] = [];
  // Les films alternent avec les petits plus de la salle, sur au moins deux tours.
  const n = Math.max(films.length, EXTRAS.length);
  for (let k = 0; k < n * 2; k++) {
    const f = films[k % Math.max(1, films.length)];
    if (f) items.push({ t: f.titre, img: f.affiche, href: `/films/${f.id}` });
    const e = EXTRAS[k % EXTRAS.length];
    items.push({ ...e, raw: true, href: "/reservation" });
  }

  const liste = (cache: boolean) => (
    <ul aria-hidden={cache || undefined}>
      {items.map((s, i) => (
        <li key={i}>
          <button type="button" tabIndex={cache ? -1 : undefined} onClick={() => router.push(s.href)}>
            <img className={s.raw ? "raw" : "fil"} src={s.img} alt="" />
            <span>{s.t}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="ticker" aria-label="Films à l'affiche" data-paused={String(arrete)}>
      <div className="ticker-view">
        <div className="ticker-track">
          {liste(false)}
          {liste(true)}
        </div>
      </div>
      <button
        type="button"
        className="ticker-stop"
        aria-label={arrete ? "Relancer le défilement" : "Arrêter le défilement"}
        onClick={() => setStop(!arrete)}
      >
        {arrete ? <Lecture /> : <Pause />}
      </button>
    </section>
  );
}
