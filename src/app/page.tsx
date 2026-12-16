import Link from "next/link";
import BilletterieFlow from "@/components/BilletterieFlow";
import { CINEMA } from "@/data/cinema";

export default function Home() {
  return (
    <>
      <section className="py-24 text-center bg-gradient-to-b from-red-950/40 to-black">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            {CINEMA.nomComplet}
          </h1>
          <p className="text-zinc-400 mb-8">
            {CINEMA.ville}, {CINEMA.pays} · {CINEMA.heures}
          </p>
          <Link
            href="#billetterie"
            className="inline-block bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full font-semibold transition-colors"
          >
            Réserver une séance
          </Link>
        </div>
      </section>
      <BilletterieFlow />
    </>
  );
}
