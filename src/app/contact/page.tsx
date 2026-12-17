import type { Metadata } from "next";
import { CINEMA, SALLES } from "@/data/cinema";
import Faq from "@/components/Faq";
import FormContact from "@/components/FormContact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Adresses, horaires d’ouverture et contact des cinémas Majestic au Cameroun : Yaoundé I University (campus de Ngoa-Ekélé) et Bessengue (Douala).",
};

export default function ContactPage() {
  return (
    <>
      <div className="wrap">
        <div className="page-head">
          <h1 className="d-xl">
            Venir au <em>Majestic</em>
          </h1>
          <p className="lead">Deux salles, à Yaoundé et à Douala. Une question sur une séance, un groupe, la location d’une salle ? Écrivez-nous.</p>
        </div>
        <div className="contact" style={{ paddingBottom: "var(--section)" }}>
          <div className="stack" style={{ gap: 40 }}>
            {SALLES.map((sl) => (
              <section className="stack" style={{ gap: 8 }} key={sl.id} aria-label={sl.nomComplet}>
                <h2 className="d-sm">
                  {sl.ville} <em>· {sl.nom}</em>
                </h2>
                <p className="b-sm">{sl.presentation}</p>
                <dl className="info">
                  <div>
                    <dt>Adresse</dt>
                    <dd>{sl.adresse}</dd>
                    <dd>
                      <a href={sl.plan} target="_blank" rel="noopener noreferrer" className="b-sm">
                        Ouvrir le plan
                      </a>
                    </dd>
                  </div>
                  {sl.horaires && (
                    <div>
                      <dt>Horaires</dt>
                      <dd>
                        <table className="horaires">
                          <tbody>
                            {sl.horaires.map((h) => (
                              <tr key={h.j}>
                                <th scope="row">{h.j}</th>
                                <td>{h.h}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Téléphone</dt>
                    {sl.telephone && sl.telephoneLien ? (
                      <dd>
                        <a href={`tel:${sl.telephoneLien}`}>{sl.telephone}</a>
                      </dd>
                    ) : (
                      <dd className="b-sm">
                        Pas de numéro publié pour cette salle : écrivez-nous ou passez par{" "}
                        <a href={sl.facebook} target="_blank" rel="noopener noreferrer">
                          sa page Facebook
                        </a>
                        .
                      </dd>
                    )}
                  </div>
                </dl>
              </section>
            ))}
            <dl className="info">
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer">
                    {CINEMA.telephone}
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
          </div>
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
