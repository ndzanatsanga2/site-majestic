import type { Metadata } from "next";
import { Suspense } from "react";
import MesBillets from "@/components/MesBillets";

export const metadata: Metadata = {
  title: "Mes billets",
  description: "Retrouvez les billets réservés sur cet appareil.",
};

export default function PageMesBillets() {
  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <div className="page-head">
        <h1 className="d-xl">
          Mes <em>billets</em>
        </h1>
        <p className="lead">Les billets réservés sur cet appareil. Montrez le QR code à l’entrée de la salle.</p>
      </div>
      <Suspense fallback={<p className="b-sm">Chargement de vos billets…</p>}>
        <MesBillets />
      </Suspense>
    </div>
  );
}
