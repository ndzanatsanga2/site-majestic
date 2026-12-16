import type { Metadata } from "next";
import { CINEMA } from "@/data/cinema";

export const metadata: Metadata = { title: "Contact — Majestics" };

export default function ContactPage() {
  return (
    <section className="py-16 max-w-3xl mx-auto px-4">
      <h1 className="text-3xl font-bold text-white mb-10">Contact</h1>
      <div className="space-y-3 bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-zinc-300">
        <p>{CINEMA.adresse}</p>
        <p>{CINEMA.heures}</p>
        <p>
          Téléphone :{" "}
          <a href={`tel:${CINEMA.telephone}`} className="text-white hover:underline">
            {CINEMA.telephone}
          </a>
        </p>
        <p>
          E-mail :{" "}
          <a href={`mailto:${CINEMA.email}`} className="text-white hover:underline">
            {CINEMA.email}
          </a>
        </p>
      </div>
    </section>
  );
}
