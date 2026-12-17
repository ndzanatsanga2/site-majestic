import Link from "next/link";
import { CINEMA, SALLES } from "@/data/cinema";

async function getAnnee() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  const annee = await getAnnee();
  return (
    <footer className="ft">
      <div className="wrap ft-grid">
        <div className="stack" style={{ gap: 12, alignItems: "flex-start" }}>
          <Link className="logo logo-ft" href="/" aria-label="Majestic Cinéma, accueil">
            <img src="/img/logo-majestic-nuit.webp" alt="Majestic Cinéma" height={44} />
          </Link>
          <p style={{ maxWidth: "26em" }}>
            {SALLES.map((sl) => sl.nomComplet).join(" et ")}. © {annee} Majestic Cinéma.
          </p>
          <p className="b-sm credit">
            Site officiel : <a href={CINEMA.siteOfficiel} target="_blank" rel="noopener noreferrer">majesticcinema.cm</a>
            <br />
            Photos de salle : Freepik. Affiches : distributeurs des films.
          </p>
        </div>
        <div>
          <h2>Billetterie</h2>
          <ul>
            <li><Link href="/films">À l’affiche</Link></li>
            <li><Link href="/reservation">Réserver</Link></li>
            <li><Link href="/mes-billets">Mes billets</Link></li>
          </ul>
        </div>
        <div>
          <h2>Nos cinémas</h2>
          <ul>
            {SALLES.map((sl) => (
              <li key={sl.id}>
                <a href={sl.plan} target="_blank" rel="noopener noreferrer">
                  {sl.ville} · {sl.nom}
                </a>
                <br />
                {sl.adresse}
              </li>
            ))}
            <li><Link href="/contact">Horaires et accès</Link></li>
          </ul>
        </div>
        <div>
          <h2>Aide</h2>
          <ul>
            <li><Link href="/tarifs">Tarifs</Link></li>
            <li><Link href="/contact">Nous écrire</Link></li>
            <li><a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a></li>
            <li><a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a></li>
          </ul>
        </div>
        <div>
          <h2>Suivez-nous</h2>
          <ul>
            {CINEMA.reseaux.map((r) => (
              <li key={r.nom}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.nom}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
