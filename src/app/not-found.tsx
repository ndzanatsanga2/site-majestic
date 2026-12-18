import Link from "next/link";
import { ArrowRight, Clapperboard } from "lucide-react";

export default function PageIntrouvable() {
  return (
    <section className="bandeau bandeau-404">
      <img
        className="bandeau-img"
        src="/img/bandeau-contact.webp"
        srcSet="/img/bandeau-contact-m.webp 960w, /img/bandeau-contact.webp 1920w"
        sizes="100vw"
        alt=""
      />
      <div className="wrap bandeau-in">
        <Clapperboard size={40} aria-hidden="true" />
        <h1 className="d-xl">Cette page n'existe pas</h1>
        <p className="lead">Le lien est peut-être ancien, ou la séance n'est plus à l'affiche.</p>
        <div className="fiche-acts">
          <Link className="btn btn-c" href="/films">
            Voir les films à l'affiche
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="btn btn-o" href="/">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
