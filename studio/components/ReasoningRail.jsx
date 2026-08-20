"use client";

import { useStudioStore } from "../lib/store.js";

const statusText = {
  idle: "Listening",
  thinking: "Finding your recommendation",
  answering: "Ready",
  refused: "Ready",
};

export default function ReasoningRail() {
  const mode = useStudioStore((state) => state.mode);

  return (
    <p className="studio-status" role="status" aria-live="polite">
      <span className="status-dot" aria-hidden="true" />
      {statusText[mode] || statusText.idle}
    </p>
  );
}
