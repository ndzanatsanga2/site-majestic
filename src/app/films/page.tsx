import type { Metadata } from "next";
import Affiche from "@/components/accueil/Affiche";

export const metadata: Metadata = {
  title: "Films à l'affiche",
  description: "Tous les films à l'affiche au cinéma Majestics de Yaoundé, avec leurs horaires.",
};

export default function FilmsPage() {
  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <div className="page-head">
        <h1 className="d-xl">
          À l’affiche <em>cette semaine</em>
        </h1>
        <p className="lead">Filtrez par genre, ouvrez une fiche, ou touchez un horaire pour réserver directement.</p>
      </div>
      <Affiche />
    </div>
  );
}
