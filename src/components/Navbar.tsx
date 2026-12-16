import Link from "next/link";
import { CINEMA } from "@/data/cinema";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={CINEMA.logoUrl} alt={CINEMA.nom} className="h-8 w-auto object-contain" />
            <span className="font-extrabold text-xl text-white tracking-tight">Majestics</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors">Accueil</Link>
            <Link href="/films" className="hover:text-white transition-colors">Films</Link>
            <Link href="/tarifs" className="hover:text-white transition-colors">Tarifs</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
          <Link
            href="/#billetterie"
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors shadow-lg shadow-red-900/20"
          >
            Acheter des billets
          </Link>
        </div>
      </div>
    </nav>
  );
}
