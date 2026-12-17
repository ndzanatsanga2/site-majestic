import type { Metadata } from "next";
import { CINEMA } from "@/data/cinema";
import Faq from "@/components/Faq";
import FormContact from "@/components/FormContact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Adresse, horaires d’ouverture et contact du Majestic Cinéma Yaoundé I University, sur le campus de Ngoa-Ekélé.",
};

export default function ContactPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Venir au <em>Majestic</em>
          </h1>
          <p className="lead">Une question sur une séance, un groupe, la location de la salle ? Appelez-nous ou écrivez-nous.</p>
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
              <dd>
                <table className="horaires">
                  <tbody>
                    {CINEMA.horaires.map((h) => (
                      <tr key={h.j}>
                        <th scope="row">{h.j}</th>
                        <td>{h.h}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </dd>
            </div>
            <div>
              <dt>Téléphone</dt>
              <dd>
                <a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a>
              </dd>
              <dd>
                <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer" className="b-sm">
                  Écrire sur WhatsApp
                </a>
              </dd>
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
