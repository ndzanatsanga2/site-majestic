"use client";

import { useEffect, useState, type CSSProperties } from "react";
import QRCode from "qrcode";
import { salle } from "@/data/cinema";
import { fcfa } from "@/data/tarifs";
import { libelleJourLong, type Billet as TBillet } from "@/lib/reservation";
import { Grain } from "./Icones";
import { useMouvementReduit } from "./useMouvementReduit";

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
  const reduit = useMouvementReduit();
  const [qr, setQr] = useState<string>("");
  const [dechire, setDechire] = useState(false);
  useEffect(() => {
    QRCode.toDataURL(`MAJESTIC|${billet.ref}|${billet.seance}|${billet.sieges.join(",")}`, {
      margin: 0,
      width: 240,
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQr, () => setQr(""));
  }, [billet]);

  // Pluie de pop-corn à l'arrivée du billet (sauf si les animations sont réduites).
  const [grains, setGrains] = useState(() => (festif ? pluie(reduitMaintenant()) : []));

  const regler = billet.statut === "a-regler";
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
                  <dt>{billet.statut === "annule" ? "Réservation annulée" : regler ? "À régler au guichet" : "Total payé"}</dt>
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
            data-torn={String(dechire)}
            aria-label={dechire ? "Remettre le talon" : "Détacher le talon"}
            onClick={() => {
              setDechire(!dechire);
              if (!dechire) setGrains(pluie(reduit));
            }}
          >
            {qr ? <img className="qr" src={qr} alt={`QR code du billet ${billet.ref}`} /> : <span className="qr" />}
            <span className="t-md" style={{ color: "inherit" }}>
              {dechire ? "Entrée validée" : "Détacher le talon"}
            </span>
            <span className="ref">{billet.ref}</span>
          </button>
        </div>
      </div>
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
