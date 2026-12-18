import type { Commande } from "@/lib/reservation";
import { reserver } from "@/lib/serveur/reservations";
import { autoriser, ipDe, origineAutorisee, tropDeRequetes } from "@/lib/serveur/limites";

// Enregistre une réservation. Le prix est recalculé et les sièges vérifiés côté serveur,
// sans faire confiance au navigateur.
export async function POST(request: Request) {
  if (!origineAutorisee(request)) return Response.json({ erreurs: { serveur: "Requête refusée." } }, { status: 403 });
  // Anti-abus : un même accès Internet ne peut pas bloquer toute une salle.
  // Limites larges : beaucoup de clients partagent la même adresse IP sur les réseaux mobiles.
  try {
    const ip = ipDe(request);
    if (!(await autoriser(`resa:${ip}:10m`, 10, 600)) || !(await autoriser(`resa:${ip}:j`, 40, 86400))) {
      return tropDeRequetes("Trop de réservations depuis cet accès Internet. Réessayez plus tard ou réservez au guichet.");
    }
  } catch (e) {
    console.error("Limite de réservations indisponible", e);
  }
  let corps: unknown;
  try {
    corps = await request.json();
  } catch {
    return Response.json({ erreurs: { serveur: "Requête illisible." } }, { status: 400 });
  }
  const c = (corps ?? {}) as Partial<Commande>;
  const commande: Commande = {
    seance: Math.floor(Number(c.seance)) || 0,
    sieges: Array.isArray(c.sieges) ? c.sieges.map(String).slice(0, 20) : [],
    billets: nettoyer(c.billets),
    snacks: nettoyer(c.snacks),
    nom: String(c.nom ?? "").slice(0, 120),
    email: String(c.email ?? "").slice(0, 200),
    telephone: String(c.telephone ?? "").slice(0, 30),
    paiement: (c.paiement ?? "guichet") as Commande["paiement"],
  };

  try {
    const r = await reserver(commande);
    if (!r.ok) return Response.json({ erreurs: r.erreurs }, { status: r.statut });
    return Response.json({ billet: r.billet }, { status: 201 });
  } catch (e) {
    console.error("Réservation impossible", e);
    return Response.json({ erreurs: { serveur: "Le service de réservation ne répond pas. Réessayez dans un instant." } }, { status: 500 });
  }
}

function nettoyer(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === "object") {
    for (const [k, n] of Object.entries(v)) {
      const x = Math.floor(Number(n));
      if (/^[a-z-]{1,30}$/.test(k) && Number.isFinite(x) && x > 0 && x <= 20) out[k] = x;
    }
  }
  return out;
}
