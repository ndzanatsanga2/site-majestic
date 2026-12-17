import Link from "next/link";
import Facade from "@/components/accueil/Facade";
import Ticker from "@/components/accueil/Ticker";
import Affiche from "@/components/accueil/Affiche";
import Projecteur from "@/components/accueil/Projecteur";
import PopCorn from "@/components/accueil/PopCorn";
import Faq from "@/components/Faq";
import { Fleche } from "@/components/Icones";
import { CINEMA } from "@/data/cinema";
import { fcfa, TARIFS } from "@/data/tarifs";
import { getProgramme } from "@/lib/serveur/catalogue";

const ETAPES = [
  { t: "La séance", img: "/img/clap.webp" },
  { t: "Les places", img: "/img/siege.webp" },
  { t: "Le pop-corn", img: "/img/popcorn.webp" },
  { t: "Le billet", img: "/img/billet.webp" },
];

export default async function Accueil() {
  const { films, seances } = await getProgramme();
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="cap">{CINEMA.nomComplet}</p>
            <h1 className="d-xl">
              Le cinéma <em>du campus</em>
            </h1>
            <p className="lead">
              Les dernières sorties en version française, au cœur de l’Université de Yaoundé I à Ngoa-Ekélé. Choisissez votre séance
              et votre place, réglez au guichet.
            </p>
            <Link className="btn btn-p" href="/reservation">
              Réserver ma place
              <Fleche />
            </Link>
          </div>
          <Facade />
          <ol className="hero-steps">
            {ETAPES.map((e, i) => (
              <li key={e.t}>
                <Link className="hstep cell" href="/reservation">
                  <img className="ic-img" src={e.img} alt="" />
                  <span>{e.t}</span>
                  <span className="cell-no">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Ticker films={films} />

      <section className="sec" id="affiche">
        <div className="wrap">
          <div className="head">
            <h2 className="d-lg">À l’affiche cette semaine</h2>
            <p className="lead">Touchez une séance, vous êtes déjà dans la salle.</p>
          </div>
          <Affiche films={films} seances={seances} />
        </div>
      </section>

      {films.length > 0 && (
        <section className="sec" id="projecteur" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Projecteur films={films} />
          </div>
        </section>
      )}

      <section className="sec sec-card">
        <div className="wrap split salle-zone">
          <div className="stack" style={{ gap: 24, alignItems: "flex-start" }}>
            <h2 className="d-lg">
              Une salle <em>de {CINEMA.places} places</em>
            </h2>
            <p className="lead">
              L’ancienne salle CanalOlympia du campus, rouverte en 2026 par le réseau Majestic, pionnier du cinéma en Côte d’Ivoire
              depuis 2015. Les films sortent ici en même temps qu’en Europe, et les productions africaines ont leur tarif :
              AFRIKFILM.
            </p>
            <ul className="facts" aria-label="La salle en bref">
              <li>Standard {fcfa(TARIFS[0].prix)}</li>
              <li>Étudiants UY1 {fcfa(TARIFS[2].prix)}</li>
              <li>Location pour vos événements</li>
            </ul>
            <Link className="btn btn-s" href="/contact">
              Venir au Majestic
            </Link>
          </div>
          <figure className="salle-photos">
            <img src="/img/photo-spectateurs.webp" alt="Un couple de spectateurs, lunettes 3D sur le nez, dans une salle de cinéma" />
            <img src="/img/photo-fauteuils.webp" alt="Rangées de fauteuils rouges dans une salle de cinéma" />
          </figure>
        </div>
      </section>

      <section className="sec">
        <div className="wrap pop-zone">
          <div className="stack" style={{ gap: 24, alignItems: "flex-start" }}>
            <h2 className="d-lg">
              Faites sauter <em>le pop-corn</em>
            </h2>
            <p className="lead">
              Appuyez sur le seau. Ça ne sert à rien, mais ça met dans l’ambiance. Le vrai, à partir de 1 000 FCFA, s’ajoute pendant la
              réservation et vous attend au comptoir.
            </p>
          </div>
          <div className="stack" style={{ gap: 16, alignItems: "center" }}>
            <PopCorn />
          </div>
        </div>
      </section>

      <section className="sec" id="questions">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Avant le film</h2>
            <p className="lead">Les réponses aux questions qu’on pose au guichet.</p>
          </div>
          <Faq />
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta">
            <div className="stack" style={{ gap: 12 }}>
              <h2 className="d-lg">La salle s’éteint bientôt</h2>
              <p className="lead">Il ne manque que vous.</p>
            </div>
            <Link className="btn btn-c" href="/reservation">
              Choisir ma place
              <Fleche />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
