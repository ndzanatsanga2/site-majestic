import type { Metadata } from "next";
import Link from "next/link";
import { SALLES } from "@/data/cinema";
import { AFRIKFILM, LUNETTES_3D, SNACKS, TARIFS, fcfa, tarifsDe } from "@/data/tarifs";
import { Fleche } from "@/components/Icones";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Prix des places au Majestic Cinéma à Yaoundé et Douala : standard 3 000 FCFA, moins de 18 ans 2 500 FCFA, étudiants 1 500 FCFA, AFRIKFILM 2 000 FCFA à Yaoundé, lunettes 3D 1 000 FCFA.",
};

export default function TarifsPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Les tarifs, <em>sans surprise</em>
          </h1>
          <p className="lead">
            Les grilles officielles de Yaoundé I University et de Bessengue (Douala) : mêmes prix dans les deux salles, à toutes
            les séances.
          </p>
        </div>
        <div className="prices">
          {TARIFS.map((t) => {
            const [y, d] = SALLES.map((sl) => tarifsDe(sl).find((x) => x.id === t.id)!);
            return (
              <div className="price-card" key={t.id}>
                <img className="ic-img" src="/img/billet.webp" alt="" />
                <h2 className="t-lg">{t.id === "standard" ? t.libelle : t.id === "enfant" ? "Moins de 18 ans" : "Étudiants"}</h2>
                <strong>{fcfa(t.prix)}</strong>
                {t.id === "standard" ? (
                  <p className="b-sm">{t.detail}</p>
                ) : (
                  <p className="b-sm">
                    Yaoundé : {y.libelle.toLowerCase()}, {y.detail.charAt(0).toLowerCase() + y.detail.slice(1)}
                    <br />
                    Douala : {d.libelle.toLowerCase()}, {d.detail.charAt(0).toLowerCase() + d.detail.slice(1)}
                  </p>
                )}
              </div>
            );
          })}
          <div className="price-card is-dark">
            <img className="ic-img" src="/img/clap.webp" alt="" />
            <h2 className="t-lg">AFRIKFILM</h2>
            <strong>{fcfa(AFRIKFILM)}</strong>
            <p className="b-sm">
              À Yaoundé, la place pour les films africains. Les étudiants UY1 gardent leur tarif à {fcfa(TARIFS[2].prix)}.
            </p>
          </div>
        </div>
      </div>
      <section className="sec">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Au comptoir</h2>
            <p className="lead">
              La carte de Yaoundé I University, à ajouter pendant la réservation ou sur place. À Douala, la confiserie se règle au
              comptoir. Lunettes 3D : {fcfa(LUNETTES_3D)} par place pour les séances en relief, dans les deux salles.
            </p>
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
            <figcaption className="b-sm">La carte officielle de la confiserie de Yaoundé I University.</figcaption>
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
