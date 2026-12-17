import type { Metadata } from "next";
import Affiche from "@/components/accueil/Affiche";
import { getProgramme } from "@/lib/serveur/catalogue";

export const metadata: Metadata = {
  title: "Films à l'affiche",
  description: "Les films à l'affiche cette semaine dans les cinémas Majestic de Yaoundé et Douala, avec toutes les séances.",
};

export default async function FilmsPage() {
  const { films, seances } = await getProgramme();
  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <div className="page-head">
        <h1 className="d-xl">
          À l’affiche <em>cette semaine</em>
        </h1>
        <p className="lead">Ouvrez une fiche pour toutes les séances, ou touchez un horaire pour réserver directement.</p>
      </div>
      <Affiche films={films} seances={seances} />
    </div>
  );
}
