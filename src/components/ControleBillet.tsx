"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, CircleX, TriangleAlert, Ticket, X, LoaderCircle } from "lucide-react";
import { salle } from "@/data/cinema";
import { fcfa } from "@/data/tarifs";
import { heureLocale, jourLocal, libelleJourLong, type Controle } from "@/lib/reservation";

type Etat =
  | { t: "chargement" }
  | { t: "introuvable" }
  | { t: "panne" }
  | { t: "ok"; billet: Controle; juste?: boolean };

/** Fenêtre qui s'ouvre chez la personne qui scanne le QR code d'un billet. */
export default function ControleBillet() {
  const ref = (useSearchParams().get("b") ?? "").trim().toUpperCase();
  const [etat, setEtat] = useState<Etat>({ t: "chargement" });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const boite = useRef<HTMLDialogElement>(null);

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`/api/reservations/${encodeURIComponent(ref)}`, { cache: "no-store" });
      if (r.status === 404) return setEtat({ t: "introuvable" });
      if (!r.ok) return setEtat({ t: "panne" });
      setEtat({ t: "ok", billet: (await r.json()).billet });
    } catch {
      setEtat({ t: "panne" });
    }
  }, [ref]);

  useEffect(() => {
    const d = boite.current;
    if (d && !d.open) d.showModal();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement initial depuis l'API
    charger();
  }, [charger]);

  async function valider() {
    setEnvoi(true);
    setErreur("");
    try {
      const r = await fetch(`/api/reservations/${encodeURIComponent(ref)}/valider`, { method: "POST" });
      const data = await r.json().catch(() => ({}));
      if (data.billet) setEtat({ t: "ok", billet: data.billet, juste: !data.deja });
      else setErreur(data.erreur ?? "Validation impossible. Réessayez.");
    } catch {
      setErreur("Pas de connexion. Réessayez.");
    } finally {
      setEnvoi(false);
    }
  }

  let verdict: { cls: string; Ic: typeof CircleCheck; titre: string; texte?: string } | null = null;
  if (etat.t === "introuvable") verdict = { cls: "ko", Ic: CircleX, titre: "Billet introuvable", texte: `Aucune réservation ne porte la référence ${ref || "scannée"}.` };
  if (etat.t === "panne") verdict = { cls: "ko", Ic: TriangleAlert, titre: "Vérification impossible", texte: "Le service ne répond pas. Vérifiez la connexion puis réessayez." };
  if (etat.t === "ok") {
    const b = etat.billet;
    if (b.statut === "annule") verdict = { cls: "ko", Ic: CircleX, titre: "Réservation annulée", texte: "Ce billet ne donne pas accès à la salle." };
    else if (b.utiliseLe && etat.juste) verdict = { cls: "ok", Ic: CircleCheck, titre: "Entrée validée", texte: `Talon détaché à ${heureLocale(new Date(b.utiliseLe))}. Bonne séance.` };
    else if (b.utiliseLe) verdict = { cls: "ko", Ic: CircleX, titre: "Billet déjà utilisé", texte: `Talon détaché le ${libelleJourLong(jourLocal(new Date(b.utiliseLe))).toLowerCase()} à ${heureLocale(new Date(b.utiliseLe))}.` };
    else verdict = { cls: "ok", Ic: CircleCheck, titre: "Billet valide", texte: "Le talon n'a pas encore été détaché." };
  }

  const b = etat.t === "ok" ? etat.billet : null;
  const autreJour = b && b.jour !== jourLocal();
  const version = b ? (b.relief ? `${b.version} 3D` : b.version) : "";

  return (
    <dialog ref={boite} className="controle" aria-labelledby="controle-titre" onCancel={(e) => e.preventDefault()}>
      <div className="controle-tete">
        <span className="controle-marque">
          <Ticket size={18} aria-hidden /> Contrôle du billet
        </span>
        <Link href="/" className="controle-fermer" aria-label="Fermer">
          <X size={20} aria-hidden />
        </Link>
      </div>

      {etat.t === "chargement" ? (
        <div className="controle-attente" role="status">
          <LoaderCircle className="tourne" size={32} aria-hidden />
          <p>Vérification du billet {ref}…</p>
        </div>
      ) : (
        verdict && (
          <div className={`controle-verdict controle-${verdict.cls}`} role="status">
            <verdict.Ic size={44} aria-hidden />
            <div>
              <h1 id="controle-titre">{verdict.titre}</h1>
              {verdict.texte && <p>{verdict.texte}</p>}
            </div>
          </div>
        )
      )}

      {b && (
        <div className="controle-corps">
          <div className="controle-film">
            <img src={b.affiche} alt="" />
            <div>
              <h2>{b.titre}</h2>
              <p>{salle(b.cinema).nomComplet}</p>
            </div>
          </div>
          {autreJour && b.statut !== "annule" && !b.utiliseLe && (
            <p className="controle-alerte">
              <TriangleAlert size={18} aria-hidden /> Ce billet est pour le {libelleJourLong(b.jour).toLowerCase()}, pas pour aujourd'hui.
            </p>
          )}
          <dl>
            <div><dt>Séance</dt><dd>{libelleJourLong(b.jour)}, {b.heure}{version ? ` · ${version}` : ""}</dd></div>
            <div><dt>Places</dt><dd className="controle-places">{b.sieges.join(", ") || "non indiquées"}</dd></div>
            <div><dt>Entrées</dt><dd>{b.places}</dd></div>
            <div><dt>Au nom de</dt><dd>{b.nom}</dd></div>
            <div><dt>{b.statut === "a-regler" ? "À régler au guichet" : "Total"}</dt><dd>{fcfa(b.total)}{b.statut === "paye" ? " (payé)" : ""}</dd></div>
            <div><dt>Référence</dt><dd className="ref">{b.ref}</dd></div>
          </dl>
        </div>
      )}

      <div className="controle-actions">
        {erreur && <p className="controle-erreur" role="alert">{erreur}</p>}
        {b && b.statut !== "annule" && !b.utiliseLe && (
          <button type="button" className="btn btn-p" onClick={valider} disabled={envoi}>
            {envoi ? "Validation…" : "Valider l'entrée et détacher le talon"}
          </button>
        )}
        {etat.t === "panne" && (
          <button type="button" className="btn btn-p" onClick={() => { setEtat({ t: "chargement" }); charger(); }}>
            Réessayer
          </button>
        )}
        <Link href="/" className="btn btn-s">Fermer</Link>
      </div>
    </dialog>
  );
}
