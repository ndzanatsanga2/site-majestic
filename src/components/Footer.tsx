import Link from "next/link";
import { CINEMA } from "@/data/cinema";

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
          <Link className="logo" href="/" aria-label="Majestics, accueil">
            <img src="/img/logo.webp" alt="" width={36} height={36} />
            <span>Majestics</span>
          </Link>
          <p style={{ maxWidth: "24em" }}>
            Salle de cinéma à {CINEMA.ville}. © {annee} Majestics.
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
          <h2>Le cinéma</h2>
          <ul>
            <li>{CINEMA.adresse}</li>
            <li>{CINEMA.heures}</li>
            <li><a href={CINEMA.plan} target="_blank" rel="noopener noreferrer">Voir le plan</a></li>
          </ul>
        </div>
        <div>
          <h2>Aide</h2>
          <ul>
            <li><Link href="/tarifs">Tarifs</Link></li>
            <li><Link href="/contact">Nous écrire</Link></li>
            <li><a href={`mailto:${CINEMA.email}`}>{CINEMA.email}</a></li>
          </ul>
        </div>
        <div>
          <h2>Suivez-nous</h2>
          <ul>
            {CINEMA.reseaux.map((r) => (
              <li key={r.nom}>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer">{r.nom}</a>
                ) : (
                  <>{r.nom} <span className="todo">[LIEN À COMPLÉTER]</span></>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
