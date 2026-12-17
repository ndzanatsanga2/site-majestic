import type { Metadata } from "next";
import { Suspense } from "react";
import Reservation from "@/components/Reservation";

export const metadata: Metadata = {
  title: "Réserver",
  description: "Choisissez votre film, votre séance et vos places sur le plan de la salle du Majestics.",
};

function Attente() {
  return (
    <div className="wrap stack" style={{ gap: 24, padding: "64px var(--gutter) 96px" }}>
      <h1 className="d-lg">
        Quel film, <em>quelle heure ?</em>
      </h1>
      <p className="lead">Chargement des séances…</p>
    </div>
  );
}

export default function PageReservation() {
  return (
    <Suspense fallback={<Attente />}>
      <Reservation />
    </Suspense>
  );
}
