"use client";

import { useSyncExternalStore } from "react";
import type { Billet } from "./reservation";

// Les billets achetés sont gardés sur l'appareil (localStorage).
const CLE = "majestics-billets";
const abonnes = new Set<() => void>();
let brut: string | null = null;
let cache: Billet[] = [];
const VIDE: Billet[] = [];

function lire(): Billet[] {
  let r: string | null = null;
  try {
    r = localStorage.getItem(CLE);
  } catch {}
  if (r !== brut) {
    brut = r;
    try {
      const v = r ? JSON.parse(r) : [];
      // Les billets de l'ancienne version du site (sans titre ni date) sont ignorés.
      cache = Array.isArray(v)
        ? v.filter((b) => b && typeof b.titre === "string" && typeof b.debut === "string").map(sansCoordonnees)
        : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

// Le téléphone ne garde pas l'e-mail ni le numéro : inutiles pour afficher le billet.
function sansCoordonnees(b: Billet): Billet {
  return b.email || b.telephone ? { ...b, email: "", telephone: "" } : b;
}

function ecrire(liste: Billet[]) {
  try {
    localStorage.setItem(CLE, JSON.stringify(liste.map(sansCoordonnees)));
  } catch {}
  abonnes.forEach((f) => f());
}

export function ajouterBillet(b: Billet) {
  ecrire([b, ...lire().filter((x) => x.ref !== b.ref)]);
}

export function supprimerBillet(ref: string) {
  ecrire(lire().filter((x) => x.ref !== ref));
}

/** Met à jour un billet gardé sur l'appareil (statut suivi depuis la billetterie). */
export function majBillet(ref: string, champs: Partial<Pick<Billet, "statut" | "utiliseLe">>) {
  ecrire(lire().map((x) => (x.ref === ref ? { ...x, ...champs } : x)));
}

/** Efface les coordonnées des billets enregistrés par les anciennes versions du site. */
function nettoyer() {
  try {
    const r = localStorage.getItem(CLE);
    if (r && /"(email|telephone)":"[^"]/.test(r)) ecrire(lire());
  } catch {}
}

export function useMesBillets(): Billet[] {
  return useSyncExternalStore(
    (f) => {
      nettoyer();
      abonnes.add(f);
      const surStockage = (e: StorageEvent) => e.key === CLE && f();
      window.addEventListener("storage", surStockage);
      return () => {
        abonnes.delete(f);
        window.removeEventListener("storage", surStockage);
      };
    },
    lire,
    () => VIDE,
  );
}

/** Talon détaché : définitif, enregistré sur l'appareil. */
export function marquerUtilise(ref: string, quand: string) {
  ecrire(lire().map((x) => (x.ref === ref && !x.utiliseLe ? { ...x, utiliseLe: quand } : x)));
}
