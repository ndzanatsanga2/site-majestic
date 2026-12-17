"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Clapperboard, Home, MapPin, Tag, Ticket } from "lucide-react";
import { Burger, SoleilLune } from "./Icones";
import { basculerTheme, useTheme } from "./theme";

const LIENS = [
  { href: "/films", t: "Films", Icone: Clapperboard },
  { href: "/tarifs", t: "Tarifs", Icone: Tag },
  { href: "/contact", t: "Cinémas et accès", Icone: MapPin },
];

export default function Navbar() {
  const [ouvert, setOuvert] = useState(false);
  const chemin = usePathname();
  const theme = useTheme();

  // Fermer le menu avec Échap.
  useEffect(() => {
    if (!ouvert) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [ouvert]);

  const actif = (href: string) => (chemin === href || chemin.startsWith(href + "/") ? "page" : undefined);

  return (
    <div className="hd-sticky">
      <header className="hd">
        <div className="wrap hd-in">
          <Link className="logo" href="/" aria-label="Majestic Cinéma Cameroun, accueil">
            <img src="/img/logo-embleme-nuit.webp" alt="" width={36} height={36} />
            <span className="logo-txt">
              Majestic
              <small>Yaoundé · Douala</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Principale">
            {LIENS.map(({ href, t, Icone }) => (
              <Link key={href} href={href} aria-current={actif(href)}>
                <Icone size={17} aria-hidden="true" />
                <span>{t}</span>
              </Link>
            ))}
          </nav>
          <div className="tools">
            <Link className="tool tool-billets" href="/mes-billets" aria-label="Mes billets" aria-current={actif("/mes-billets")}>
              <Ticket size={20} aria-hidden="true" />
              <span className="tool-txt">Mes billets</span>
            </Link>
            <button
              type="button"
              className="tool"
              aria-label={theme === "night" ? "Passer en mode jour" : "Passer en mode nuit"}
              onClick={basculerTheme}
            >
              <SoleilLune />
            </button>
            <Link className="btn btn-c hd-cta" href="/reservation">
              Réserver
            </Link>
            <button
              type="button"
              className="tool tool-menu"
              aria-label="Menu"
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              onClick={() => setOuvert(!ouvert)}
            >
              <Burger />
            </button>
          </div>
        </div>
        {ouvert && (
          <div className="pop pop-menu" id="menu-mobile">
            <nav aria-label="Menu" onClick={() => setOuvert(false)}>
              <Link href="/" aria-current={chemin === "/" ? "page" : undefined}>
                <Home size={22} aria-hidden="true" />
                <span>Accueil</span>
              </Link>
              {LIENS.map(({ href, t, Icone }) => (
                <Link key={href} href={href} aria-current={actif(href)}>
                  <Icone size={22} aria-hidden="true" />
                  <span>{t}</span>
                </Link>
              ))}
              <Link href="/mes-billets" aria-current={actif("/mes-billets")}>
                <Ticket size={22} aria-hidden="true" />
                <span>Mes billets</span>
              </Link>
            </nav>
            <Link className="btn btn-c" href="/reservation" onClick={() => setOuvert(false)}>
              <Ticket size={18} aria-hidden="true" />
              Réserver ma place
            </Link>
          </div>
        )}
      </header>
    </div>
  );
}
