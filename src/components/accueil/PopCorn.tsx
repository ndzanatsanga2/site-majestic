"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { Grain } from "../Icones";
import { useMouvementReduit } from "../useMouvementReduit";

type G = { id: number; st: CSSProperties };

export default function PopCorn() {
  const reduit = useMouvementReduit();
  const [n, setN] = useState(0);
  const [grains, setGrains] = useState<G[]>([]);

  const texte =
    n === 0 ? "Le maïs attend." : n < 5 ? "Ça commence à sauter." : n < 12 ? "Ça sent bon." : "Le seau déborde, il est temps de choisir un film.";

  const sauter = () => {
    const k = n + 1;
    setN(k);
    if (reduit) return;
    const ajout = [0, 1, 2, 3, 4].map((i) => ({
      id: k * 10 + i,
      st: {
        "--x": `${Math.round(Math.random() * 360 - 180)}px`,
        "--y": `${Math.round(-60 - Math.random() * 150)}px`,
        animationDelay: `${i * 30}ms`,
      } as CSSProperties,
    }));
    setGrains((g) => [...g.slice(-20), ...ajout]);
  };

  return (
    <>
      <p className="t-md" aria-live="polite">
        {texte}
      </p>
      <button type="button" className="popper" aria-label="Faire sauter le pop-corn" onClick={sauter}>
        <img src="/img/popcorn.webp" alt="" />
        {grains.map((g) => (
          <Grain key={g.id} style={g.st} />
        ))}
      </button>
    </>
  );
}
