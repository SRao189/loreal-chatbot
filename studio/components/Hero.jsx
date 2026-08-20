"use client";

import { useStudioStore, headlines } from "../lib/store.js";

const domainOptions = [
  { key: "skincare", label: "Skin" },
  { key: "haircare", label: "Hair" },
  { key: "makeup", label: "Makeup" },
  { key: "fragrance", label: "Scent" },
];

export default function Hero() {
  const domain = useStudioStore((state) => state.domain);
  const latestQuestion = useStudioStore((state) => state.latestQuestion);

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
          <span key={option.key} className={domain === option.key ? "is-active" : ""}>
            {option.label}
          </span>
        ))}
      </nav>
    </section>
  );
}
