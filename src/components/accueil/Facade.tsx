"use client";

import { Ampoule } from "../Icones";
import { basculerTheme, useTheme } from "../theme";

/** Photo de salle : salle vide le jour, salle pleine la nuit. */
export default function Facade() {
  const nuit = useTheme() === "night";
  return (
    <button
      type="button"
      className="house facade hero-art"
      aria-label={nuit ? "Passer en mode jour" : "Éteindre la salle et passer en mode nuit"}
      onClick={basculerTheme}
    >
      <span className="house-in">
        <img className="d" src="/img/photo-salle.webp" alt="" />
        <img className="n" src="/img/photo-salle-pleine.webp" alt="" />
      </span>
      <span className="hintpill">
        <Ampoule />
        {nuit ? "Rallumer la salle" : "Lancer la séance"}
      </span>
    </button>
  );
}
