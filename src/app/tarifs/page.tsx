import type { Metadata } from "next";
import { TARIFS } from "@/data/tarifs";

export const metadata: Metadata = { title: "Tarifs — Majestics" };

export default function TarifsPage() {
  return (
    <section className="py-16 max-w-3xl mx-auto px-4">
      <h1 className="text-3xl font-bold text-white mb-10">Tarifs</h1>
      <ul className="divide-y divide-zinc-800 border border-zinc-800 rounded-xl bg-zinc-900">
        {TARIFS.map((t) => (
          <li key={t.libelle} className="flex items-center justify-between p-4">
            <div>
              <p className="font-semibold text-white">{t.libelle}</p>
              <p className="text-xs text-zinc-500">{t.detail}</p>
            </div>
            <p className="font-bold text-white">{t.prix}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
