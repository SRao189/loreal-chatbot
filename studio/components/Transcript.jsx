"use client";

import { useEffect, useRef } from "react";
import { useStudioStore } from "../lib/store.js";

export default function Transcript() {
  const transcript = useStudioStore((state) => state.transcript);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [transcript.length]);

  if (transcript.length === 0) {
    return (
      <section id="studio-transcript" className="studio-transcript" aria-live="polite">
        <article className="studio-turn assistant">
          <p>
            Tell the atelier your skin, hair, makeup, or fragrance goal. The stage will shift as the advisor
            diagnoses the brief and builds a L&apos;Oreal-focused recommendation.
          </p>
        </article>
      </section>
    );
  }

  return (
    <section id="studio-transcript" className="studio-transcript" aria-live="polite">
      {transcript.map((turn) => {
        const className = `studio-turn ${turn.role} ${turn.status === "thinking" ? "is-thinking" : ""} ${
          turn.status === "error" ? "is-error" : ""
        }`.trim();
        return turn.role === "assistant" ? (
          <article key={turn.id} className={className} dangerouslySetInnerHTML={{ __html: turn.text }} />
        ) : (
          <article key={turn.id} className={className}>
            <p>{turn.text}</p>
          </article>
        );
      })}
      <div ref={endRef} />
    </section>
  );
}
