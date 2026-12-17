import { lireBillet } from "@/lib/serveur/controle";

// État d'un billet (contrôle à l'entrée, synchronisation du talon détaché).
export async function GET(_: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  try {
    const billet = await lireBillet(ref.toUpperCase());
    if (!billet) return Response.json({ erreur: "Billet introuvable." }, { status: 404 });
    return Response.json({ billet }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Lecture du billet impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
