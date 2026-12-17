import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./cine.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SCRIPT_THEME } from "@/components/theme";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal", "italic"],
});
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: {
    default: "Majestic Cinéma Yaoundé I University — Séances et réservation",
    template: "%s — Majestic Cinéma Yaoundé I",
  },
  description:
    "Films à l’affiche, séances de la semaine, tarifs et réservation au Majestic Cinéma Yaoundé I University, la salle de 300 places du campus de Ngoa-Ekélé.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
    { media: "(prefers-color-scheme: dark)", color: "#181715" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-theme="day"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable} ${mono.variable}`}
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
