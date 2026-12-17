"use client";

import { useState } from "react";
import { FAQ } from "@/data/cinema";
import { Plus } from "./Icones";

export default function Faq() {
  const [ouvert, setOuvert] = useState<number | null>(0);
  return (
    <div>
      {FAQ.map((q, i) => {
        const o = ouvert === i;
        return (
          <div className="q" data-open={String(o)} key={q.q}>
            <h3>
              <button
                type="button"
                className="t-md"
                aria-expanded={o}
                aria-controls={`faq-${i}`}
                onClick={() => setOuvert(o ? null : i)}
              >
                <span>{q.q}</span>
                <Plus />
              </button>
            </h3>
            <div className="q-a" id={`faq-${i}`}>
              <div>
                <p>{q.r}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
