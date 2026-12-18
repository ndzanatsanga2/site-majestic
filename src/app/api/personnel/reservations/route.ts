import { reservationsDuJour } from "@/lib/serveur/controle";
import { estPersonnel } from "@/lib/serveur/personnel";

// Réservations d'un jour et d'un cinéma, pour le personnel.
export async function GET(request: Request) {
  if (!(await estPersonnel())) return Response.json({ erreur: "Réservé au personnel du cinéma." }, { status: 401 });
  const url = new URL(request.url);
  try {
    const seances = await reservationsDuJour(url.searchParams.get("jour") ?? "", url.searchParams.get("cinema") ?? "yaounde-1");
    return Response.json({ seances }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Liste des réservations impossible", e);
    return Response.json({ erreur: "Le service ne répond pas." }, { status: 500 });
  }
}
