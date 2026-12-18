"use client";

import { Fragment, use, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CINEMA, SALLES, salle as trouverSalle, type SalleId } from "@/data/cinema";
import { LUNETTES_3D, MAX_PLACES, SNACKS, afrikfilmApplique, fcfa, prixPlace, tarifsDe, type SnackId, type TarifId } from "@/data/tarifs";
import {
  BLOCS,
  PAIEMENTS_OUVERTS,
  RANGS,
  SIEGES,
  detailPrix,
  duree,
  emailValide,
  libelleJour,
  libelleVersion,
  meilleuresPlaces,
  parJour,
  seancePassee,
  telephoneValide,
  trierSieges,
  type Billet as TBillet,
  type Commande,
  type Erreurs,
  type Film,
  type Paiement,
  type Seance,
} from "@/lib/reservation";
import { ajouterBillet } from "@/lib/mesBillets";
import Billet from "./Billet";
import { Fleche, Moins, Plus } from "./Icones";

const ETAPES = [
  { t: "Séance", img: "/img/clap.webp" },
  { t: "Places", img: "/img/siege.webp" },
  { t: "Gourmandises", img: "/img/popcorn.webp" },
  { t: "Coordonnées", img: "/img/lunettes.webp" },
  { t: "Billet", img: "/img/billet.webp" },
];

const PAIEMENTS: { id: Paiement; t: string; d: string }[] = [
  { id: "guichet", t: "Au guichet", d: "Réglez au moins 20 min avant la séance, avec votre référence." },
  { id: "orange", t: "Orange Money", d: "Pas encore disponible." },
  { id: "mtn", t: "MTN Mobile Money", d: "Pas encore disponible." },
];

function Compteur({ n, min = 0, max, onChange, libelle }: { n: number; min?: number; max: number; onChange: (n: number) => void; libelle: string }) {
  return (
    <div className="qty">
      <button type="button" aria-label={`Retirer : ${libelle}`} disabled={n <= min} onClick={() => onChange(n - 1)}>
        <Moins />
      </button>
      <output aria-live="polite">{n}</output>
      <button type="button" aria-label={`Ajouter : ${libelle}`} disabled={n >= max} onClick={() => onChange(n + 1)}>
        <Plus size={18} />
      </button>
    </div>
  );
}

type Plan = { pour: number; pris: Set<string>; ouvert: boolean } | { pour: number; erreur: true };

