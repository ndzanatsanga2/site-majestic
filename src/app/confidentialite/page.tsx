import type { Metadata } from "next";
import Bandeau from "@/components/Bandeau";
import { CINEMA } from "@/data/cinema";

export const metadata: Metadata = {
  title: "Données personnelles",
  description: "Les informations que le site du Majestic Cinéma enregistre lors d'une réservation, et pourquoi.",
};

export default function Confidentialite() {
  return (
    <>
      <Bandeau photo="bandeau-contact" chemin={[{ t: "Données personnelles" }]} titre="Données personnelles" />
      <section className="sec filigrane">
        <div className="wrap texte-long">
          <h2 className="d-sm">Ce que nous enregistrons</h2>
          <p>
            Pour chaque réservation : votre nom, votre adresse e-mail, votre numéro de téléphone, la séance, les places, les tarifs, la
            confiserie choisie et le montant à régler.
          </p>

          <h2 className="d-sm">Pourquoi</h2>
          <p>
            Ces informations servent uniquement à tenir votre réservation, à la retrouver au guichet grâce à votre référence et à vous
            joindre en cas de changement de séance. Elles ne sont ni vendues ni utilisées pour de la publicité. Seul le personnel du
            cinéma, avec un code d'accès, voit votre nom et votre numéro. La personne qui scanne le QR code de votre billet sans ce
            code ne voit que le film, la séance et les places.
          </p>

          <h2 className="d-sm">Combien de temps</h2>
          <p>
            Les réservations sont supprimées automatiquement 12 mois après la séance. Pour limiter les abus, le site garde aussi
            pendant 2 jours un compteur de réservations par adresse IP, sans autre information.
          </p>

          <h2 className="d-sm">Sur votre appareil</h2>
          <p>
            Vos billets sont aussi gardés dans le navigateur de l'appareil qui a servi à réserver, pour que vous les retrouviez dans « Mes
            billets ». Votre e-mail et votre numéro n'y sont pas enregistrés. Le site retient aussi votre choix entre le mode jour et
            le mode nuit. Il n'utilise pas de cookie publicitaire.
          </p>

          <h2 className="d-sm">Vos droits</h2>
          <p>
            Pour consulter, corriger ou supprimer les informations d'une réservation, écrivez-nous sur{" "}
            <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a> au {CINEMA.telephone}, en indiquant votre
            référence.
          </p>
        </div>
      </section>
    </>
  );
}
