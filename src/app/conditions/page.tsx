import type { Metadata } from "next";
import Link from "next/link";
import Bandeau from "@/components/Bandeau";
import { CINEMA } from "@/data/cinema";
import { LUNETTES_3D, MAX_PLACES, fcfa } from "@/data/tarifs";

export const metadata: Metadata = {
  title: "Conditions de réservation",
  description: "Comment fonctionne la réservation en ligne au Majestic Cinéma : places, paiement au guichet, tarifs réduits, 3D et confiserie.",
};

export default function Conditions() {
  return (
    <>
      <Bandeau photo="bandeau-billets" chemin={[{ t: "Conditions de réservation" }]} titre="Conditions de réservation" />
      <section className="sec filigrane">
        <div className="wrap texte-long">
          <h2 className="d-sm">La réservation</h2>
          <p>
            La réservation en ligne est gratuite. Vous choisissez un cinéma, une séance et vos places sur le plan de la salle, jusqu'à{" "}
            {MAX_PLACES} places par réservation. Une place réservée n'est plus proposée aux autres spectateurs.
          </p>
          <p>
            Un même numéro de téléphone ne peut pas réserver plus de {MAX_PLACES} places pour une même séance. Pour un groupe plus
            grand, contactez-nous.
          </p>
          <p>La réservation en ligne ferme 15 minutes après le début de la séance.</p>

          <h2 className="d-sm">Le paiement</h2>
          <p>
            Vous réglez au guichet du cinéma, au moins 20 minutes avant la séance, en donnant votre référence de réservation ou en
            montrant le QR code de votre billet. Le paiement en ligne par Orange Money et MTN Mobile Money n'est pas encore ouvert.
          </p>
          <p>
            Une réservation qui n'est pas réglée au début de la séance est annulée et ses places sont remises en vente.
          </p>

          <h2 className="d-sm">Les tarifs réduits</h2>
          <p>
            Les tarifs moins de 18 ans et étudiant sont accordés sur justificatif, présenté à l'entrée. Le détail des tarifs de chaque
            cinéma est sur la page <Link href="/tarifs">Tarifs</Link>.
          </p>

          <h2 className="d-sm">Les séances en 3D</h2>
          <p>Les lunettes 3D sont facturées {fcfa(LUNETTES_3D)} par place. Elles sont ajoutées au total des séances marquées 3D.</p>

          <h2 className="d-sm">La confiserie</h2>
          <p>
            Au Majestic Yaoundé I University, la confiserie peut être ajoutée pendant la réservation : elle se règle avec les places
            et se récupère au comptoir. Au Majestic Bessengue, elle se commande et se règle sur place.
          </p>

          <h2 className="d-sm">Votre billet</h2>
          <p>
            Votre billet s'affiche à la fin de la réservation et reste dans <Link href="/mes-billets">Mes billets</Link> sur
            l'appareil utilisé. Il n'est pas nécessaire de l'imprimer.
          </p>
          <p>
            À l'entrée de la salle, le contrôleur scanne le QR code et détache le talon. Un billet ne sert qu'une fois : une copie ou
            une capture d'écran présentée ensuite est refusée.
          </p>

          <h2 className="d-sm">Une question ?</h2>
          <p>
            Pour une réservation, un groupe ou une modification, écrivez-nous sur{" "}
            <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a> ou appelez le <a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
