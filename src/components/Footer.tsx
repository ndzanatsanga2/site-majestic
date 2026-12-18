import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CINEMA, SALLES } from "@/data/cinema";
import { LogoReseau, TRACES_RESEAUX, type Reseau } from "./Reseaux";

async function getAnnee() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  const annee = await getAnnee();
  return (
    <footer className="ft filigrane">
      <div className="wrap ft-grid">
        <div className="ft-marque">
          <Link className="logo logo-ft" href="/" aria-label="Majestic Cinéma, accueil">
            <img src="/img/logo-majestic-nuit.webp" alt="Majestic Cinéma" height={56} />
          </Link>
          <p>Deux salles de cinéma au Cameroun, à Yaoundé et à Douala. Réservez en ligne, réglez au guichet.</p>
          <ul className="socials" aria-label="Majestic sur les réseaux sociaux">
            {CINEMA.reseaux
              .filter((r): r is (typeof CINEMA.reseaux)[number] & { nom: Reseau } => r.nom in TRACES_RESEAUX)
              .map((r) => (
                <li key={r.nom}>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nom}>
                    <LogoReseau nom={r.nom} />
                  </a>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <h2>Billetterie</h2>
          <ul>
            <li><Link href="/films">Films à l'affiche</Link></li>
            <li><Link href="/reservation">Réserver une séance</Link></li>
            <li><Link href="/mes-billets">Mes billets</Link></li>
            <li><Link href="/tarifs">Tarifs et confiserie</Link></li>
          </ul>
        </div>
        <div>
          <h2>Nos cinémas</h2>
          <ul className="ft-salles">
            {SALLES.map((sl) => (
              <li key={sl.id}>
                <MapPin size={16} aria-hidden="true" />
                <span>
                  <a href={sl.plan} target="_blank" rel="noopener noreferrer">
                    {sl.nomComplet}
                  </a>
                  <small>{sl.adresse}</small>
                </span>
              </li>
            ))}
            <li>
              <Clock size={16} aria-hidden="true" />
              <Link href="/contact">Horaires et accès</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2>Nous contacter</h2>
          <ul className="ft-salles">
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a>
            </li>
            <li>
              <MessageCircle size={16} aria-hidden="true" />
              <a href={CINEMA.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap ft-bas">
        <p>© {annee} Majestic Cinéma Cameroun</p>
        <ul>
          <li><Link href="/conditions">Conditions de réservation</Link></li>
          <li><Link href="/confidentialite">Données personnelles</Link></li>
          <li><Link href="/personnel" rel="nofollow">Accès personnel</Link></li>
          <li><a href={CINEMA.siteOfficiel} target="_blank" rel="noopener noreferrer">majesticcinema.cm</a></li>
        </ul>
        <p className="credit">Photos : Freepik. Affiches : distributeurs des films.</p>
      </div>
    </footer>
  );
}
