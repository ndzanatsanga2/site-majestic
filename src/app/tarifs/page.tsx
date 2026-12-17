import type { Metadata } from "next";
import Link from "next/link";
import { SALLES } from "@/data/cinema";
import { AFRIKFILM, LUNETTES_3D, SNACKS, TARIFS, fcfa, tarifsDe } from "@/data/tarifs";
import { ArrowRight, Clapperboard, Glasses, GraduationCap, Ticket, Users } from "lucide-react";
import Bandeau from "@/components/Bandeau";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Prix des places au Majestic Cinéma à Yaoundé et Douala : standard 3 000 FCFA, moins de 18 ans 2 500 FCFA, étudiants 1 500 FCFA, AFRIKFILM 2 000 FCFA à Yaoundé, lunettes 3D 1 000 FCFA.",
};

export default function TarifsPage() {
  return (
    <>
      <Bandeau
        photo="bandeau-tarifs"
        chemin={[{ t: "Tarifs" }]}
        titre="Tarifs"
        texte="Les mêmes prix dans nos deux cinémas, à toutes les séances. Justificatif demandé à l’entrée pour les tarifs réduits."
      />
      <section className="sec filigrane">
      <div className="wrap">
        <div className="prices">
          {TARIFS.map((t) => {
            const [y, d] = SALLES.map((sl) => tarifsDe(sl).find((x) => x.id === t.id)!);
            return (
              <div className="price-card" key={t.id}>
                <span className="prix-ic">
                  {t.id === "standard" ? <Ticket size={24} aria-hidden="true" /> : t.id === "enfant" ? <Users size={24} aria-hidden="true" /> : <GraduationCap size={24} aria-hidden="true" />}
                </span>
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
            <span className="prix-ic">
              <Clapperboard size={24} aria-hidden="true" />
            </span>
            <h2 className="t-lg">AFRIKFILM</h2>
            <strong>{fcfa(AFRIKFILM)}</strong>
            <p className="b-sm">
              À Yaoundé, la place pour les films africains. Les étudiants UY1 gardent leur tarif à {fcfa(TARIFS[2].prix)}.
            </p>
          </div>
          <div className="price-card">
            <span className="prix-ic">
              <Glasses size={24} aria-hidden="true" />
            </span>
            <h2 className="t-lg">Lunettes 3D</h2>
            <strong>{fcfa(LUNETTES_3D)}</strong>
            <p className="b-sm">Par place, en plus du billet, pour les séances en relief. Dans les deux cinémas.</p>
          </div>
        </div>
      </div>
      </section>
      <section className="sec sec-card filigrane">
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
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
