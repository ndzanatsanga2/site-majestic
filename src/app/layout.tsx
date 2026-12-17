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
  title: { default: "Majestics — Cinéma à Yaoundé", template: "%s — Majestics" },
  description:
    "Films à l'affiche, séances, tarifs et réservation de billets au cinéma Majestics de Yaoundé. Choisissez votre place sur le plan de la salle.",
  icons: { icon: "/img/logo.webp" },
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
