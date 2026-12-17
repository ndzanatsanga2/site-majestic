import type { Metadata } from "next";
import { Suspense } from "react";
import Reservation from "@/components/Reservation";
import { getProgramme } from "@/lib/serveur/catalogue";

export const metadata: Metadata = {
  title: "Réserver",
  description: "Choisissez votre séance et vos places sur le plan de la salle, au Majestic Yaoundé I University ou au Majestic Bessengue à Douala.",
};

function Attente() {
  return (
    <div className="wrap stack" style={{ gap: 24, padding: "64px var(--gutter) 96px" }}>
      <h1 className="d-lg">
        Quel film, <em>quelle séance ?</em>
      </h1>
      <p className="lead">Chargement des séances…</p>
    </div>
  );
}

async function Contenu() {
  const { films, seances } = await getProgramme();
  return <Reservation films={films} seances={seances} />;
}

export default function PageReservation() {
  return (
    <Suspense fallback={<Attente />}>
      <Contenu />
    </Suspense>
  );
}
