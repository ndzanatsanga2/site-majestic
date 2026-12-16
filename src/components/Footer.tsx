import Link from "next/link";
import { CINEMA } from "@/data/cinema";

async function getAnnee() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  const annee = await getAnnee();
  return (
    <footer className="border-t border-zinc-800 bg-black pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 text-sm text-zinc-400">
          <div className="space-y-2">
            <h3 className="text-white font-semibold">Majestics</h3>
            <p>{CINEMA.adresse}</p>
            <p>{CINEMA.telephone}</p>
            <a
              href={`mailto:${CINEMA.email}`}
              className="text-zinc-400 hover:text-white underline underline-offset-4"
            >
              {CINEMA.email}
            </a>
          </div>
          <div className="space-y-2">
            <h3 className="text-white font-semibold">Liens</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="hover:text-white">Accueil</Link>
              </li>
              <li>
                <Link href="/films" className="hover:text-white">Films</Link>
              </li>
              <li>
                <Link href="/tarifs" className="hover:text-white">Tarifs</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">Contact</Link>
              </li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-white font-semibold">Horaires</h3>
            <p>{CINEMA.heures}</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-white font-semibold">Suivez-nous</h3>
            <div className="flex gap-3">
              <a href="#" className="text-zinc-400 hover:text-white">Facebook</a>
              <a href="#" className="text-zinc-400 hover:text-white">Instagram</a>
              <a href="#" className="text-zinc-400 hover:text-white">TikTok</a>
            </div>
          </div>
        </div>
        <p className="text-zinc-600 text-xs text-center">
          © {annee} Majestics — Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
