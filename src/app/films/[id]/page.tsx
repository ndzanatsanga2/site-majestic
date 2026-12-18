import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, Clock, Ticket } from "lucide-react";
import Seances from "@/components/Seances";
import { duree } from "@/lib/reservation";
import { getFilm, getProgramme } from "@/lib/serveur/catalogue";

export async function generateStaticParams() {
  const { films } = await getProgramme();
  // Cache Components exige au moins un paramètre : un identifiant de réserve renvoie une page 404.
  return films.length ? films.map((f) => ({ id: f.id })) : [{ id: "a-venir" }];
}

export async function generateMetadata({ params }: PageProps<"/films/[id]">): Promise<Metadata> {
  const r = await getFilm((await params).id);
  return r ? { title: r.film.titre, description: r.film.synopsis } : {};
}

export default async function FicheFilm({ params }: PageProps<"/films/[id]">) {
  const r = await getFilm((await params).id);
  if (!r) notFound();
  const { film, seances } = r;

  const versions = [...new Set(seances.map((s) => s.version))];
  return (
    <>
      <section className="fiche-hero">
        <img className="fiche-fond" src={film.affiche} alt="" />
        <div className="wrap fiche">
          <div className="fiche-art">
            <img src={film.affiche} alt={`Affiche du film ${film.titre}`} />
          </div>
          <div className="stack fiche-txt">
            <nav className="crumb" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span className="crumb-pas">
                <span aria-hidden="true">/</span>
                <Link href="/films">Films</Link>
              </span>
              <span className="crumb-pas">
                <span aria-hidden="true">/</span>
                <span aria-current="page">{film.titre}</span>
              </span>
            </nav>
            <h1 className="d-xl">{film.titre}</h1>
            {film.titreOriginal && film.titreOriginal !== film.titre && <p className="b-sm">Titre original : {film.titreOriginal}</p>}
            <div className="facts">
              <span>
                <Clock size={14} aria-hidden="true" />
                {duree(film.minutes)}
              </span>
              {film.genres.map((g) => (
                <span key={g}>{g}</span>
              ))}
              {seances.some((s) => s.relief) && <span className="fact-3d">3D</span>}
              {versions.map((v) => (
                <span key={v}>{v}</span>
              ))}
              {film.classement && <span>{film.classement}</span>}
              {film.afrikfilm && seances.some((s) => s.cinema === "yaounde-1") && <span>AFRIKFILM à Yaoundé</span>}
            </div>
            <p className="lead">{film.synopsis}</p>
            {(film.realisation || film.distribution.length > 0) && (
              <dl className="credits b-sm">
                {film.realisation && (
                  <div>
                    <dt>Réalisation</dt>
                    <dd>{film.realisation}</dd>
                  </div>
                )}
                {film.distribution.length > 0 && (
                  <div>
                    <dt>Avec</dt>
                    <dd>{film.distribution.join(", ")}</dd>
                  </div>
                )}
                {film.origine && (
                  <div>
                    <dt>Origine</dt>
                    <dd>{film.origine}</dd>
                  </div>
                )}
              </dl>
            )}
            <div className="fiche-acts">
              <Link className="btn btn-c" href={`/reservation?film=${film.id}`}>
                <Ticket size={18} aria-hidden="true" />
                Réserver ce film
              </Link>
              <a className="btn btn-o" href="#seances">
                <CalendarDays size={18} aria-hidden="true" />
                Voir les séances
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="sec filigrane" id="seances">
        <div className="wrap stack" style={{ gap: 24 }}>
          <h2 className="d-lg">Les séances</h2>
          <Suspense fallback={<p className="b-sm">Chargement des séances…</p>}>
            <Seances seances={seances} titre={film.titre} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
