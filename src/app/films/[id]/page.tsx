import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Fleche } from "@/components/Icones";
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

  return (
    <div className="wrap">
      <div className="fiche">
        <div className="fiche-art">
          <img src={film.affiche} alt={`Affiche du film ${film.titre}`} />
        </div>
        <div className="stack" style={{ gap: 32 }}>
          <nav className="crumb" aria-label="Fil d’Ariane">
            <Link href="/films">Films</Link>
            <span aria-hidden="true">/</span>
            <span>{film.titre}</span>
          </nav>
          <div className="stack" style={{ gap: 16 }}>
            <h1 className="d-xl">{film.titre}</h1>
            {film.titreOriginal && film.titreOriginal !== film.titre && <p className="b-sm">Titre original : {film.titreOriginal}</p>}
            <p className="lead">{film.synopsis}</p>
            <div className="facts">
              {film.genres.map((g) => (
                <span key={g}>{g}</span>
              ))}
              <span>{duree(film.minutes)}</span>
              {[...new Set(seances.map((s) => s.version))].map((v) => (
                <span key={v}>{v}</span>
              ))}
              {seances.some((s) => s.relief) && <span>3D</span>}
              {film.classement && <span>{film.classement}</span>}
              {film.afrikfilm && seances.some((s) => s.cinema === "yaounde-1") && <span>AFRIKFILM à Yaoundé</span>}
            </div>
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
          </div>
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="d-sm">Les séances</h2>
            <Suspense fallback={<p className="b-sm">Chargement des séances…</p>}>
              <Seances seances={seances} titre={film.titre} />
            </Suspense>
          </div>
          <Link className="btn btn-p" href={`/reservation?film=${film.id}`} style={{ alignSelf: "flex-start" }}>
            Réserver ce film
            <Fleche />
          </Link>
        </div>
      </div>
    </div>
  );
}
