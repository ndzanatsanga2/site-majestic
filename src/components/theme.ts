"use client";

import { useSyncExternalStore } from "react";

// Le thème (jour ou nuit) vit sur <html data-theme>, posé avant le premier affichage
// par le script de layout.tsx, et gardé dans localStorage.
export type Theme = "day" | "night";
const CLE = "majestics-theme";

const abonnes = new Set<() => void>();

function lire(): Theme {
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

export function basculerTheme() {
  const t: Theme = lire() === "night" ? "day" : "night";
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(CLE, t);
  } catch {}
  abonnes.forEach((f) => f());
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    lire,
    () => "day",
  );
}

export const SCRIPT_THEME = `try{var t=localStorage.getItem("${CLE}");if(t!=="night"&&t!=="day"){t=matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"}document.documentElement.dataset.theme=t}catch(e){}`;
