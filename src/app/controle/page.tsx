import { Suspense } from "react";
import type { Metadata } from "next";
import ControleBillet from "@/components/ControleBillet";

export const metadata: Metadata = {
  title: "Contrôle du billet",
  robots: { index: false, follow: false },
};

export default function PageControle() {
  return (
    <section className="sec filigrane controle-fond">
      <Suspense>
        <ControleBillet />
      </Suspense>
    </section>
  );
}
