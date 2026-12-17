import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  /** Nom de la photo dans /img, sans extension : bandeau-films donne bandeau-films.webp et bandeau-films-m.webp. */
  photo?: string;
  /** Image libre (affiche d'un film), floutée en arrière-plan. */
  fond?: string;
  titre: ReactNode;
  texte?: ReactNode;
  chemin?: { href?: string; t: string }[];
  children?: ReactNode;
};

/** En-tête de page : photo plein cadre, voile noir, titre en blanc. */
export default function Bandeau({ photo, fond, titre, texte, chemin, children }: Props) {
  return (
    <section className={`bandeau${fond ? " bandeau-flou" : ""}`}>
      {photo && (
        <img
          className="bandeau-img"
          src={`/img/${photo}.webp`}
          srcSet={`/img/${photo}-m.webp 960w, /img/${photo}.webp 1920w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
        />
      )}
      {fond && <img className="bandeau-img" src={fond} alt="" />}
      <div className="wrap bandeau-in">
        {chemin && (
          <nav className="crumb" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            {chemin.map((c) => (
              <span key={c.t} className="crumb-pas">
                <span aria-hidden="true">/</span>
                {c.href ? <Link href={c.href}>{c.t}</Link> : <span aria-current="page">{c.t}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="d-xl">{titre}</h1>
        {texte && <p className="lead">{texte}</p>}
        {children}
      </div>
    </section>
  );
}
