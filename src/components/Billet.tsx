"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import QRCode from "qrcode";
import { salle } from "@/data/cinema";
import { fcfa } from "@/data/tarifs";
import { heureLocale, libelleJourLong, type Billet as TBillet } from "@/lib/reservation";
import { majBillet, marquerUtilise } from "@/lib/mesBillets";
import { Grain } from "./Icones";

/** Fichier .ics pour ajouter la séance à l'agenda du téléphone. */
function fichierAgenda(b: TBillet) {
  const sl = salle(b.cinema);
  const debut = new Date(b.debut);
  const fin = new Date(debut.getTime() + (b.minutes + 20) * 60000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Majestic Cinema Cameroun//Billetterie//FR",
    "BEGIN:VEVENT",
    `UID:${b.ref}@majesticcinema.cm`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(debut)}`,
    `DTEND:${f(fin)}`,
    `SUMMARY:${b.titre} au ${sl.nomComplet}`,
    `LOCATION:${sl.adresse}`,
    `DESCRIPTION:Réservation ${b.ref} - Places ${b.sieges.join(" ")}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${b.titre} dans une heure`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `majestic-${b.ref}.ics`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function reduitMaintenant() {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pluie(reduit: boolean): { id: number; st: CSSProperties }[] {
  if (reduit) return [];
  const base = Date.now();
  return Array.from({ length: 22 }, (_, i) => ({
    id: base + i,
    st: {
      left: `${4 + i * 4.3}%`,
      "--x": `${Math.round(Math.random() * 120 - 60)}px`,
      "--y": `${Math.round(-70 - Math.random() * 90)}px`,
      animationDelay: `${i * 25}ms`,
    } as CSSProperties,
  }));
}

export default function Billet({ billet, festif = false }: { billet: TBillet; festif?: boolean }) {
  const [qr, setQr] = useState<string>("");
  // Talon détaché par le contrôleur : définitif. Suivi depuis la billetterie, gardé sur l'appareil.
  const [utilise, setUtilise] = useState<string | null>(billet.utiliseLe ?? null);
  const [statut, setStatut] = useState(billet.statut);
  const info = useRef<HTMLDialogElement>(null);
  // Pluie de pop-corn à l'arrivée du billet (sauf si les animations sont réduites).
  const [grains, setGrains] = useState(() => (festif ? pluie(reduitMaintenant()) : []));

  useEffect(() => {
    // Le QR code ouvre la fiche de contrôle du billet chez la personne qui le scanne.
    QRCode.toDataURL(`${location.origin}/controle?b=${billet.ref}`, {
      margin: 0,
      width: 320,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQr, () => setQr(""));
  }, [billet.ref]);

  // Tant que le billet est affiché, on suit son état : le talon se détache dès que le contrôleur valide l'entrée.
  const fini = !!utilise || statut === "annule";
  useEffect(() => {
    if (fini) return;
    let arret = false;
    const verifier = () => {
      if (document.hidden) return;
      fetch(`/api/reservations/${billet.ref}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const b = d?.billet;
          if (arret || !b) return;
          if (b.statut !== statut) {
            setStatut(b.statut);
            majBillet(billet.ref, { statut: b.statut });
          }
          if (b.utiliseLe) {
            setUtilise(b.utiliseLe);
            marquerUtilise(billet.ref, b.utiliseLe);
            if (!reduitMaintenant()) setGrains(pluie(false));
          }
        })
        .catch(() => {});
    };
    verifier();
    const minuterie = setInterval(verifier, 8000);
    return () => {
      arret = true;
      clearInterval(minuterie);
    };
  }, [billet.ref, fini, statut]);


  const regler = statut === "a-regler";
  const sl = salle(billet.cinema);
  const version = billet.version ? (billet.relief ? `${billet.version} 3D` : billet.version) : "";

  return (
    <>
      <div className="billet-zone">
        {grains.map((g) => (
          <Grain key={g.id} style={g.st} />
        ))}
        <div className="billet">
          <div className="bl">
            <img src={billet.affiche} alt={`Affiche du film ${billet.titre}`} />
            <div className="bl-t">
              <h2 className="d-md">{billet.titre}</h2>
              <dl>
                <div>
                  <dt>Cinéma</dt>
                  <dd>{sl.nomComplet}</dd>
                </div>
                <div>
                  <dt>Jour</dt>
                  <dd>{libelleJourLong(billet.jour)}</dd>
                </div>
                <div>
                  <dt>Heure</dt>
                  <dd>
                    {billet.heure}
                    {version ? ` · ${version}` : ""}
                  </dd>
                </div>
                <div>
                  <dt>Places</dt>
                  <dd>{billet.sieges.join(", ")}</dd>
                </div>
                <div>
                  <dt>{statut === "annule" ? "Réservation annulée" : regler ? "À régler au guichet" : "Total payé"}</dt>
                  <dd>{fcfa(billet.total)}</dd>
                </div>
                <div>
                  <dt>Au nom de</dt>
                  <dd>{billet.nom}</dd>
                </div>
                <div>
                  <dt>Référence</dt>
                  <dd className="ref">{billet.ref}</dd>
                </div>
              </dl>
            </div>
          </div>
          <button
            type="button"
            className="stub"
            data-torn={String(!!utilise)}
            disabled={!!utilise || statut === "annule"}
            aria-label={utilise ? "Talon détaché, entrée validée" : "Comment le talon est détaché"}
            onClick={() => info.current?.showModal()}
          >
            {qr ? <img className="qr" src={qr} alt={`QR code du billet ${billet.ref}`} /> : <span className="qr" />}
            <span className="t-md" style={{ color: "inherit" }}>
              {utilise ? "Entrée validée" : statut === "annule" ? "Billet annulé" : "À montrer à l'entrée"}
            </span>
            <span className="ref">{utilise ? `Talon détaché à ${heureLocale(new Date(utilise))}` : billet.ref}</span>
          </button>
        </div>
      </div>
      <dialog ref={info} className="confirme" aria-labelledby={`info-${billet.ref}`}>
        <h2 id={`info-${billet.ref}`} className="t-lg">À l'entrée de la salle</h2>
        <p>
          Le contrôleur scanne ce QR code et détache le talon. Une fois détaché, il ne peut plus être remis : le billet ne sert
          qu'une fois.{regler ? ` Pensez à régler ${fcfa(billet.total)} au guichet avant la séance.` : ""}
        </p>
        <div className="confirme-acts">
          <button type="button" className="btn btn-p" onClick={() => info.current?.close()}>
            Compris
          </button>
        </div>
      </dialog>
      <div className="billet-acts no-print">
        <button type="button" className="btn btn-s" onClick={() => window.print()}>
          Imprimer ou enregistrer en PDF
        </button>
        <button type="button" className="btn btn-s" onClick={() => fichierAgenda(billet)}>
          Ajouter à mon agenda
        </button>
        {qr && (
          <a className="btn btn-s" href={qr} download={`majestic-${billet.ref}.png`}>
            Télécharger le QR code
          </a>
        )}
      </div>
    </>
  );
}
