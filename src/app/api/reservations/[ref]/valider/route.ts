import { validerBillet } from "@/lib/serveur/controle";
import { origineAutorisee } from "@/lib/serveur/limites";
import { estPersonnel } from "@/lib/serveur/personnel";

// Valide l'entrée et détache le talon : personnel connecté uniquement, définitif.
export async function POST(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  if (!origineAutorisee(request)) return Response.json({ erreur: "Requête refusée." }, { status: 403 });
  if (!(await estPersonnel())) return Response.json({ erreur: "Réservé au personnel du cinéma." }, { status: 401 });
  const { ref } = await params;
  const corps = (await request.json().catch(() => ({}))) as { paye?: unknown };
  try {
    const r = await validerBillet(ref.toUpperCase(), corps.paye === true);
    return Response.json({ billet: r.billet, deja: r.deja, erreur: r.erreur }, { status: r.statut ?? 200 });
  } catch (e) {
    console.error("Validation du billet impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
