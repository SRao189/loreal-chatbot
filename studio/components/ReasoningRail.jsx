"use client";

import { useStudioStore } from "../lib/store.js";

const steps = [
  { label: "01", title: "Diagnose" },
  { label: "02", title: "Match" },
  { label: "03", title: "Sequence" },
  { label: "04", title: "Refine" },
];

export default function ReasoningRail() {
  const activeRailStep = useStudioStore((state) => state.activeRailStep);

  return (
    <ol className="studio-rail" aria-label="Advisor reasoning stages">
      {steps.map((step, index) => (
        <li key={step.title} className={index === activeRailStep ? "is-active" : ""}>
          <span>{step.label}</span>
          <strong>{step.title}</strong>
        </li>
      ))}
    </ol>
  );
}
