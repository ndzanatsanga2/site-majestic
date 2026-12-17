import type { Metadata } from "next";
import { CINEMA, SALLES } from "@/data/cinema";
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import Bandeau from "@/components/Bandeau";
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
      <Bandeau
        photo="bandeau-contact"
        chemin={[{ t: "Cinémas et accès" }]}
        titre="Venir au Majestic"
        texte="Deux cinémas, à Yaoundé et à Douala. Une question sur une séance, un groupe ou la location d’une salle ? Écrivez-nous."
      />
      <section className="sec filigrane">
      <div className="wrap">
        <div className="contact">
          <div className="stack" style={{ gap: 40 }}>
            {SALLES.map((sl) => (
              <section className="stack" style={{ gap: 8 }} key={sl.id} aria-label={sl.nomComplet}>
                <h2 className="d-sm">
                  {sl.nomComplet}
                </h2>
                <p className="b-sm">{sl.presentation}</p>
                <dl className="info">
                  <div>
                    <dt><MapPin size={16} aria-hidden="true" />Adresse</dt>
                    <dd>{sl.adresse}</dd>
                    <dd>
                      <a href={sl.plan} target="_blank" rel="noopener noreferrer" className="b-sm">
                        <Navigation size={14} aria-hidden="true" />
                        Itinéraire
                      </a>
                    </dd>
                  </div>
                  {sl.horaires && (
                    <div>
                      <dt><Clock size={16} aria-hidden="true" />Horaires</dt>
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
                    <dt><Phone size={16} aria-hidden="true" />Téléphone</dt>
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
                <dt><MessageCircle size={16} aria-hidden="true" />WhatsApp</dt>
                <dd>
                  <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer">
                    {CINEMA.telephone}
                  </a>
                </dd>
              </div>
              <div>
                <dt><Mail size={16} aria-hidden="true" />E-mail</dt>
                <dd>
                  <a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a>
                </dd>
              </div>
            </dl>
          </div>
          <FormContact />
        </div>
      </div>
      </section>
      <section className="sec sec-card filigrane">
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
