import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FILMS, trouverFilm } from "@/data/films";
import { Fleche } from "@/components/Icones";
import Seances from "@/components/Seances";

export function generateStaticParams() {
  return FILMS.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: PageProps<"/films/[id]">): Promise<Metadata> {
  const film = trouverFilm((await params).id);
  return film ? { title: film.titre, description: film.synopsis } : {};
}

export default async function FicheFilm({ params }: PageProps<"/films/[id]">) {
  const film = trouverFilm((await params).id);
  if (!film) notFound();
  const autres = FILMS.filter((f) => f.id !== film.id && f.genre === film.genre);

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
            <p className="lead">{film.synopsis}</p>
            <div className="facts">
              <span>{film.genre}</span>
              <span>{film.duree}</span>
              <span>{film.classement}</span>
              <span>{film.salle}</span>
              {film.relief && <span>3D</span>}
            </div>
          </div>
          <div className="stack" style={{ gap: 16 }}>
            <h2 className="d-sm">Les séances</h2>
            <Suspense fallback={<p className="b-sm">Chargement des séances…</p>}>
              <Seances filmId={film.id} />
            </Suspense>
          </div>
          <Link className="btn btn-p" href={`/reservation?film=${film.id}`} style={{ alignSelf: "flex-start" }}>
            Réserver ce film
            <Fleche />
          </Link>
          {autres.length > 0 && (
            <div className="stack" style={{ gap: 12 }}>
              <h2 className="t-md">Dans le même genre</h2>
              <div className="times">
                {autres.map((f) => (
                  <Link key={f.id} className="chip" href={`/films/${f.id}`}>
                    {f.titre}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
