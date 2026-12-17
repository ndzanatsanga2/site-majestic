import type { Metadata } from "next";
import Affiche from "@/components/accueil/Affiche";
import Bandeau from "@/components/Bandeau";
import { getProgramme } from "@/lib/serveur/catalogue";

export const metadata: Metadata = {
  title: "Films à l'affiche",
  description: "Les films à l'affiche cette semaine dans les cinémas Majestic de Yaoundé et Douala, avec toutes les séances.",
};

export default async function FilmsPage() {
  const { films, seances } = await getProgramme();
  return (
    <>
      <Bandeau
        photo="bandeau-films"
        chemin={[{ t: "Films" }]}
        titre="Films à l’affiche"
        texte="Choisissez votre cinéma et votre jour, puis touchez un horaire pour réserver directement."
      />
      <section className="sec filigrane">
        <div className="wrap">
          <Affiche films={films} seances={seances} />
        </div>
      </section>
    </>
  );
}
