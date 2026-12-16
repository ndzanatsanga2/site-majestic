"use client";

import { useState } from "react";
import Link from "next/link";
import { FILMS, Film, afficheSvg } from "@/data/movies";
import { TARIFS, prixUnitaire } from "@/data/tarifs";
import { CINEMA } from "@/data/cinema";

type Step = "films" | "seances" | "places" | "checkout" | "confirme";

const WEEKDAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const MONTHS = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];
const HOURS = ["14:00", "16:30", "19:00", "21:30"];
const SALLES = ["Salle A", "Salle B", "Salle C"];

function formatDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export default function BilletterieFlow() {
  const [step, setStep] = useState<Step>("films");
  const [film, setFilm] = useState<Film | null>(null);
  const [dateIndex, setDateIndex] = useState<number | null>(null);
  const [aujourdhui, setAujourdhui] = useState(0);
  const [heure, setHeure] = useState<string>("");
  const [salle, setSalle] = useState<string>("");
  const [places, setPlaces] = useState(1);
  const [tarif, setTarif] = useState(TARIFS[0].libelle);
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");

  const selectedDate = dateIndex !== null ? new Date(aujourdhui + dateIndex * 24 * 60 * 60 * 1000) : null;
  const sessions = selectedDate
    ? HOURS.map((h, i) => ({ heure: h, salle: SALLES[i % SALLES.length] }))
    : [];
  const total = places * prixUnitaire(tarif);

  const chooseFilm = (f: Film, maintenant: number) => {
    setFilm(f);
    setAujourdhui(maintenant);
    setDateIndex(0);
    setStep("seances");
  };
  const chooseDate = (i: number) => setDateIndex(i);
  const chooseSession = (h: string, s: string) => {
    setHeure(h);
    setSalle(s);
    setStep("places");
  };
  const backToFilms = () => setStep("films");

  if (step === "films") {
    return (
      <section id="billetterie" className="py-20 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">Films à l&apos;affiche</h2>
            <p className="text-zinc-400">
              Choisissez un film, puis votre séance et vos places.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FILMS.map((f) => (
              <div
                key={f.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden group cursor-pointer hover:border-red-500/50 transition-colors"
                onClick={() => chooseFilm(f, Date.now())}
              >
                <div className="relative aspect-[2/3] bg-zinc-800">
                  <img
                    src={`data:image/svg+xml;utf8,${encodeURIComponent(afficheSvg(f.couleur))}`}
                    alt={f.titre}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 inline-block px-2 py-1 rounded bg-black/70 text-xs font-bold text-white">
                    {f.classement}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-white mb-1">{f.titre}</h3>
                  <p className="text-xs text-zinc-400 mb-3">
                    {f.genre} · {f.duree}
                  </p>
                  <span className="block text-xs font-medium text-red-400">
                    Voir les séances →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (step === "seances" && film && selectedDate) {
    return (
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-8">
            <button onClick={backToFilms} className="-ml-1 text-zinc-400 hover:text-white">
              ←
            </button>
            <h2 className="text-2xl font-bold text-white">{film.titre}</h2>
          </div>
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
            <p className="text-zinc-400 text-sm">{film.synopsis}</p>
            <p className="mt-2 text-xs text-zinc-500">
              {film.genre} · {film.duree} · {film.classement}
            </p>
          </div>
          <div className="space-y-6">
            <h3 className="text-white font-semibold">Date</h3>
            <div className="flex flex-wrap gap-3">
              {[0, 1, 2].map((i) => {
                const d = new Date(aujourdhui + i * 24 * 60 * 60 * 1000);
                const active = dateIndex === i;
                return (
                  <button
                    key={i}
                    onClick={() => chooseDate(i)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      active
                        ? "bg-red-600 border-red-600 text-white"
                        : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-red-500"
                    }`}
                  >
                    {formatDate(d)}
                  </button>
                );
              })}
            </div>
            <h3 className="text-white font-semibold">Séance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {sessions.map((s) => (
                <button
                  key={s.heure}
                  onClick={() => chooseSession(s.heure, s.salle)}
                  className="py-3 rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-white hover:bg-red-600 hover:border-red-600 transition-colors"
                >
                  <span className="block text-xs text-zinc-400">{s.salle}</span>
                  <span className="font-semibold">{s.heure}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (step === "places" && film && selectedDate) {
    return (
      <section className="py-20 bg-black">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-8">
            <button onClick={backToFilms} className="-ml-1 text-zinc-400 hover:text-white">
              ←
            </button>
            <h2 className="text-2xl font-bold text-white">{film.titre}</h2>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8 space-y-4">
            <p className="text-white text-sm font-medium">Séance sélectionnée</p>
            <p className="text-zinc-400 text-sm">
              {formatDate(selectedDate)} à {heure} — {salle}
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs text-zinc-400">
              <div className="flex justify-between border-b pb-1">
                <span>Nombre de places</span>
                <span>{places}</span>
              </div>
              <div className="flex justify-between border-b pb-1">
                <span>Tarif</span>
                <span>{tarif}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1 font-medium">
                  Nombre de places
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPlaces((p) => Math.max(1, p - 1))}
                    className="px-2 py-1 border border-zinc-700 rounded hover:bg-zinc-800"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-mono text-white">{places}</span>
                  <button
                    onClick={() => setPlaces((p) => p + 1)}
                    className="px-2 py-1 border border-zinc-700 rounded hover:bg-zinc-800"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1 font-medium">
                  Type de place
                </label>
                <select
                  value={tarif}
                  onChange={(e) => setTarif(e.target.value)}
                  className="w-full py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-red-500"
                >
                  {TARIFS.map((t) => (
                    <option key={t.libelle} value={t.libelle}>
                      {t.libelle}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-between border-t pt-3 text-sm">
              <span className="text-zinc-400">Total</span>
              <span className="text-white font-bold text-lg">
                {total.toLocaleString("fr-CM")} FCFA
              </span>
            </div>
          </div>
          <button
            onClick={() => setStep("checkout")}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-red-900/30"
          >
            Continuer le paiement
          </button>
        </div>
      </section>
    );
  }

  if (step === "checkout" && film && selectedDate) {
    return (
      <section className="py-20 bg-black">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-8">
            <button onClick={backToFilms} className="-ml-1 text-zinc-400 hover:text-white">
              ←
            </button>
            <h2 className="text-2xl font-bold text-white">Récapitulatif</h2>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-8 space-y-4">
            <p className="text-white text-sm font-medium">Votre réservation</p>
            <p className="text-zinc-400 text-sm">{film.titre}</p>
            <p className="text-zinc-400 text-sm">
              {formatDate(selectedDate)} à {heure} — {salle}
            </p>
            <p className="text-zinc-400 text-sm">
              {places} place{places > 1 ? "s" : ""} · {tarif}
            </p>
            <p className="text-zinc-400 text-sm font-semibold">
              Total : {total.toLocaleString("fr-CM")} FCFA
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep("confirme");
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs text-zinc-400 mb-1 font-medium">
                Nom et prénoms
              </label>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex: Jean Dupont"
                className="w-full py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-red-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1 font-medium">
                Téléphone
              </label>
              <input
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="+237 XX XX XX XX"
                type="tel"
                className="w-full py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-red-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1 font-medium">
                E-mail
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jean@example.cm"
                type="email"
                className="w-full py-2 bg-zinc-900 border border-zinc-700 rounded text-sm text-white focus:outline-none focus:border-red-500"
                required
              />
            </div>
            <p className="text-xs text-zinc-500">
              Votre billet électronique vous sera envoyé par e-mail après confirmation du
              paiement.
            </p>
            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-red-900/30"
            >
              Payer et réserver ({total.toLocaleString("fr-CM")} FCFA)
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (step === "confirme") {
    return (
      <section className="py-24 bg-black text-center">
        <div className="max-w-xl mx-auto px-4">
          <div className="w-16 h-16 rounded-full bg-green-600 flex items-center justify-center mx-auto mb-6 text-2xl">
            ✓
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Réservation confirmée
          </h2>
          <p className="text-zinc-400 mb-8">Merci {nom}, votre place est réservée.</p>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-left mb-8">
            <p className="text-white text-lg font-bold">{film?.titre}</p>
            <p className="text-zinc-400 text-sm">
              {formatDate(selectedDate!)} à {heure} — {salle}
            </p>
            <p className="text-zinc-400 text-sm">
              {places} place{places > 1 ? "s" : ""} · {tarif}
            </p>
            <p className="text-zinc-400 text-sm font-semibold mt-2">
              Total : {total.toLocaleString("fr-CM")} FCFA
            </p>
          </div>
          <p className="text-zinc-500 text-sm mb-6">
            Votre billet électronique a été envoyé à {email}. Présentez-le à l&apos;entrée de la
            salle Majestic de Yaoundé.
          </p>
          <Link
            href="/"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold transition-colors"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </section>
    );
  }

  return null;
}
