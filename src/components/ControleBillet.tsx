"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, CircleX, TriangleAlert, Ticket, X, LoaderCircle, ScanLine } from "lucide-react";
import { salle } from "@/data/cinema";
import { fcfa } from "@/data/tarifs";
import { heureLocale, jourLocal, libelleJourLong, type Controle } from "@/lib/reservation";

type Etat =
  | { t: "chargement" }
  | { t: "introuvable" }
  | { t: "panne" }
  | { t: "ok"; billet: Controle; personnel: boolean; juste?: boolean };

/** Fenêtre qui s'ouvre chez la personne qui scanne le QR code d'un billet. */
export default function ControleBillet() {
  const ref = (useSearchParams().get("b") ?? "").trim().toUpperCase();
  const [etat, setEtat] = useState<Etat>({ t: "chargement" });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const boite = useRef<HTMLDivElement>(null);

  const charger = useCallback(async () => {
    if (!/^MJ-[A-HJ-NP-Z2-9]{6}$/.test(ref)) return setEtat({ t: "introuvable" });
    try {
      const r = await fetch(`/api/reservations/${encodeURIComponent(ref)}`, { cache: "no-store" });
      if (r.status === 404) return setEtat({ t: "introuvable" });
      if (!r.ok) return setEtat({ t: "panne" });
      const d = await r.json();
      setEtat({ t: "ok", billet: d.billet, personnel: d.personnel === true });
    } catch {
      setEtat({ t: "panne" });
    }
  }, [ref]);

  useEffect(() => {
    // La fenêtre couvre la page : la page dessous ne défile plus.
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chargement initial depuis l'API
    charger();
  }, [charger]);

  async function valider(paye: boolean) {
    setEnvoi(true);
    setErreur("");
    try {
      const r = await fetch(`/api/reservations/${encodeURIComponent(ref)}/valider`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paye }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 401) setErreur("Votre session a expiré. Reconnectez-vous à l'accès personnel.");
      else if (data.erreur) setErreur(data.erreur);
      if (data.billet) setEtat({ t: "ok", billet: data.billet, personnel: r.status !== 401, juste: r.ok && !data.deja });
      else if (!data.erreur && r.status !== 401) setErreur("Validation impossible. Réessayez.");
      boite.current?.scrollTo({ top: 0 });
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
    if (b.statut === "annule")
      verdict = {
        cls: "ko",
        Ic: CircleX,
        titre: "Réservation annulée",
        texte:
          b.motif === "non-reglee"
            ? "Elle n'a pas été réglée avant le début de la séance : les places ont été libérées."
            : "Ce billet ne donne pas accès à la salle.",
      };
    else if (b.utiliseLe && etat.juste) verdict = { cls: "ok", Ic: CircleCheck, titre: "Entrée validée", texte: `Talon détaché à ${heureLocale(new Date(b.utiliseLe))}. Bonne séance.` };
    else if (b.utiliseLe) verdict = { cls: "ko", Ic: CircleX, titre: "Billet déjà utilisé", texte: `Talon détaché le ${libelleJourLong(jourLocal(new Date(b.utiliseLe))).toLowerCase()} à ${heureLocale(new Date(b.utiliseLe))}.` };
    else if (b.statut === "a-regler")
      verdict = {
        cls: "regler",
        Ic: TriangleAlert,
        titre: "À régler avant l'entrée",
        texte: b.total !== undefined ? `${fcfa(b.total)} à encaisser.` : "Le billet se règle au guichet avant la séance.",
      };
    else verdict = { cls: "ok", Ic: CircleCheck, titre: "Billet valide", texte: "Billet réglé. Le talon n'a pas encore été détaché." };
  }

  const b = etat.t === "ok" ? etat.billet : null;
  const autreJour = b && b.jour !== jourLocal();
  const version = b ? (b.relief ? `${b.version} 3D` : b.version) : "";

  // Attachée à <body> : aucune section de la page (filigrane, pied de page) ne peut passer devant.
  return createPortal(
    <div className="controle-voile">
    <div ref={boite} className="controle" role="dialog" aria-modal="true" aria-labelledby="controle-titre">
      <div className="controle-tete">
        <span className="controle-marque">
          <Ticket size={18} aria-hidden /> Contrôle du billet
        </span>
        <Link href={etat.t === "ok" && etat.personnel ? "/personnel" : "/"} className="controle-fermer" aria-label="Fermer">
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
            {b.nom !== undefined && <div><dt>Au nom de</dt><dd>{b.nom}</dd></div>}
            {b.telephone && <div><dt>Téléphone</dt><dd><a href={`tel:${b.telephone.replace(/\s/g, "")}`}>{b.telephone}</a></dd></div>}
            {b.total !== undefined && (
              <div><dt>{b.statut === "a-regler" ? "À encaisser" : "Total"}</dt><dd>{fcfa(b.total)}{b.statut === "paye" ? " (payé)" : ""}</dd></div>
            )}
            <div><dt>Référence</dt><dd className="ref">{b.ref}</dd></div>
          </dl>
        </div>
      )}

      <div className="controle-actions">
        {erreur && <p className="controle-erreur" role="alert">{erreur}</p>}
        {etat.t === "ok" && b && etat.personnel && b.statut !== "annule" && !b.utiliseLe && (
          <button type="button" className="btn btn-p" onClick={() => valider(b.statut === "a-regler")} disabled={envoi}>
            {envoi ? "Validation…" : b.statut === "a-regler" ? "Paiement reçu, valider l'entrée" : "Valider l'entrée et détacher le talon"}
          </button>
        )}
        {etat.t === "ok" && b && !etat.personnel && b.statut !== "annule" && !b.utiliseLe && (
          <>
            <p className="controle-note">Le talon est détaché par le personnel du cinéma, à l'entrée de la salle.</p>
            <Link className="btn btn-s" href={`/personnel?retour=${encodeURIComponent(`/controle?b=${ref}`)}`}>
              Accès personnel
            </Link>
          </>
        )}
        {etat.t === "panne" && (
          <button type="button" className="btn btn-p" onClick={() => { setEtat({ t: "chargement" }); charger(); }}>
            Réessayer
          </button>
        )}
        {etat.t === "ok" && etat.personnel ? (
          <>
            <Link href="/personnel?scan=1" className="btn btn-p">
              <ScanLine size={18} aria-hidden="true" /> Scanner le billet suivant
            </Link>
            <Link href="/personnel" className="btn btn-s">Retour aux réservations</Link>
          </>
        ) : (
          <Link href="/" className="btn btn-s">Fermer</Link>
        )}
      </div>
    </div>
    </div>,
    document.body,
  );
}
