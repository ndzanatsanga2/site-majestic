import { baseConfiguree } from "@/lib/serveur/db";
import { siegesPris } from "@/lib/serveur/reservations";

// Sièges déjà réservés pour une séance, toujours à jour (jamais mis en cache).
export async function GET(_req: Request, ctx: RouteContext<"/api/seances/[id]/sieges">) {
  const id = Math.floor(Number((await ctx.params).id));
  if (!id) return Response.json({ erreur: "Séance inconnue." }, { status: 404 });
  try {
    return Response.json(
      { pris: await siegesPris(id), ouvert: baseConfiguree() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("Sièges indisponibles", e);
    return Response.json({ erreur: "Plan de salle indisponible." }, { status: 500 });
  }
}
