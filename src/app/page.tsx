import Link from "next/link";
import { Armchair, ArrowRight, Clapperboard, Glasses, MapPin, Popcorn, QrCode, Users } from "lucide-react";
import Ticker from "@/components/accueil/Ticker";
import Affiche from "@/components/accueil/Affiche";
import Projecteur from "@/components/accueil/Projecteur";
import ReservationRapide from "@/components/accueil/ReservationRapide";
import Faq from "@/components/Faq";
import { SALLES } from "@/data/cinema";
import { fcfa, SNACKS, TARIFS } from "@/data/tarifs";
import { getProgramme } from "@/lib/serveur/catalogue";

const ETAPES = [
  { t: "Choisissez votre séance", d: "Le cinéma, le film, le jour et l’heure.", Icone: Clapperboard },
  { t: "Choisissez vos places", d: "Sur le plan de la salle, siège par siège.", Icone: Armchair },
  { t: "Ajoutez la confiserie", d: "Pop-corn et boissons, prêts au comptoir.", Icone: Popcorn },
  { t: "Présentez votre billet", d: "Le QR code à l’entrée, réglé au guichet.", Icone: QrCode },
];

const PHOTOS_SALLES: Record<string, { src: string; alt: string }> = {
  "yaounde-1": { src: "/img/photo-salle-pleine.webp", alt: "Spectateurs dans une salle de cinéma" },
  bessengue: { src: "/img/photo-fauteuils.webp", alt: "Rangées de fauteuils rouges dans une salle de cinéma" },
};

export default async function Accueil() {
  const { films, seances } = await getProgramme();
  return (
    <>
      <section className="hero-pro">
        <img
          className="hero-pro-img"
          src="/img/bandeau-accueil.webp"
          srcSet="/img/bandeau-accueil-m.webp 960w, /img/bandeau-accueil.webp 1920w"
          sizes="100vw"
          alt=""
          fetchPriority="high"
        />
        <div className="wrap hero-pro-in">
          <h1 className="d-xl">Vos films à Yaoundé et à Douala</h1>
          <p className="lead">
            Les dernières sorties en VF, en VOSTFR et en 3D au Majestic Yaoundé I University et au Majestic Bessengue. Réservez
            votre place en ligne, réglez au guichet.
          </p>
          <ReservationRapide films={films} seances={seances} />
        </div>
      </section>

      <Ticker films={films} />

      <section className="sec filigrane" id="affiche">
        <div className="wrap">
          <div className="head head-ligne">
            <h2 className="d-lg">À l’affiche</h2>
            <Link className="tlink" href="/films">
              Tous les films
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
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

      <section className="sec sec-card filigrane">
        <div className="wrap">
          <div className="head">
            <h2 className="d-lg">Réserver en quatre étapes</h2>
            <p className="lead">Deux minutes en ligne, et votre place vous attend dans la salle.</p>
          </div>
          <ol className="etapes">
            {ETAPES.map(({ t, d, Icone }, i) => (
              <li key={t}>
                <span className="etape-ic">
                  <Icone size={26} aria-hidden="true" />
                </span>
                <span className="etape-no">Étape {i + 1}</span>
                <h3 className="t-md">{t}</h3>
                <p className="b-sm">{d}</p>
              </li>
            ))}
          </ol>
          <Link className="btn btn-p" href="/reservation">
            Commencer ma réservation
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="sec" id="cinemas">
        <div className="wrap">
          <div className="head">
            <h2 className="d-lg">Nos deux cinémas</h2>
            <p className="lead">Même programme, mêmes prix : choisissez la salle la plus proche de chez vous.</p>
          </div>
          <div className="salles-cartes">
            {SALLES.map((sl) => (
              <article className="salle-carte" key={sl.id}>
                <img src={PHOTOS_SALLES[sl.id]?.src} alt={PHOTOS_SALLES[sl.id]?.alt ?? ""} />
                <div className="salle-carte-txt">
                  <p className="salle-ville">{sl.ville}</p>
                  <h3 className="d-sm">{sl.nomComplet}</h3>
                  <p className="b-sm">{sl.presentation}</p>
                  <ul className="atouts">
                    <li>
                      <Users size={16} aria-hidden="true" />
                      {sl.places} places
                    </li>
                    <li>
                      <Glasses size={16} aria-hidden="true" />
                      VF, VOSTFR et 3D
                    </li>
                    {sl.confiserie && (
                      <li>
                        <Popcorn size={16} aria-hidden="true" />
                        Confiserie en ligne
                      </li>
                    )}
                  </ul>
                  <p className="b-sm adresse">
                    <MapPin size={16} aria-hidden="true" />
                    {sl.adresse}
                  </p>
                  <div className="salle-carte-acts">
                    <Link className="btn btn-p" href={`/reservation?salle=${sl.id}`}>
                      Séances à {sl.ville}
                    </Link>
                    <a className="btn btn-s" href={sl.plan} target="_blank" rel="noopener noreferrer">
                      Itinéraire
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-card">
        <div className="wrap confiserie">
          <img
            className="confiserie-img"
            src="/img/bandeau-tarifs-m.webp"
            alt="Billets de cinéma, pop-corn et boissons"
          />
          <div className="stack" style={{ gap: 24, alignItems: "flex-start" }}>
            <h2 className="d-lg">Le pop-corn vous attend</h2>
            <p className="lead">
              À Yaoundé, ajoutez la confiserie pendant la réservation et récupérez-la au comptoir avec votre référence. À Douala, elle
              se règle sur place.
            </p>
            <ul className="tix" style={{ width: "100%" }}>
              {SNACKS.slice(0, 4).map((s) => (
                <li className="tix-row" key={s.id}>
                  <span className="t-sm">{s.titre}</span>
                  <span className="b-sm">{s.detail}</span>
                  <span className="price">{fcfa(s.prix)}</span>
                </li>
              ))}
            </ul>
            <Link className="tlink" href="/tarifs">
              Tous les tarifs, places à partir de {fcfa(TARIFS[2].prix)}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="sec filigrane" id="questions">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Questions fréquentes</h2>
            <p className="lead">Paiement, billets, tarifs réduits, 3D : tout ce qu’on nous demande au guichet.</p>
          </div>
          <Faq />
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta">
            <div className="stack" style={{ gap: 12 }}>
              <h2 className="d-lg">La salle s’éteint bientôt</h2>
              <p className="lead">Choisissez votre place avant les autres.</p>
            </div>
            <Link className="btn btn-c" href="/reservation">
              Réserver ma place
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
