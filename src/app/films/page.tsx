import type { Metadata } from "next";
import Link from "next/link";
import { FILMS, afficheSvg } from "@/data/movies";

export const metadata: Metadata = { title: "Films à l'affiche — Majestics" };

export default function FilmsPage() {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white mb-10">Films à l&apos;affiche</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FILMS.map((f) => (
          <article
            key={f.id}
            className="flex gap-4 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
          >
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(afficheSvg(f.couleur))}`}
              alt={f.titre}
              className="w-32 object-cover"
            />
            <div className="p-4">
              <h2 className="font-bold text-white mb-1">{f.titre}</h2>
              <p className="text-xs text-zinc-500 mb-2">
                {f.genre} · {f.duree} · {f.classement}
              </p>
              <p className="text-sm text-zinc-400 mb-3">{f.synopsis}</p>
              <Link href="/#billetterie" className="text-sm font-medium text-red-400 hover:text-red-300">
                Réserver →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
