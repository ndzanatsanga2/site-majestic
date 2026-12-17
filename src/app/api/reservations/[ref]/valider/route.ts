import { validerBillet } from "@/lib/serveur/controle";

// Détache le talon : définitif, le billet ne peut plus servir.
export async function POST(_: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  try {
    const { billet, deja } = await validerBillet(ref.toUpperCase());
    if (!billet) return Response.json({ erreur: "Billet introuvable." }, { status: 404 });
    if (billet.statut === "annule") return Response.json({ erreur: "Cette réservation est annulée.", billet }, { status: 409 });
    return Response.json({ billet, deja });
  } catch (e) {
    console.error("Validation du billet impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
