"use client";

import { useStudioStore, headlines } from "../lib/store.js";

const domainOptions = [
  { key: "skincare", label: "Skin", prompt: "I'd like help building a skincare routine." },
  { key: "haircare", label: "Hair", prompt: "I'd like help with a haircare routine." },
  { key: "makeup", label: "Makeup", prompt: "I'd like help choosing makeup." },
  { key: "fragrance", label: "Scent", prompt: "I'd like help finding a fragrance." },
];

export default function Hero() {
  const domain = useStudioStore((state) => state.domain);
  const latestQuestion = useStudioStore((state) => state.latestQuestion);
  const submit = useStudioStore((state) => state.submit);

  return (
    <section className="studio-hero" aria-label="Interactive beauty atelier">
      <div className="studio-copy">
        <p className="eyebrow">Smart Routine &amp; Product Advisor</p>
        <h1 id="studio-headline">{headlines[domain] || headlines.general}</h1>
        {latestQuestion && (
          <div id="latest-question" className="latest-question">
            {`Latest brief: ${latestQuestion}`}
          </div>
        )}
      </div>

      <nav className="studio-domain-rail" aria-label="Beauty domains">
        {domainOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            className={domain === option.key ? "is-active" : ""}
            onClick={() => submit(option.prompt)}
          >
            {option.label}
          </button>
        ))}
      </nav>
    </section>
  );
}
