import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Accès réservé au personnel du cinéma (contrôle des billets, encaissement, annulation).
// Le code est dans la variable d'environnement PERSONNEL_CODE ; le changer déconnecte tout le monde.
export const COOKIE_PERSONNEL = "majestic-personnel";
export const DUREE_SESSION = 12 * 3600; // secondes

function code(): string {
  return process.env.PERSONNEL_CODE ?? "";
}

export function personnelConfigure(): boolean {
  return code().length >= 8;
}

function signer(v: string): string {
  return createHmac("sha256", `majestic-personnel|${code()}`).update(v).digest("base64url");
}

function egal(a: string, b: string): boolean {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function codeCorrect(essai: string): boolean {
  return personnelConfigure() && egal(essai, code());
}

export function nouveauJeton(): string {
  const fin = String(Date.now() + DUREE_SESSION * 1000);
  return `${fin}.${signer(fin)}`;
}

export function jetonValide(jeton: string | undefined): boolean {
  if (!personnelConfigure() || !jeton) return false;
  const [fin, sig] = jeton.split(".");
  if (!fin || !sig || !(Number(fin) > Date.now())) return false;
  return egal(sig, signer(fin));
}

export async function estPersonnel(): Promise<boolean> {
  return jetonValide((await cookies()).get(COOKIE_PERSONNEL)?.value);
}
