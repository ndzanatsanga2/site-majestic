import { Suspense } from "react";
import type { Metadata } from "next";
import Personnel from "@/components/Personnel";

export const metadata: Metadata = {
  title: "Accès personnel",
  robots: { index: false, follow: false },
};

export default function PagePersonnel() {
  return (
    <section className="sec">
      <div className="wrap">
        <Suspense fallback={<p className="b-sm">Chargement…</p>}>
          <Personnel />
        </Suspense>
      </div>
    </section>
  );
}
