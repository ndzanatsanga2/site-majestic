"use client";

import { useState, type FormEvent } from "react";
import { CINEMA } from "@/data/cinema";
import { Fleche } from "./Icones";

const SUJETS = ["Une séance", "Un groupe ou une école", "Un anniversaire", "Un billet acheté", "Autre chose"];

// Pas de serveur d'e-mail : le message s'ouvre tout prêt dans WhatsApp, au numéro du cinéma.
export default function FormContact() {
  const [v, setV] = useState({ nom: "", sujet: SUJETS[0], message: "" });
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [ok, setOk] = useState(false);

  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const b = { nom: !v.nom.trim(), message: v.message.trim().length < 5 };
    setBad(b);
    const premier = Object.entries(b).find(([, x]) => x)?.[0];
    if (premier) {
      (e.currentTarget.elements.namedItem(premier) as HTMLElement | null)?.focus();
      return;
    }
    const texte = `${v.sujet}\n\n${v.message.trim()}\n\n${v.nom.trim()}`;
    window.open(`${CINEMA.whatsapp}?text=${encodeURIComponent(texte)}`, "_blank", "noopener,noreferrer");
    setOk(true);
  };

  const ch = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV({ ...v, [k]: e.target.value });
    setBad({ ...bad, [k]: false });
  };

  return (
    <form className="stack" style={{ gap: 20 }} noValidate onSubmit={envoyer}>
      <div className="field">
        <label htmlFor="c-nom">Nom</label>
        <input className="in" id="c-nom" name="nom" autoComplete="name" value={v.nom} onChange={ch("nom")} aria-invalid={!!bad.nom} aria-describedby="c-nom-e" />
        {bad.nom && <p className="err" id="c-nom-e">Indiquez votre nom.</p>}
      </div>
      <div className="field">
        <label htmlFor="c-sujet">Sujet</label>
        <select className="sel" id="c-sujet" name="sujet" value={v.sujet} onChange={ch("sujet")}>
          {SUJETS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="c-message">Message</label>
        <textarea className="in" id="c-message" name="message" value={v.message} onChange={ch("message")} aria-invalid={!!bad.message} aria-describedby="c-message-e" />
        {bad.message && <p className="err" id="c-message-e">Écrivez votre message.</p>}
      </div>
      <button type="submit" className="btn btn-p" style={{ alignSelf: "flex-start" }}>
        Envoyer sur WhatsApp
        <Fleche />
      </button>
      {ok && (
        <p className="ok" role="status">
          WhatsApp s'ouvre avec votre message prêt. Il ne reste qu'à l'envoyer.
        </p>
      )}
    </form>
  );
}
