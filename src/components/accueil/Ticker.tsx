"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FILMS } from "@/data/films";
import { Lecture, Pause } from "../Icones";
import { useMouvementReduit } from "../useMouvementReduit";

const EXTRAS = [
  { t: "Pop-corn chaud", img: "/img/popcorn.webp" },
  { t: "Places numérotées", img: "/img/siege.webp" },
  { t: "Billet sur téléphone", img: "/img/billet.webp" },
];

export default function Ticker() {
  const router = useRouter();
  const reduit = useMouvementReduit();
  const [stop, setStop] = useState(false);
  const arrete = stop || reduit;

  const items: { t: string; img: string; raw?: boolean; href: string }[] = [];
  FILMS.forEach((f, i) => {
    items.push({ t: f.titre, img: f.affiche, href: `/films/${f.id}` });
    if (i % 2) items.push({ ...EXTRAS[(i - 1) / 2], raw: true, href: "/reservation" });
  });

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
    <section className="ticker" aria-label="Films à l’affiche" data-paused={String(arrete)}>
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
