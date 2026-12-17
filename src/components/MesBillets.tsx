"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { trouverFilm } from "@/data/films";
import { fcfa } from "@/data/tarifs";
import { libelleJour, seancePassee } from "@/lib/reservation";
import { supprimerBillet, useMesBillets } from "@/lib/mesBillets";
import Billet from "./Billet";
import { Fleche } from "./Icones";

export default function MesBillets() {
  use(browser("Les billets sont gardés dans le navigateur."));
  const billets = useMesBillets();
  const [ouvert, setOuvert] = useState<string | null>(null);

  if (!billets.length) {
    return (
      <div className="empty">
        <img className="ic-img" src="/img/billet.webp" alt="" />
        <h2 className="d-sm">Aucun billet pour l’instant</h2>
        <p className="lead">Une fois réservés, vos billets apparaissent ici, même sans connexion.</p>
        <Link className="btn btn-p" href="/reservation">
          Réserver une séance
          <Fleche />
        </Link>
      </div>
    );
  }

  const tries = [...billets].sort((a, b) => (a.jour + a.heure).localeCompare(b.jour + b.heure));
  const aVenir = tries.filter((b) => !seancePassee(b.jour, b.heure));
  const passes = tries.filter((b) => seancePassee(b.jour, b.heure)).reverse();

  const ligne = (b: (typeof billets)[number], passe: boolean) => {
    const film = trouverFilm(b.film);
    if (!film) return null;
    const o = ouvert === b.ref;
    return (
      <div key={b.ref} className="stack" style={{ gap: 16 }}>
        <article className={`mine${passe ? " past" : ""}`}>
          <img src={film.affiche} alt="" />
          <div className="stack" style={{ gap: 4 }}>
            <h3 className="d-sm">{film.titre}</h3>
            <p className="b-sm">
              {libelleJour(b.jour)} à {b.heure} · {film.salle} · places {b.sieges.join(", ")}
            </p>
            <p className="b-sm">
              <span className="ref">{b.ref}</span> · {fcfa(b.total)}
              {b.statut === "a-regler" ? " · à régler au guichet" : " · payé"}
            </p>
          </div>
          <div className="acts">
            {!passe && (
              <button type="button" className="btn btn-p" aria-expanded={o} onClick={() => setOuvert(o ? null : b.ref)}>
                {o ? "Masquer" : "Afficher le billet"}
              </button>
            )}
            <button
              type="button"
              className="btn btn-s"
              onClick={() => {
                if (confirm(`Retirer le billet ${b.ref} de cet appareil ?`)) supprimerBillet(b.ref);
              }}
            >
              Retirer
            </button>
          </div>
        </article>
        {o && <Billet billet={b} />}
      </div>
    );
  };

  return (
    <div className="stack" style={{ gap: 48 }}>
      <section className="stack" style={{ gap: 16 }}>
        <h2 className="d-md">À venir</h2>
        {aVenir.length ? <div className="mylist">{aVenir.map((b) => ligne(b, false))}</div> : <p className="lead">Aucune séance à venir.</p>}
      </section>
      {passes.length > 0 && (
        <section className="stack" style={{ gap: 16 }}>
          <h2 className="d-md">Déjà vus</h2>
          <div className="mylist">{passes.map((b) => ligne(b, true))}</div>
        </section>
      )}
    </div>
  );
}
