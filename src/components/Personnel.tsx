"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LockKeyhole, LogOut, QrCode, RefreshCw, ScanLine } from "lucide-react";
import Scanner from "./Scanner";
import { SALLES, type SalleId } from "@/data/cinema";
import { fcfa } from "@/data/tarifs";
import { jourLocal, libelleJourLong, type Controle } from "@/lib/reservation";

type Seance = { id: number; heure: string; titre: string; reservations: Controle[] };
type Session = { personnel: boolean; configure: boolean } | null;

/** Chemin de retour après connexion : seulement une page de ce site. */
function retourSur(r: string | null): string | null {
  return r && r.startsWith("/") && !r.startsWith("//") && !r.startsWith("/\\") ? r : null;
}

function pluriel(n: number, un: string, plusieurs: string): string {
  return `${n} ${n > 1 ? plusieurs : un}`;
}

function libelleStatut(b: Controle): string {
  if (b.utiliseLe) return "Entrée validée";
  if (b.statut === "annule") return b.motif === "non-reglee" ? "Annulée (non réglée)" : "Annulée";
  return b.statut === "paye" ? "Payée" : "À régler";
}

export default function Personnel() {
  const router = useRouter();
  const params = useSearchParams();
  const retour = retourSur(params.get("retour"));
  // ?scan=1 : la caméra s'ouvre directement (bouton « Scanner le billet suivant »).
  const [scan, setScan] = useState(params.get("scan") === "1");
  const surRef = useCallback((ref: string) => router.push(`/controle?b=${ref}`), [router]);
  const [session, setSession] = useState<Session>(null);
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [cinema, setCinema] = useState<SalleId>(SALLES[0].id);
  const [jour, setJour] = useState(() => jourLocal());
  const [seances, setSeances] = useState<Seance[] | null>(null);
  const [recherche, setRecherche] = useState("");
  const [occupe, setOccupe] = useState("");

  useEffect(() => {
    fetch("/api/personnel/session", { cache: "no-store" })
      .then((r) => r.json())
      .then(setSession, () => setSession({ personnel: false, configure: true }));
  }, []);

  const charger = useCallback(async () => {
    setSeances(null);
    const r = await fetch(`/api/personnel/reservations?jour=${jour}&cinema=${cinema}`, { cache: "no-store" });
    if (r.status === 401) return setSession({ personnel: false, configure: true });
    const d = await r.json().catch(() => ({}));
    setSeances(d.seances ?? []);
  }, [jour, cinema]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement depuis l'API
    if (session?.personnel) charger();
  }, [session, charger]);

  async function connecter(e: FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    const r = await fetch("/api/personnel/connexion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }).catch(() => null);
    setEnvoi(false);
    const d = await r?.json().catch(() => ({}));
    if (!r || !r.ok) return setErreur(d?.erreur ?? "Connexion impossible. Réessayez.");
    setCode("");
    if (retour) router.push(retour);
    else setSession({ personnel: true, configure: true });
  }

  async function deconnecter() {
    await fetch("/api/personnel/deconnexion", { method: "POST" }).catch(() => {});
    setSession({ personnel: false, configure: true });
  }

  async function agir(ref: string, action: "encaisser" | "annuler") {
    if (action === "annuler" && !confirm(`Annuler la réservation ${ref} ? Les places redeviendront libres.`)) return;
    setOccupe(ref);
    const r = await fetch(`/api/personnel/reservations/${ref}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => null);
    const d = await r?.json().catch(() => ({}));
    setOccupe("");
    if (r?.status === 401) return setSession({ personnel: false, configure: true });
    if (d?.erreur) alert(d.erreur);
    charger();
  }

  if (!session) return <p className="b-sm">Chargement…</p>;

  if (!session.configure) {
    return (
      <div className="perso-carte">
        <h1 className="d-sm">Accès personnel</h1>
        <p>L'accès du personnel n'est pas encore configuré (variable PERSONNEL_CODE).</p>
      </div>
    );
  }

  if (!session.personnel) {
    return (
      <form className="perso-carte" onSubmit={connecter}>
        <span className="vide-ic"><LockKeyhole size={32} aria-hidden="true" /></span>
        <h1 className="d-sm">Accès personnel</h1>
        <p className="b-sm">Réservé au personnel du Majestic : contrôle des billets, encaissement et annulation.</p>
        <div className="field" style={{ width: "100%" }}>
          <label htmlFor="p-code">Code du personnel</label>
          <input
            className="in"
            id="p-code"
            type="password"
            autoComplete="current-password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-invalid={!!erreur}
            aria-describedby="p-code-e"
          />
          {erreur && <p className="err" id="p-code-e" role="alert">{erreur}</p>}
        </div>
        <button type="submit" className="btn btn-p" disabled={envoi || !code.trim()}>
          {envoi ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    );
  }

  return (
    <div className="stack" style={{ gap: 32 }}>
      {scan && <Scanner onRef={surRef} onFermer={() => setScan(false)} />}
      <button type="button" className="btn btn-p perso-scan" onClick={() => setScan(true)}>
        <QrCode size={24} aria-hidden="true" /> Scanner un billet
      </button>
      <div className="perso-tete">
        <h1 className="d-lg">Réservations</h1>
        <button type="button" className="btn btn-s" onClick={deconnecter}>
          <LogOut size={18} aria-hidden="true" /> Se déconnecter
        </button>
      </div>

      <form
        className="perso-outils"
        onSubmit={(e) => {
          e.preventDefault();
          const ref = recherche.trim().toUpperCase();
          if (ref) router.push(`/controle?b=${encodeURIComponent(ref.startsWith("MJ-") ? ref : `MJ-${ref}`)}`);
        }}
      >
        <label className="field">
          <span>Cinéma</span>
          <select className="sel" value={cinema} onChange={(e) => setCinema(e.target.value as SalleId)}>
            {SALLES.map((sl) => (
              <option key={sl.id} value={sl.id}>{sl.nomComplet}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Jour</span>
          <input className="in" type="date" value={jour} onChange={(e) => e.target.value && setJour(e.target.value)} />
        </label>
        <label className="field">
          <span>Contrôler une référence</span>
          <input className="in" placeholder="MJ-XXXXXX" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-p">
          <ScanLine size={18} aria-hidden="true" /> Contrôler
        </button>
        <button type="button" className="btn btn-s" onClick={charger}>
          <RefreshCw size={18} aria-hidden="true" /> Actualiser
        </button>
      </form>

      <p className="b-sm">
        {libelleJourLong(jour)}. Pour contrôler un billet, touchez « Scanner un billet » ou tapez sa référence.
      </p>

      {seances === null ? (
        <p className="b-sm">Chargement des réservations…</p>
      ) : seances.length === 0 ? (
        <p className="lead">Aucune réservation pour ce jour dans ce cinéma.</p>
      ) : (
        seances.map((s) => {
          const actives = s.reservations.filter((b) => b.statut !== "annule");
          return (
            <section key={s.id} className="perso-seance">
              <h2 className="t-lg">
                {s.heure} · {s.titre}
              </h2>
              <p className="b-sm">
                {pluriel(actives.reduce((a, b) => a + b.sieges.length, 0), "place réservée", "places réservées")},{" "}
                {pluriel(actives.filter((b) => b.utiliseLe).reduce((a, b) => a + b.sieges.length, 0), "entrée validée", "entrées validées")}
              </p>
              <div className="perso-table">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Référence</th>
                      <th scope="col">Nom</th>
                      <th scope="col">Téléphone</th>
                      <th scope="col">Places</th>
                      <th scope="col">Montant</th>
                      <th scope="col">État</th>
                      <th scope="col"><span className="sr">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.reservations.map((b) => (
                      <tr key={b.ref} data-etat={b.utiliseLe ? "entre" : b.statut}>
                        <td className="ref">
                          <Link href={`/controle?b=${b.ref}`}>{b.ref}</Link>
                        </td>
                        <td>{b.nom}</td>
                        <td>{b.telephone ? <a href={`tel:${b.telephone.replace(/\s/g, "")}`}>{b.telephone}</a> : null}</td>
                        <td>{b.sieges.join(", ") || "-"}</td>
                        <td>{b.total !== undefined ? fcfa(b.total) : ""}</td>
                        <td>{libelleStatut(b)}</td>
                        <td>
                          <div className="perso-acts">
                          {b.statut === "a-regler" && !b.utiliseLe && (
                            <button type="button" className="btn btn-p" disabled={occupe === b.ref} onClick={() => agir(b.ref, "encaisser")}>
                              Encaisser
                            </button>
                          )}
                          {b.statut !== "annule" && !b.utiliseLe && (
                            <button type="button" className="btn btn-s" disabled={occupe === b.ref} onClick={() => agir(b.ref, "annuler")}>
                              Annuler
                            </button>
                          )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
