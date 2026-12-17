"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Clapperboard, MapPin, Ticket } from "lucide-react";
import { SALLES, type SalleId } from "@/data/cinema";
import type { Film, Seance } from "@/lib/reservation";

/** La barre « réservation rapide » des grandes billetteries : cinéma, film, puis les places. */
export default function ReservationRapide({ films, seances }: { films: Film[]; seances: Seance[] }) {
  const router = useRouter();
  const salles = SALLES.filter((sl) => seances.some((s) => s.cinema === sl.id));
  const [salleId, setSalleId] = useState<SalleId>(salles[0]?.id ?? SALLES[0].id);
  const filmsSalle = films.filter((f) => seances.some((s) => s.cinema === salleId && s.film === f.id));
  const [filmId, setFilmId] = useState("");
  const film = filmsSalle.some((f) => f.id === filmId) ? filmId : "";

  function envoyer(e: FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams({ salle: salleId });
    if (film) q.set("film", film);
    router.push(`/reservation?${q}`);
  }

  return (
    <form className="rapide" onSubmit={envoyer} aria-label="Réservation rapide">
      <label className="rapide-champ">
        <MapPin size={20} aria-hidden="true" />
        <span>
          <small>Cinéma</small>
          <select value={salleId} onChange={(e) => setSalleId(e.target.value as SalleId)}>
            {salles.map((sl) => (
              <option key={sl.id} value={sl.id}>
                {sl.nom.includes(sl.ville) ? sl.nom : `${sl.nom} (${sl.ville})`}
              </option>
            ))}
          </select>
        </span>
      </label>
      <label className="rapide-champ">
        <Clapperboard size={20} aria-hidden="true" />
        <span>
          <small>Film</small>
          <select value={film} onChange={(e) => setFilmId(e.target.value)}>
            <option value="">Tous les films</option>
            {filmsSalle.map((f) => (
              <option key={f.id} value={f.id}>
                {f.titre}
              </option>
            ))}
          </select>
        </span>
      </label>
      <button className="btn btn-p rapide-go" type="submit">
        <Ticket size={18} aria-hidden="true" />
        Voir les séances
      </button>
    </form>
  );
}