export default function Reservation({ films, seances }: { films: Film[]; seances: Seance[] }) {
  // Les séances passées dépendent de l'heure du navigateur.
  use(browser("Les séances disponibles dépendent de l'heure actuelle."));
  const params = useSearchParams();
  const aVenir = useMemo(() => seances.filter((s) => !seancePassee(s)), [seances]);
  const sallesOuvertes = SALLES.filter((sl) => aVenir.some((s) => s.cinema === sl.id));

  const seanceParam = aVenir.find((s) => s.id === Number(params.get("seance")));
  const filmParam = params.get("film");
  const salleInitiale =
    seanceParam?.cinema ??
    sallesOuvertes.find((sl) => sl.id === params.get("salle"))?.id ??
    sallesOuvertes.find((sl) => aVenir.some((s) => s.cinema === sl.id && s.film === filmParam))?.id ??
    sallesOuvertes[0]?.id ??
    SALLES[0].id;
  const filmsDe = (id: SalleId) => films.filter((f) => aVenir.some((s) => s.cinema === id && s.film === f.id));
  const filmInitial = filmsDe(salleInitiale).find((f) => f.id === (seanceParam?.film ?? filmParam)) ?? filmsDe(salleInitiale)[0];

  const [etape, setEtape] = useState(1);
  const [salleId, setSalleId] = useState<SalleId>(salleInitiale);
  const [filmId, setFilmId] = useState(filmInitial?.id ?? "");
  const [seanceId, setSeanceId] = useState<number | null>(seanceParam?.id ?? null);
  const [sieges, setSieges] = useState<string[]>([]);
  const [reduits, setReduits] = useState<Partial<Record<TarifId, number>>>({});
  const [snacks, setSnacks] = useState<Partial<Record<SnackId, number>>>({});
  const [v, setV] = useState({ nom: "", email: "", telephone: "" });
  const [paiement, setPaiement] = useState<Paiement>("guichet");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const [billet, setBillet] = useState<TBillet | null>(null);
  const [nbAuto, setNbAuto] = useState(2);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [rechargement, setRechargement] = useState(0);
  const haut = useRef<HTMLOListElement>(null);

  const salle = trouverSalle(salleId);
  const filmsAVenir = filmsDe(salleId);
  const film = films.find((f) => f.id === filmId);
  const seance = aVenir.find((s) => s.id === seanceId);
  const seancesFilm = useMemo(
    () => parJour(aVenir.filter((s) => s.cinema === salleId && s.film === filmId)),
    [aVenir, salleId, filmId],
  );
  const tarifs = tarifsDe(salle);
  const reduitsDispo = tarifs.filter((t) => t.id !== "standard");
  const afrik = !!film && afrikfilmApplique(film, salleId);

  // On remonte en haut du formulaire quand l'étape change, pas au premier affichage.
  const etapeVue = useRef(etape);
  useEffect(() => {
    if (etapeVue.current === etape) return;
    etapeVue.current = etape;
    haut.current?.scrollIntoView({ block: "start" });
  }, [etape]);

  // Sièges déjà réservés : demandés au serveur à chaque arrivée sur le plan.
  useEffect(() => {
    if (etape !== 2 || !seanceId) return;
    let annule = false;
    fetch(`/api/seances/${seanceId}/sieges`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((d: { pris: string[]; ouvert: boolean }) => {
        if (annule) return;
        const pris = new Set(d.pris);
        setPlan({ pour: seanceId, pris, ouvert: d.ouvert });
        setSieges((sel) => sel.filter((x) => !pris.has(x)));
      })
      .catch(() => !annule && setPlan({ pour: seanceId, erreur: true }));
    return () => {
      annule = true;
    };
  }, [etape, seanceId, rechargement]);

  const planPret = plan && plan.pour === seanceId && !("erreur" in plan) ? plan : null;
  const pris = planPret?.pris ?? new Set<string>();

  // Billets : les tarifs réduits choisis, le reste au tarif standard.
  const nbReduits = reduitsDispo.reduce((a, t) => a + (reduits[t.id] ?? 0), 0);
  const billets: Partial<Record<TarifId, number>> = { ...reduits, standard: Math.max(0, sieges.length - nbReduits) };
  const prix = detailPrix({ billets, snacks }, { afrikfilm: !!film?.afrikfilm, cinema: salleId, relief: !!seance?.relief });

  if (!film) {
    return (
      <div className="wrap stack" style={{ gap: 24, padding: "64px var(--gutter) 96px" }}>
        <h1 className="d-lg">Pas de séance à réserver pour l'instant</h1>
        <p className="lead">
          Le programme de la semaine prochaine n'est pas encore en ligne. Pour toute question, appelez le{" "}
          <a href={`tel:${CINEMA.telephoneLien}`}>{CINEMA.telephone}</a>.
        </p>
      </div>
    );
  }

  const choisirSalle = (id: SalleId) => {
    setSalleId(id);
    const dispo = filmsDe(id);
    setFilmId(dispo.some((f) => f.id === filmId) ? filmId : (dispo[0]?.id ?? ""));
    setSeanceId(null);
    setSieges([]);
    setReduits({});
    setSnacks({});
  };

  const choisirFilm = (id: string) => {
    setFilmId(id);
    setSeanceId(null);
    setSieges([]);
    setReduits({});
  };

  const choisirSeance = (id: number) => {
    setSeanceId(id);
    setSieges([]);
    setReduits({});
  };

  const basculerSiege = (id: string) => {
    const n = sieges.includes(id) ? sieges.filter((x) => x !== id) : sieges.length < MAX_PLACES ? trierSieges([...sieges, id]) : sieges;
    setSieges(n);
    // Garder des tarifs réduits cohérents avec le nombre de sièges.
    let trop = nbReduits - n.length;
    if (trop > 0) {
      const c = { ...reduits };
      for (const t of [...reduitsDispo].reverse()) {
        const k = Math.min(trop, c[t.id] ?? 0);
        c[t.id] = (c[t.id] ?? 0) - k;
        trop -= k;
      }
      setReduits(c);
    }
  };

  const choisirMeilleures = () => {
    const m = meilleuresPlaces(nbAuto, pris);
    if (m) {
      setSieges(m);
      setReduits({});
    }
  };

  const payer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const bad: Erreurs = {};
    if (!v.nom.trim()) bad.nom = "Indiquez votre nom.";
    if (!emailValide(v.email)) bad.email = "Indiquez un e-mail comme nom@exemple.com.";
    if (!telephoneValide(v.telephone)) bad.telephone = "Indiquez un numéro camerounais, par exemple 6 90 12 34 56.";
    setErreurs(bad);
    const premier = Object.keys(bad)[0];
    if (premier) {
      (e.currentTarget.elements.namedItem(premier) as HTMLInputElement | null)?.focus();
      return;
    }
    const commande: Commande = { seance: seanceId!, sieges, billets, snacks, ...v, paiement };
    setEnvoi(true);
    try {
      const r = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commande),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErreurs(data.erreurs ?? { serveur: "La réservation n'a pas abouti. Réessayez." });
        if (data.erreurs?.sieges) setRechargement((x) => x + 1);
        return;
      }
      ajouterBillet(data.billet);
      setBillet(data.billet);
      setEtape(5);
    } catch {
      setErreurs({ serveur: "Connexion impossible. Vérifiez votre réseau et réessayez." });
    } finally {
      setEnvoi(false);
    }
  };

  const recommencer = () => {
    setEtape(1);
    setSeanceId(null);
    setSieges([]);
    setReduits({});
    setSnacks({});
    setBillet(null);
    setErreurs({});
  };

  const aide =
    etape === 1 && !seance
      ? "Choisissez une séance pour continuer."
      : etape === 2 && !sieges.length
        ? "Choisissez au moins un siège."
        : etape === 2 && sieges.length === MAX_PLACES
          ? `${MAX_PLACES} places maximum par commande.`
          : "";

  const erreursServeur = (["seance", "sieges", "billets", "paiement", "serveur"] as const).filter((k) => erreurs[k]);
  const fermeEnLigne = planPret && !planPret.ouvert;

  return (
    <div className="wrap stack" style={{ gap: 48, paddingTop: 32, paddingBottom: 96 }}>
      <ol className="prog" ref={haut} style={{ scrollMarginTop: 88 }}>
        {ETAPES.map((p, i) => {
          const s = i + 1 < etape ? "done" : i + 1 === etape ? "now" : "todo";
          return (
            <li key={p.t}>
              <button
                type="button"
                data-s={s}
                disabled={i + 1 >= etape || etape === 5}
                aria-current={i + 1 === etape ? "step" : undefined}
                aria-label={`Étape ${i + 1} : ${p.t}`}
                onClick={() => setEtape(i + 1)}
              >
                <img src={p.img} alt="" />
                <span>{p.t}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {etape < 5 && (
        <div className="resa">
          <div>
            {etape === 1 && (
              <section className="stepbox">
                <h1 className="d-lg">
                  Choisissez votre séance
                </h1>
                {sallesOuvertes.length > 1 && (
                  <div className="stack" style={{ gap: 12 }}>
                    <h2 className="t-sm">Le cinéma</h2>
                    <div
                      className="tabs tabs-salle"
                      style={{ "--n": sallesOuvertes.length } as CSSProperties}
                      role="group"
                      aria-label="Choisir le cinéma"
                    >
                      <span
                        className="tabs-ind"
                        style={{ transform: `translateX(${Math.max(0, sallesOuvertes.findIndex((sl) => sl.id === salleId)) * 100}%)` }}
                      />
                      {sallesOuvertes.map((sl) => (
                        <button key={sl.id} type="button" aria-pressed={sl.id === salleId} onClick={() => choisirSalle(sl.id)}>
                          {sl.ville}
                          <small>{sl.nom}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="pick">
                  {filmsAVenir.map((f) => (
                    <button key={f.id} type="button" aria-label={f.titre} aria-pressed={f.id === filmId} onClick={() => choisirFilm(f.id)}>
                      <img src={f.affiche} alt="" />
                    </button>
                  ))}
                </div>
                <div className="stack" style={{ gap: 8 }}>
                  <h2 className="d-md">{film.titre}</h2>
                  <p className="lead">{film.synopsis}</p>
                  <p className="b-sm">
                    {film.genres.join(", ")} · {duree(film.minutes)}
                    {film.realisation ? ` · de ${film.realisation}` : ""}
                    {afrik ? " · tarif AFRIKFILM" : ""}
                  </p>
                </div>
                <div className="stack" style={{ gap: 16 }}>
                  <h3 className="t-sm">Les séances à {salle.ville}</h3>
                  <div className="days">
                    {seancesFilm.map(([jour, liste]) => (
                      <div className="day" key={jour}>
                        <h4 className="t-sm">{libelleJour(jour)}</h4>
                        <div className="times">
                          {liste.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              className="chip"
                              aria-pressed={s.id === seanceId}
                              aria-label={`${libelleJour(jour)} à ${s.heure}, ${libelleVersion(s)}`}
                              onClick={() => choisirSeance(s.id)}
                            >
                              {s.heure}
                              <small className="vf">{libelleVersion(s)}</small>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-p" disabled={!seance} onClick={() => setEtape(2)}>
                    Choisir mes places
                    <Fleche />
                  </button>
                  <span className="b-sm" aria-live="polite">
                    {aide}
                  </span>
                </div>
              </section>
            )}

            {etape === 2 && seance && (
              <section className="stepbox">
                <div className="stack" style={{ gap: 12 }}>
                  <h1 className="d-lg">
                    Choisissez vos places
                  </h1>
                  <p className="lead">
                    {salle.nomComplet} : {salle.places} places environ, écran en haut. Touchez les sièges de votre choix, ou utilisez
                    « Meilleures places ».
                  </p>
                </div>
                <div className="room-box">
                  <div className="screen">
                    <img src={film.affiche} alt="" />
                  </div>
                  {plan && "erreur" in plan && plan.pour === seanceId ? (
                    <div className="err-box" role="alert" style={{ background: "transparent" }}>
                      <p>Le plan de la salle n'a pas pu être chargé.</p>
                      <button type="button" className="tlink" style={{ color: "var(--on-dark)" }} onClick={() => setRechargement((x) => x + 1)}>
                        Réessayer
                      </button>
                    </div>
                  ) : !planPret ? (
                    <p className="b-sm" style={{ color: "var(--on-dark-soft)" }} aria-live="polite">
                      <span className="spin" aria-hidden="true" /> Chargement des places libres…
                    </p>
                  ) : (
                    <div
                      className="seats-scroll"
                      ref={(el) => {
                        // Sur petit écran, le plan défile : on l'ouvre centré sur l'allée du milieu.
                        if (el && !el.dataset.centre && el.scrollWidth > el.clientWidth) {
                          el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
                          el.dataset.centre = "1";
                        }
                      }}
                    >
                      <div className="seats" role="group" aria-label="Plan de la salle, écran en haut">
                        {RANGS.map((r) => (
                          <div className="srow" key={r}>
                            <span>{r}</span>
                            {BLOCS.map((taille, b) => {
                              const debut = BLOCS.slice(0, b).reduce((a, x) => a + x, 0);
                              return (
                                <Fragment key={b}>
                                  {b > 0 && <span />}
                                  {SIEGES.slice(debut, debut + taille).map((k) => (
                                    <Siege key={k} id={r + k} pris={pris} sieges={sieges} onClick={basculerSiege} />
                                  ))}
                                </Fragment>
                              );
                            })}
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {planPret && <p className="seats-hint">Faites glisser le plan pour voir toute la salle.</p>}
                  <div className="legend">
                    <span>
                      <i />
                      Libre
                    </span>
                    <span>
                      <i style={{ background: "var(--amber)", borderColor: "var(--amber)" }} />
                      Choisi
                    </span>
                    <span>
                      <i style={{ background: "repeating-linear-gradient(45deg, #6e6e6e 0 2px, transparent 2px 5px)", borderColor: "transparent" }} />
                      Réservé
                    </span>
                  </div>
                  <div className="row" style={{ gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
                    <label className="b-sm" htmlFor="nb-auto" style={{ color: "var(--on-dark-soft)" }}>
                      Nombre de places
                    </label>
                    <select id="nb-auto" className="sel" value={nbAuto} onChange={(e) => setNbAuto(Number(e.target.value))}>
                      {Array.from({ length: MAX_PLACES }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-d"
                      onClick={choisirMeilleures}
                      disabled={!planPret}
                      style={{ border: "1px solid var(--on-dark-soft)" }}
                    >
                      Meilleures places
                    </button>
                  </div>
                </div>

                {sieges.length > 0 && (
                  <div className="stack" style={{ gap: 12 }}>
                    <h2 className="t-md">Qui vient ?</h2>
                    <p className="b-sm">
                      Par défaut, chaque place est au tarif standard ({fcfa(prixPlace("standard", afrik))}). Indiquez les tarifs réduits :
                      justificatif demandé à l'entrée.
                      {afrik ? " Film africain : tarif AFRIKFILM appliqué." : ""}
                      {seance.relief ? ` Séance en 3D : lunettes à ${fcfa(LUNETTES_3D)} par place, ajoutées au total.` : ""}
                    </p>
                    <div className="tix">
                      <div className="tix-row">
                        <div>
                          <p className="t-sm">{tarifs[0].libelle}</p>
                          <p className="b-sm">{tarifs[0].detail}</p>
                        </div>
                        <output className="t-sm" style={{ minWidth: 132, textAlign: "center" }}>
                          {billets.standard}
                        </output>
                        <span className="price">{fcfa(prixPlace("standard", afrik))}</span>
                      </div>
                      {reduitsDispo.map((t) => (
                        <div className="tix-row" key={t.id}>
                          <div>
                            <p className="t-sm">{t.libelle}</p>
                            <p className="b-sm">{t.detail}</p>
                          </div>
                          <Compteur
                            n={reduits[t.id] ?? 0}
                            max={(reduits[t.id] ?? 0) + (billets.standard ?? 0)}
                            libelle={t.libelle}
                            onChange={(n) => setReduits({ ...reduits, [t.id]: n })}
                          />
                          <span className="price">{fcfa(prixPlace(t.id, afrik))}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-p" disabled={!sieges.length} onClick={() => setEtape(3)}>
                    Continuer
                    <Fleche />
                  </button>
                  <button type="button" className="btn btn-s" onClick={() => setEtape(1)}>
                    Changer de séance
                  </button>
                  <span className="b-sm" aria-live="polite">
                    {aide}
                  </span>
                </div>
              </section>
            )}

            {etape === 3 && (
              <section className="stepbox">
                <div className="stack" style={{ gap: 12 }}>
                  <h1 className="d-lg">
                    Confiserie
                  </h1>
                  <p className="lead">
                    {salle.confiserie
                      ? "Facultatif. Vous la retirez au comptoir avec votre référence. Les prix sont ceux de la carte du Majestic."
                      : `La carte de la confiserie de ${salle.nomComplet} n'est pas encore en ligne : pop-corn et boissons se commandent au comptoir, sur place.`}
                  </p>
                </div>
                <div>
                  {(salle.confiserie ? SNACKS : []).map((s) => (
                    <div className="snack" key={s.id}>
                      <img src={s.img} alt="" />
                      <div>
                        <h2 className="t-md">{s.titre}</h2>
                        <p className="b-sm">{s.detail}</p>
                        <p className="b-sm" style={{ color: "var(--ink)" }}>
                          {fcfa(s.prix)}
                        </p>
                      </div>
                      <Compteur n={snacks[s.id] ?? 0} max={9} libelle={s.titre} onChange={(n) => setSnacks({ ...snacks, [s.id]: n })} />
                    </div>
                  ))}
                </div>
                <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-p" onClick={() => setEtape(4)}>
                    Continuer
                    <Fleche />
                  </button>
                </div>
              </section>
            )}

            {etape === 4 && (
              <form className="stepbox" noValidate onSubmit={payer}>
                <h1 className="d-lg">
                  Vos coordonnées
                </h1>
                {fermeEnLigne && (
                  <div className="notice" role="status">
                    La réservation en ligne n'est pas encore ouverte. Réservez au {CINEMA.telephone} ou directement au guichet.
                  </div>
                )}
                <div className="stack" style={{ gap: 20, maxWidth: 560 }}>
                  <Champ id="nom" label="Nom et prénom" type="text" auto="name" valeur={v.nom} erreur={erreurs.nom} onChange={(x) => setV({ ...v, nom: x })} />
                  <Champ id="email" label="E-mail" type="email" auto="email" valeur={v.email} erreur={erreurs.email} onChange={(x) => setV({ ...v, email: x })} />
                  <Champ
                    id="telephone"
                    label="Téléphone"
                    type="tel"
                    auto="tel"
                    placeholder="6 90 12 34 56"
                    valeur={v.telephone}
                    erreur={erreurs.telephone}
                    onChange={(x) => setV({ ...v, telephone: x })}
                  />
                </div>
                <div className="stack" style={{ gap: 12, maxWidth: 720 }}>
                  <h2 className="t-sm">Le paiement</h2>
                  <div className="pays" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
                    {PAIEMENTS.map((p) => {
                      const dispo = PAIEMENTS_OUVERTS.includes(p.id);
                      return (
                        <button key={p.id} type="button" aria-pressed={paiement === p.id} disabled={!dispo} onClick={() => setPaiement(p.id)}>
                          {p.t}
                          <span className="b-sm" style={{ display: "block", fontWeight: 400, color: "var(--muted)" }}>
                            {p.d}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {erreursServeur.length > 0 && (
                  <div className="err-box" role="alert">
                    {erreursServeur.map((k) => (
                      <p key={k}>{erreurs[k]}</p>
                    ))}
                    {(erreurs.seance || erreurs.sieges) && (
                      <button type="button" className="tlink" onClick={() => setEtape(erreurs.seance ? 1 : 2)}>
                        Modifier ma sélection
                      </button>
                    )}
                  </div>
                )}
                <button type="submit" className="btn btn-p" style={{ alignSelf: "flex-start" }} disabled={envoi || !!fermeEnLigne}>
                  {envoi ? (
                    <>
                      <span className="spin" aria-hidden="true" />
                      Réservation en cours…
                    </>
                  ) : (
                    <>
                      Réserver, {fcfa(prix.total)} à régler au guichet
                      <Fleche />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <aside className="panel sum" aria-label="Votre commande">
            <div className="sum-top" key={film.id}>
              <img src={film.affiche} alt="" />
              <div>
                <h2 className="d-sm">{film.titre}</h2>
                <p className="b-sm">
                  {duree(film.minutes)} · {salle.nomComplet}
                </p>
              </div>
            </div>
            <dl>
              <div>
                <dt>Séance</dt>
                <dd>{seance ? `${libelleJour(seance.jour)}, ${seance.heure} (${libelleVersion(seance)})` : "À choisir"}</dd>
              </div>
              <div>
                <dt>Places</dt>
                <dd>{sieges.length ? sieges.join(", ") : "À choisir"}</dd>
              </div>
              {prix.lignes.map((l) => (
                <div key={l.libelle}>
                  <dt>{l.libelle}</dt>
                  <dd>{fcfa(l.montant)}</dd>
                </div>
              ))}
            </dl>
            <div className="total">
              <span>Total</span>
              <strong key={prix.total}>{fcfa(prix.total)}</strong>
            </div>
          </aside>
        </div>
      )}

      {etape === 5 && billet && (
        <section className="stepbox">
          <div className="stack" style={{ gap: 12 }}>
            <h1 className="d-lg">
              Bonne séance{billet.nom.trim() ? `, ${billet.nom.trim().split(" ")[0]}` : ""}
            </h1>
            <p className="lead">
              Vos places sont réservées. Réglez {fcfa(billet.total)} au guichet au moins 20 minutes avant la séance, avec la référence{" "}
              {billet.ref}. Le billet reste dans « Mes billets » sur cet appareil.
            </p>
          </div>
          <Billet billet={billet} festif />
          <div className="row no-print" style={{ gap: 16, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-p" onClick={recommencer}>
              Réserver une autre séance
            </button>
            <Link className="btn btn-s" href="/mes-billets">
              Voir mes billets
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function Siege({ id, pris, sieges, onClick }: { id: string; pris: Set<string>; sieges: string[]; onClick: (id: string) => void }) {
  const occupe = pris.has(id);
  return (
    <button
      type="button"
      className="seat"
      aria-label={`Rang ${id[0]}, siège ${id.slice(1)}${occupe ? ", réservé" : ""}`}
      aria-pressed={sieges.includes(id)}
      disabled={occupe}
      onClick={() => onClick(id)}
    >
      {id.slice(1)}
    </button>
  );
}

function Champ(p: {
  id: string;
  label: string;
  type: string;
  auto: string;
  valeur: string;
  erreur?: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <label htmlFor={`r-${p.id}`}>{p.label}</label>
      <input
        className="in"
        id={`r-${p.id}`}
        name={p.id}
        type={p.type}
        autoComplete={p.auto}
        placeholder={p.placeholder}
        required
        value={p.valeur}
        onChange={(e) => p.onChange(e.target.value)}
        aria-invalid={!!p.erreur}
        aria-describedby={p.erreur ? `r-${p.id}-e` : undefined}
      />
      {p.erreur && (
        <p className="err" id={`r-${p.id}-e`}>
          {p.erreur}
        </p>
      )}
    </div>
  );
}
