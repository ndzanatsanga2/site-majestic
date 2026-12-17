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
      cache = Array.isArray(v) ? v : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

function ecrire(liste: Billet[]) {
  try {
    localStorage.setItem(CLE, JSON.stringify(liste));
  } catch {}
  abonnes.forEach((f) => f());
}

export function ajouterBillet(b: Billet) {
  ecrire([b, ...lire().filter((x) => x.ref !== b.ref)]);
}

export function supprimerBillet(ref: string) {
  ecrire(lire().filter((x) => x.ref !== ref));
}

export function useMesBillets(): Billet[] {
  return useSyncExternalStore(
    (f) => {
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

/** Sièges que cet appareil a déjà réservés pour une séance (ils apparaissent pris). */
export function siegesDejaReserves(liste: Billet[], film: string, jour: string, heure: string): string[] {
  return liste.filter((b) => b.film === film && b.jour === jour && b.heure === heure).flatMap((b) => b.sieges);
}
