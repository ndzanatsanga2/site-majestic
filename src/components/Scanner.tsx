"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Référence d'un billet dans le texte d'un QR code (adresse /controle?b=MJ-XXXXXX ou référence seule).
const REF = /MJ-[A-HJ-NP-Z2-9]{6}/i;

type Detecteur = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type ClasseDetecteur = {
  new (o: { formats: string[] }): Detecteur;
  getSupportedFormats?: () => Promise<string[]>;
};

/** Caméra plein écran qui lit le QR code d'un billet et renvoie sa référence. */
export default function Scanner({ onRef, onFermer }: { onRef: (ref: string) => void; onFermer: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState("Placez le QR code du billet dans le cadre.");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let flux: MediaStream | null = null;
    let fini = false;
    let minuterie = 0;
    const toile = document.createElement("canvas");
    const ctx = toile.getContext("2d", { willReadFrequently: true });

    async function demarrer() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErreur("Ce navigateur ne donne pas accès à la caméra. Ouvrez le site dans Chrome ou Safari, en https.");
        return;
      }
      try {
        flux = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (e) {
        const nom = (e as { name?: string }).name;
        setErreur(
          nom === "NotAllowedError"
            ? "L'accès à la caméra a été refusé. Autorisez-le dans les réglages du navigateur pour ce site, puis réessayez."
            : "Impossible d'ouvrir la caméra. Vérifiez qu'aucune autre application ne l'utilise.",
        );
        return;
      }
      if (fini) return flux.getTracks().forEach((t) => t.stop());
      const v = video.current!;
      v.srcObject = flux;
      await v.play().catch(() => {});

      // Lecteur intégré du navigateur (Chrome Android) ; sinon décodage en JavaScript (Safari, Firefox).
      const Classe = (window as unknown as { BarcodeDetector?: ClasseDetecteur }).BarcodeDetector;
      let natif: Detecteur | null = null;
      if (Classe) {
        const formats = (await Classe.getSupportedFormats?.().catch(() => [])) ?? [];
        if (formats.includes("qr_code")) natif = new Classe({ formats: ["qr_code"] });
      }
      const jsQR = natif ? null : (await import("jsqr")).default;

      const lire = async () => {
        if (fini) return;
        let texte: string | null = null;
        try {
          if (v.readyState >= 2 && v.videoWidth) {
            if (natif) {
              texte = (await natif.detect(v))[0]?.rawValue ?? null;
            } else if (jsQR && ctx) {
              const echelle = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
              toile.width = Math.round(v.videoWidth * echelle);
              toile.height = Math.round(v.videoHeight * echelle);
              ctx.drawImage(v, 0, 0, toile.width, toile.height);
              const img = ctx.getImageData(0, 0, toile.width, toile.height);
              texte = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" })?.data ?? null;
            }
          }
        } catch {}
        if (texte) {
          const ref = texte.match(REF)?.[0]?.toUpperCase();
          if (ref) {
            navigator.vibrate?.(80);
            fini = true;
            flux?.getTracks().forEach((t) => t.stop());
            onRef(ref);
            return;
          }
          setMessage("Ce QR code n'est pas un billet Majestic.");
        }
        minuterie = window.setTimeout(lire, 150);
      };
      lire();
    }
    demarrer();

    return () => {
      fini = true;
      clearTimeout(minuterie);
      flux?.getTracks().forEach((t) => t.stop());
    };
  }, [onRef]);

  return createPortal(
    <div className="scanner" role="dialog" aria-modal="true" aria-label="Scanner un billet">
      <video ref={video} className="scanner-video" playsInline muted autoPlay />
      <div className="scanner-cadre" aria-hidden="true" />
      <div className="scanner-bas">
        <p role="status">{erreur || message}</p>
        <button type="button" className="btn btn-c" onClick={onFermer}>
          <X size={18} aria-hidden="true" /> Fermer
        </button>
      </div>
    </div>,
    document.body,
  );
}
