import type { Metadata } from "next";
import Link from "next/link";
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
      <h1 className="d-lg">Choisissez votre séance</h1>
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
    <>
      <div className="bandeau bandeau-mince">
        <img
          className="bandeau-img"
          src="/img/bandeau-reservation.webp"
          srcSet="/img/bandeau-reservation-m.webp 960w, /img/bandeau-reservation.webp 1920w"
          sizes="100vw"
          alt=""
        />
        <div className="wrap bandeau-in">
          <nav className="crumb" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            <span className="crumb-pas">
              <span aria-hidden="true">/</span>
              <span aria-current="page">Réservation</span>
            </span>
          </nav>
          <p className="bandeau-titre">Réservation</p>
        </div>
      </div>
      <div className="filigrane">
        <Suspense fallback={<Attente />}>
          <Contenu />
        </Suspense>
      </div>
    </>
  );
}
