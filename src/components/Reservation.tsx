"use client";

import { use, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FILMS, trouverFilm } from "@/data/films";
import { MAX_PLACES, RANGS_CONFORT, SNACKS, SUPPLEMENT_CONFORT, TARIFS, fcfa, type TarifId } from "@/data/tarifs";
import {
  RANGS,
  SIEGES,
  detailPrix,
  emailValide,
  joursOuverts,
  libelleJour,
  meilleuresPlaces,
  seancePassee,
  siegesPris,
  telephoneValide,
  type Billet as TBillet,
  type Commande,
  type Erreurs,
  type Paiement,
} from "@/lib/reservation";
import { ajouterBillet, siegesDejaReserves, useMesBillets } from "@/lib/mesBillets";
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
  { id: "orange", t: "Orange Money", d: "Validation sur votre téléphone." },
  { id: "mtn", t: "MTN Mobile Money", d: "Validation sur votre téléphone." },
  { id: "guichet", t: "Au guichet", d: "Réglez 20 min avant la séance." },
];

const REDUITS = TARIFS.filter((t) => t.id !== "adulte");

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

export default function Reservation() {
  // Les dates et les billets déjà achetés n'existent que dans le navigateur.
  use(browser("Les séances dépendent de la date du jour et des billets gardés sur cet appareil."));
  const params = useSearchParams();
  const mesBillets = useMesBillets();
  const jours = useMemo(() => joursOuverts(), []);

  const filmInitial = trouverFilm(params.get("film")) ?? FILMS[0];
  const jourInitial = jours.includes(params.get("jour") ?? "") ? params.get("jour")! : jours[0];
  const heureParam = params.get("heure");
  const heureInitiale =
    heureParam && filmInitial.horaires.includes(heureParam) && !seancePassee(jourInitial, heureParam) ? heureParam : null;

  const [etape, setEtape] = useState(1);
  const [filmId, setFilmId] = useState(filmInitial.id);
  const [jour, setJour] = useState(jourInitial);
  const [heure, setHeure] = useState<string | null>(heureInitiale);
  const [sieges, setSieges] = useState<string[]>([]);
  const [reduits, setReduits] = useState<Partial<Record<TarifId, number>>>({});
  const [snacks, setSnacks] = useState<Record<string, number>>({});
  const [v, setV] = useState({ nom: "", email: "", telephone: "" });
  const [paiement, setPaiement] = useState<Paiement>("orange");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const [billet, setBillet] = useState<TBillet | null>(null);
  const [nbAuto, setNbAuto] = useState(2);
  const haut = useRef<HTMLOListElement>(null);

  const film = trouverFilm(filmId)!;

  useEffect(() => {
    haut.current?.scrollIntoView({ block: "start" });
  }, [etape]);

  const pris = useMemo(() => {
    if (!heure) return new Set<string>();
    const p = siegesPris(filmId, jour, heure);
    siegesDejaReserves(mesBillets, filmId, jour, heure).forEach((s) => p.add(s));
    return p;
  }, [filmId, jour, heure, mesBillets]);

  // Billets : les tarifs réduits choisis, le reste en tarif adulte.
  const nbReduits = REDUITS.reduce((a, t) => a + (reduits[t.id] ?? 0), 0);
  const billets: Partial<Record<TarifId, number>> = { ...reduits, adulte: Math.max(0, sieges.length - nbReduits) };
  const prix = detailPrix({ sieges, billets, snacks });

  const changerSeance = (o: { film?: string; jour?: string; heure?: string | null }) => {
    if (o.film !== undefined) setFilmId(o.film);
    if (o.jour !== undefined) setJour(o.jour);
    if ("heure" in o) setHeure(o.heure ?? null);
    setSieges([]);
    setReduits({});
  };

  const basculerSiege = (id: string) => {
    const n = sieges.includes(id) ? sieges.filter((x) => x !== id) : sieges.length < MAX_PLACES ? [...sieges, id].sort() : sieges;
    setSieges(n);
    // Garder des tarifs réduits cohérents avec le nombre de sièges.
    let trop = nbReduits - n.length;
    if (trop > 0) {
      const c = { ...reduits };
      for (const t of [...REDUITS].reverse()) {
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
    const commande: Commande = { film: filmId, jour, heure: heure!, sieges, billets, snacks, ...v, paiement };
    setEnvoi(true);
    try {
      const r = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commande),
      });
      const data = await r.json();
      if (!r.ok) {
        setErreurs(data.erreurs ?? { paiement: "La réservation n'a pas abouti." });
        return;
      }
      ajouterBillet(data.billet);
      setBillet(data.billet);
      setEtape(5);
    } catch {
      setErreurs({ paiement: "Connexion impossible. Vérifiez votre réseau et réessayez." });
    } finally {
      setEnvoi(false);
    }
  };

  const recommencer = () => {
    setEtape(1);
    setHeure(null);
    setSieges([]);
    setReduits({});
    setSnacks({});
    setBillet(null);
    setErreurs({});
  };

  const aide =
    etape === 1 && !heure
      ? "Choisissez un horaire pour continuer."
      : etape === 2 && !sieges.length
        ? "Choisissez au moins un siège."
        : etape === 2 && sieges.length === MAX_PLACES
          ? `${MAX_PLACES} places maximum par commande.`
          : "";

  const erreursServeur = (["film", "seance", "sieges", "billets", "paiement"] as const).filter((k) => erreurs[k]);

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
                  Quel film, <em>quelle heure ?</em>
                </h1>
                <div className="pick">
                  {FILMS.map((f) => (
                    <button key={f.id} type="button" aria-label={f.titre} aria-pressed={f.id === filmId} onClick={() => changerSeance({ film: f.id, heure: null })}>
                      <img src={f.affiche} alt="" />
                    </button>
                  ))}
                </div>
                <div className="stack" style={{ gap: 8 }}>
                  <h2 className="d-md">{film.titre}</h2>
                  <p className="lead">{film.synopsis}</p>
                  <p className="b-sm">
                    {film.genre}, {film.duree} · {film.classement} · {film.salle}
                    {film.relief ? " · en 3D" : ""}
                  </p>
                </div>
                <div className="stack" style={{ gap: 12 }}>
                  <h3 className="t-sm">Le jour</h3>
                  <div className="times">
                    {jours.map((d) => (
                      <button key={d} type="button" className="chip" aria-pressed={d === jour} onClick={() => changerSeance({ jour: d, heure: heure && !seancePassee(d, heure) ? heure : null })}>
                        {libelleJour(d)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="stack" style={{ gap: 12 }}>
                  <h3 className="t-sm">L’horaire</h3>
                  <div className="times">
                    {film.horaires.map((h) => {
                      const passe = seancePassee(jour, h);
                      return (
                        <button
                          key={h}
                          type="button"
                          className="chip"
                          aria-pressed={h === heure}
                          aria-disabled={passe || undefined}
                          disabled={passe}
                          title={passe ? "Séance déjà commencée" : undefined}
                          onClick={() => changerSeance({ heure: h })}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                  {film.horaires.every((h) => seancePassee(jour, h)) && (
                    <p className="b-sm">Les séances de ce jour sont passées. Choisissez demain.</p>
                  )}
                </div>
                <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-p" disabled={!heure} onClick={() => setEtape(2)}>
                    Choisir mes places
                    <Fleche />
                  </button>
                  <span className="b-sm" aria-live="polite">
                    {aide}
                  </span>
                </div>
              </section>
            )}

            {etape === 2 && heure && (
              <section className="stepbox">
                <div className="stack" style={{ gap: 12 }}>
                  <h1 className="d-lg">
                    Où vous <em>asseyez-vous ?</em>
                  </h1>
                  <p className="lead">
                    Touchez les sièges, ou laissez-nous trouver les mieux placés. Rangs {RANGS_CONFORT.join(" et ")} : fauteuils VIP
                    inclinables (+{fcfa(SUPPLEMENT_CONFORT)}).
                  </p>
                </div>
                <div className="room-box">
                  <div className="screen">
                    <img src={film.affiche} alt="" />
                  </div>
                  <div className="seats" role="group" aria-label="Plan de la salle, écran en haut">
                    {RANGS.map((r) => (
                      <div className="srow" key={r}>
                        <span>{r}</span>
                        {SIEGES.slice(0, 4).map((k) => (
                          <Siege key={k} id={r + k} pris={pris} sieges={sieges} onClick={basculerSiege} />
                        ))}
                        <span />
                        {SIEGES.slice(4).map((k) => (
                          <Siege key={k} id={r + k} pris={pris} sieges={sieges} onClick={basculerSiege} />
                        ))}
                        <span />
                      </div>
                    ))}
                  </div>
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
                      <i style={{ background: "repeating-linear-gradient(45deg, #6c6a64 0 2px, transparent 2px 5px)", borderColor: "transparent" }} />
                      Pris
                    </span>
                    <span>Rangs {RANGS_CONFORT.join(", ")} : VIP</span>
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
                    <button type="button" className="btn btn-d" onClick={choisirMeilleures} style={{ border: "1px solid var(--on-dark-soft)" }}>
                      Meilleures places
                    </button>
                  </div>
                </div>

                {sieges.length > 0 && (
                  <div className="stack" style={{ gap: 12 }}>
                    <h2 className="t-md">Qui vient ?</h2>
                    <p className="b-sm">
                      Par défaut, chaque place est au tarif adulte ({fcfa(TARIFS[0].prix)}). Indiquez les tarifs réduits, justificatif demandé
                      à l’entrée.
                    </p>
                    <div className="tix">
                      <div className="tix-row">
                        <div>
                          <p className="t-sm">Adulte</p>
                          <p className="b-sm">{TARIFS[0].detail}</p>
                        </div>
                        <output className="t-sm" style={{ minWidth: 132, textAlign: "center" }}>
                          {billets.adulte}
                        </output>
                        <span className="price">{fcfa(TARIFS[0].prix)}</span>
                      </div>
                      {REDUITS.map((t) => (
                        <div className="tix-row" key={t.id}>
                          <div>
                            <p className="t-sm">{t.libelle}</p>
                            <p className="b-sm">{t.detail}</p>
                          </div>
                          <Compteur
                            n={reduits[t.id] ?? 0}
                            max={(reduits[t.id] ?? 0) + (billets.adulte ?? 0)}
                            libelle={t.libelle}
                            onChange={(n) => setReduits({ ...reduits, [t.id]: n })}
                          />
                          <span className="price">{fcfa(t.prix)}</span>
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
                    Un petit creux <em>avant le film ?</em>
                  </h1>
                  <p className="lead">C’est facultatif. Tout vous attend au comptoir, avec votre référence.</p>
                </div>
                <div>
                  {SNACKS.map((s) => (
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
                  On l’envoie <em>à qui ?</em>
                </h1>
                <div className="stack" style={{ gap: 20, maxWidth: 560 }}>
                  <Champ id="nom" label="Nom et prénom" type="text" auto="name" valeur={v.nom} erreur={erreurs.nom} onChange={(x) => setV({ ...v, nom: x })} />
                  <Champ id="email" label="E-mail" type="email" auto="email" valeur={v.email} erreur={erreurs.email} onChange={(x) => setV({ ...v, email: x })} />
                  <Champ
                    id="telephone"
                    label="Téléphone (Mobile Money)"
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
                    {PAIEMENTS.map((p) => (
                      <button key={p.id} type="button" aria-pressed={paiement === p.id} onClick={() => setPaiement(p.id)}>
                        {p.t}
                        <span className="b-sm" style={{ display: "block", fontWeight: 400, color: "var(--muted)" }}>
                          {p.d}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="b-sm">
                    Paiement mobile : <span className="todo">[À BRANCHER sur Orange Money / MTN MoMo]</span>. Pour l’instant, aucun montant
                    n’est débité.
                  </p>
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
                <button type="submit" className="btn btn-p" style={{ alignSelf: "flex-start" }} disabled={envoi}>
                  {envoi ? (
                    <>
                      <span className="spin" aria-hidden="true" />
                      Réservation en cours…
                    </>
                  ) : (
                    <>
                      {paiement === "guichet" ? "Réserver" : "Payer"} {fcfa(prix.total)}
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
                  {film.duree} · {film.salle}
                </p>
              </div>
            </div>
            <dl>
              <div>
                <dt>Séance</dt>
                <dd>{heure ? `${libelleJour(jour)}, ${heure}` : "À choisir"}</dd>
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
              Bonne séance{billet.nom.trim() ? `, ${billet.nom.trim().split(" ")[0]}` : ""} <em>!</em>
            </h1>
            <p className="lead">
              {billet.statut === "a-regler"
                ? `Vos places sont réservées. Réglez ${fcfa(billet.total)} au guichet au moins 20 minutes avant la séance, avec la référence ${billet.ref}.`
                : "Votre billet est prêt. Montrez le QR code à l’entrée. Il reste dans « Mes billets » sur cet appareil."}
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
  const vip = RANGS_CONFORT.includes(id[0]);
  return (
    <button
      type="button"
      className="seat"
      aria-label={`Rang ${id[0]}, siège ${id.slice(1)}${vip ? ", VIP" : ""}${occupe ? ", pris" : ""}`}
      aria-pressed={sieges.includes(id)}
      data-vip={vip || undefined}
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
