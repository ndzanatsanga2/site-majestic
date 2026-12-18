import { annuler, encaisser } from "@/lib/serveur/controle";
import { origineAutorisee } from "@/lib/serveur/limites";
import { estPersonnel } from "@/lib/serveur/personnel";

// Encaisser ou annuler une réservation (personnel).
export async function POST(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  if (!origineAutorisee(request)) return Response.json({ erreur: "Requête refusée." }, { status: 403 });
  if (!(await estPersonnel())) return Response.json({ erreur: "Réservé au personnel du cinéma." }, { status: 401 });
  const ref = (await params).ref.toUpperCase();
  const { action } = (await request.json().catch(() => ({}))) as { action?: unknown };
  try {
    const r = action === "encaisser" ? await encaisser(ref) : action === "annuler" ? await annuler(ref) : null;
    if (!r) return Response.json({ erreur: "Action inconnue." }, { status: 400 });
    return Response.json({ billet: r.billet, erreur: r.erreur }, { status: r.statut ?? 200 });
  } catch (e) {
    console.error("Action personnel impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
