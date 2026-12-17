import Link from "next/link";
import Facade from "@/components/accueil/Facade";
import Ticker from "@/components/accueil/Ticker";
import Affiche from "@/components/accueil/Affiche";
import Projecteur from "@/components/accueil/Projecteur";
import PopCorn from "@/components/accueil/PopCorn";
import Faq from "@/components/Faq";
import { Fleche } from "@/components/Icones";

const ETAPES = [
  { t: "Le film", img: "/img/clap.webp" },
  { t: "Les places", img: "/img/siege.webp" },
  { t: "Le pop-corn", img: "/img/popcorn.webp" },
  { t: "Le billet", img: "/img/billet.webp" },
];

export default function Accueil() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 className="d-xl">
              Votre soirée ciné <em>commence ici</em>
            </h1>
            <p className="lead">
              Choisissez un film, posez-vous sur le plan de la salle et gardez votre billet dans la poche. Sans faire la
              queue au guichet du Majestics.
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

      <Ticker />

      <section className="sec" id="affiche">
        <div className="wrap">
          <div className="head">
            <h2 className="d-lg">À l’affiche</h2>
            <p className="lead">Touchez un horaire, vous êtes déjà dans la salle.</p>
          </div>
          <Affiche />
        </div>
      </section>

      <section className="sec" id="projecteur" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Projecteur />
        </div>
      </section>

      <section className="sec sec-card">
        <div className="wrap pop-zone">
          <div className="stack" style={{ gap: 24, alignItems: "flex-start" }}>
            <h2 className="d-lg">
              Faites sauter <em>le pop-corn</em>
            </h2>
            <p className="lead">
              Appuyez sur le seau. Ça ne sert à rien, mais ça met dans l’ambiance. Le vrai s’ajoute pendant la réservation
              et vous attend au comptoir.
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
