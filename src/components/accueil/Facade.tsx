"use client";

import { Ampoule } from "../Icones";
import { basculerTheme, useTheme } from "../theme";

export default function Facade() {
  const nuit = useTheme() === "night";
  return (
    <button
      type="button"
      className="house facade hero-art"
      aria-label={nuit ? "Passer en mode jour" : "Allumer la façade et passer en mode nuit"}
      onClick={basculerTheme}
    >
      <span className="house-in">
        <img className="d" src="/img/facade-jour.webp" alt="" />
        <img className="n" src="/img/facade-nuit.webp" alt="" />
      </span>
      <span className="hintpill">
        <Ampoule />
        {nuit ? "Rallumer le jour" : "Allumer la façade"}
      </span>
    </button>
  );
}
