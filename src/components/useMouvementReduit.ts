"use client";

import { useSyncExternalStore } from "react";

const REQ = "(prefers-reduced-motion: reduce)";

/** Vrai quand la personne a demandé de réduire les animations. */
export function useMouvementReduit(): boolean {
  return useSyncExternalStore(
    (f) => {
      const mq = matchMedia(REQ);
      mq.addEventListener("change", f);
      return () => mq.removeEventListener("change", f);
    },
    () => matchMedia(REQ).matches,
    () => false,
  );
}
