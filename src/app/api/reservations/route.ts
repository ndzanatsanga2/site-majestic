import {
  detailPrix,
  nouvelleReference,
  verifierCommande,
  type Billet,
  type Commande,
} from "@/lib/reservation";

// Vérifie une commande et recalcule son prix côté serveur, sans faire confiance au navigateur.
// Il n'y a pas encore de base de données ni de vrai paiement : la réservation est confirmée
// et renvoyée au navigateur, qui la garde dans « Mes billets ».
export async function POST(request: Request) {
  let corps: unknown;
  try {
    corps = await request.json();
  } catch {
    return Response.json({ erreurs: { film: "Requête illisible." } }, { status: 400 });
  }
  const c = corps as Partial<Commande>;
  const commande: Commande = {
    film: String(c.film ?? ""),
    jour: String(c.jour ?? ""),
    heure: String(c.heure ?? ""),
    sieges: Array.isArray(c.sieges) ? c.sieges.map(String).slice(0, 20) : [],
    billets: nettoyer(c.billets),
    snacks: nettoyer(c.snacks),
    nom: String(c.nom ?? "").slice(0, 120),
    email: String(c.email ?? "").slice(0, 200),
    telephone: String(c.telephone ?? "").slice(0, 30),
    paiement: (c.paiement ?? "guichet") as Commande["paiement"],
  };

  const erreurs = verifierCommande(commande);
  if (Object.keys(erreurs).length) {
    return Response.json({ erreurs }, { status: 422 });
  }

  const billet: Billet = {
    ...commande,
    sieges: [...commande.sieges].sort(),
    ref: nouvelleReference(),
    total: detailPrix(commande).total,
    creeLe: new Date().toISOString(),
    // Paiement mobile simulé : à brancher sur Orange Money / MTN MoMo.
    statut: commande.paiement === "guichet" ? "a-regler" : "paye",
  };
  return Response.json({ billet }, { status: 201 });
}

function nettoyer(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (v && typeof v === "object") {
    for (const [k, n] of Object.entries(v)) {
      const x = Math.floor(Number(n));
      if (Number.isFinite(x) && x > 0 && x <= 20) out[k] = x;
    }
  }
  return out;
}
