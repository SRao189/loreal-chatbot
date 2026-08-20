"use client";

import { useStudioStore } from "../lib/store.js";

const prompts = [
  { text: "Build me a simple L'Oreal skincare routine for dry skin.", label: "Build a dry-skin ritual" },
  { text: "What is the difference between a serum and a treatment product?", label: "Compare serum and treatment" },
  { text: "Help me choose a L'Oreal lipstick finish for a formal event.", label: "Curate a formal lip finish" },
  { text: "What should I ask before changing my hair color?", label: "Prepare a hair-color consult" },
];

export default function PromptChips() {
  const submit = useStudioStore((state) => state.submit);

  return (
    <section className="studio-prompts" aria-label="Example prompts">
      {prompts.map((prompt) => (
        <button key={prompt.label} type="button" onClick={() => submit(prompt.text)}>
          {prompt.label}
        </button>
      ))}
    </section>
  );
}
