import type { Metadata } from "next";
import { CINEMA } from "@/data/cinema";
import Faq from "@/components/Faq";
import FormContact from "@/components/FormContact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Adresse, horaires et contact du cinéma Majestics à Yaoundé.",
};

export default function ContactPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Venir au <em>Majestics</em>
          </h1>
          <p className="lead">Une question sur une séance, un groupe, un anniversaire ? Écrivez-nous.</p>
        </div>
        <div className="contact" style={{ paddingBottom: "var(--section)" }}>
          <dl className="info">
            <div>
              <dt>Adresse</dt>
              <dd>{CINEMA.adresse}</dd>
              <dd>
                <a href={CINEMA.plan} target="_blank" rel="noopener noreferrer" className="b-sm">
                  Ouvrir le plan
                </a>
              </dd>
            </div>
            <div>
              <dt>Horaires</dt>
              <dd>{CINEMA.heures}</dd>
            </div>
            <div>
              <dt>Téléphone</dt>
              <dd>{CINEMA.telephoneLien ? <a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a> : CINEMA.telephone}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a>
              </dd>
            </div>
          </dl>
          <FormContact />
        </div>
      </div>
      <section className="sec sec-card">
        <div className="wrap split">
          <div className="head">
            <h2 className="d-lg">Questions fréquentes</h2>
          </div>
          <Faq />
        </div>
      </section>
    </>
  );
}
