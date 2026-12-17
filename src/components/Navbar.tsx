"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Burger, SoleilLune } from "./Icones";
import { basculerTheme, useTheme } from "./theme";

const LIENS = [
  { href: "/films", t: "Films" },
  { href: "/tarifs", t: "Tarifs" },
  { href: "/mes-billets", t: "Mes billets" },
  { href: "/contact", t: "Contact" },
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
            <img className="logo-jour" src="/img/logo-embleme.webp" alt="" width={36} height={36} />
            <img className="logo-nuit" src="/img/logo-embleme-nuit.webp" alt="" width={36} height={36} />
            <span className="logo-txt">
              Majestic
              <small>Yaoundé · Douala</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Principale">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={actif(l.href)}>
                <span>{l.t}</span>
              </Link>
            ))}
          </nav>
          <div className="tools">
            <button
              type="button"
              className="tool"
              aria-label={theme === "night" ? "Passer en mode jour" : "Passer en mode nuit"}
              onClick={basculerTheme}
            >
              <SoleilLune />
            </button>
            <Link className="btn btn-p hd-cta" href="/reservation">
              Réserver
            </Link>
            <button
              type="button"
              className="tool"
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
              <Link href="/">
                <span>Accueil</span>
              </Link>
              {LIENS.map((l) => (
                <Link key={l.href} href={l.href} aria-current={actif(l.href)}>
                  <span>{l.t}</span>
                </Link>
              ))}
            </nav>
            <Link className="btn btn-p" href="/reservation" onClick={() => setOuvert(false)}>
              Réserver ma place
            </Link>
          </div>
        )}
      </header>
    </div>
  );
}
