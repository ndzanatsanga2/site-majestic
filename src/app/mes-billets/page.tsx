import type { Metadata } from "next";
import { Suspense } from "react";
import Bandeau from "@/components/Bandeau";
import MesBillets from "@/components/MesBillets";

export const metadata: Metadata = {
  title: "Mes billets",
  description: "Retrouvez les billets réservés sur cet appareil.",
};

export default function PageMesBillets() {
  return (
    <>
      <Bandeau
        photo="bandeau-billets"
        chemin={[{ t: "Mes billets" }]}
        titre="Mes billets"
        texte="Les billets réservés sur cet appareil. Montrez le QR code à l’entrée de la salle."
      />
      <section className="sec filigrane">
        <div className="wrap">
          <Suspense fallback={<p className="b-sm">Chargement de vos billets…</p>}>
            <MesBillets />
          </Suspense>
        </div>
      </section>
    </>
  );
}
