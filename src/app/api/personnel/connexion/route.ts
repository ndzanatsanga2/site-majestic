import { cookies } from "next/headers";
import { autoriser, ipDe, origineAutorisee, tropDeRequetes } from "@/lib/serveur/limites";
import { codeCorrect, COOKIE_PERSONNEL, DUREE_SESSION, nouveauJeton, personnelConfigure } from "@/lib/serveur/personnel";

export async function POST(request: Request) {
  if (!origineAutorisee(request)) return Response.json({ erreur: "Requête refusée." }, { status: 403 });
  if (!personnelConfigure()) return Response.json({ erreur: "L'accès du personnel n'est pas configuré." }, { status: 503 });
  // 5 essais par quart d'heure et par adresse IP.
  if (!(await autoriser(`connexion:${ipDe(request)}`, 5, 900))) return tropDeRequetes("Trop d'essais. Réessayez dans un quart d'heure.");
  const { code } = (await request.json().catch(() => ({}))) as { code?: unknown };
  if (typeof code !== "string" || !codeCorrect(code.trim())) {
    return Response.json({ erreur: "Code incorrect." }, { status: 401 });
  }
  (await cookies()).set(COOKIE_PERSONNEL, nouveauJeton(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DUREE_SESSION,
  });
  return Response.json({ personnel: true });
}
