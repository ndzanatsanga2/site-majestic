import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./cine.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SCRIPT_THEME } from "@/components/theme";

// Une seule famille : Archivo, étroite et grasse pour les titres (façon fronton de cinéma), normale pour le texte.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: {
    default: "Majestic Cinéma Cameroun | Séances et réservation à Yaoundé et Douala",
    template: "%s | Majestic Cinéma Cameroun",
  },
  applicationName: "Majestic Cinéma",
  appleWebApp: { title: "Majestic", statusBarStyle: "black" },
  description:
    "Films à l'affiche, séances de la semaine, tarifs et réservation dans les cinémas Majestic du Cameroun : Yaoundé I University (campus de Ngoa-Ekélé) et Bessengue (Douala).",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#000000" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-theme="day"
      suppressHydrationWarning
      className={`${archivo.variable} ${mono.variable}`}
    >
      <body className="nv">
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_THEME }} />
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Navbar />
        <main id="contenu">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
