import { lireBillet } from "@/lib/serveur/controle";
import { autoriser, ipDe, tropDeRequetes } from "@/lib/serveur/limites";
import { estPersonnel } from "@/lib/serveur/personnel";

// État d'un billet (contrôle à l'entrée, suivi du talon sur le téléphone du client).
// Nom, téléphone et montant : seulement pour le personnel connecté.
export async function GET(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  try {
    const personnel = await estPersonnel();
    if (!personnel && !(await autoriser(`billet:${ipDe(request)}`, 60, 60))) return tropDeRequetes();
    const billet = await lireBillet(ref.toUpperCase(), personnel);
    if (!billet) return Response.json({ erreur: "Billet introuvable." }, { status: 404 });
    return Response.json({ billet, personnel }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Lecture du billet impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
