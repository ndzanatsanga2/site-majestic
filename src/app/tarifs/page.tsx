import type { Metadata } from "next";
import Link from "next/link";
import { AFRIKFILM, LUNETTES_3D, SNACKS, TARIFS, fcfa } from "@/data/tarifs";
import { Fleche } from "@/components/Icones";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Prix des places au Majestic Cinéma Yaoundé I University : standard 3 000 FCFA, enfant 2 500 FCFA, AFRIKFILM 2 000 FCFA, étudiants UY1 1 500 FCFA.",
};

export default function TarifsPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Les tarifs, <em>sans surprise</em>
          </h1>
          <p className="lead">La grille officielle du Majestic Yaoundé I University. Le prix est le même à toutes les séances.</p>
        </div>
        <div className="prices">
          {TARIFS.map((t) => (
            <div className="price-card" key={t.id}>
              <img className="ic-img" src="/img/billet.webp" alt="" />
              <h2 className="t-lg">{t.libelle}</h2>
              <strong>{fcfa(t.prix)}</strong>
              <p className="b-sm">{t.detail}</p>
            </div>
          ))}
          <div className="price-card is-dark">
            <img className="ic-img" src="/img/clap.webp" alt="" />
            <h2 className="t-lg">AFRIKFILM</h2>
            <strong>{fcfa(AFRIKFILM)}</strong>
            <p className="b-sm">La place pour les films africains. Les étudiants UY1 gardent leur tarif à {fcfa(TARIFS[2].prix)}.</p>
          </div>
        </div>
      </div>
      <section className="sec">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Au comptoir</h2>
            <p className="lead">À ajouter pendant la réservation, ou sur place. Lunettes 3D : {fcfa(LUNETTES_3D)} pour les séances en relief.</p>
          </div>
          <div>
            {SNACKS.map((s) => (
              <div className="snack" key={s.id}>
                <img src={s.img} alt="" />
                <div>
                  <h3 className="t-md">{s.titre}</h3>
                  <p className="b-sm">{s.detail}</p>
                </div>
                <p className="t-md">{fcfa(s.prix)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <figure className="carte-officielle">
            <img src="/img/confiserie-yaounde-i.webp" alt="Carte officielle de la confiserie du Majestic Yaoundé I University, avec les prix" />
            <figcaption className="b-sm">La carte officielle de la confiserie.</figcaption>
          </figure>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta">
            <div className="stack" style={{ gap: 12 }}>
              <h2 className="d-lg">Prêt pour la séance ?</h2>
              <p className="lead">Justificatif demandé à l’entrée pour les tarifs réduits.</p>
            </div>
            <Link className="btn btn-c" href="/reservation">
              Réserver
              <Fleche />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
