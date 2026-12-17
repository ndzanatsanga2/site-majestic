import type { Metadata } from "next";
import Link from "next/link";
import { RANGS_CONFORT, SNACKS, SUPPLEMENT_CONFORT, TARIFS, fcfa } from "@/data/tarifs";
import { Fleche } from "@/components/Icones";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Prix des places au cinéma Majestics de Yaoundé : adulte, enfant, étudiant, senior et fauteuils VIP.",
};

export default function TarifsPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Les tarifs, <em>sans surprise</em>
          </h1>
          <p className="lead">Le prix est le même à toutes les séances. Le total s’affiche avant de payer.</p>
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
            <img className="ic-img" src="/img/siege.webp" alt="" />
            <h2 className="t-lg">Fauteuil VIP</h2>
            <strong>+{fcfa(SUPPLEMENT_CONFORT)}</strong>
            <p className="b-sm">
              Rangs {RANGS_CONFORT.join(" et ")}, fauteuils inclinables. Soit {fcfa(TARIFS[0].prix + SUPPLEMENT_CONFORT)} en tarif adulte.
            </p>
          </div>
        </div>
      </div>
      <section className="sec">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Au comptoir</h2>
            <p className="lead">À ajouter pendant la réservation, ou sur place.</p>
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
