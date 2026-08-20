"use client";

import { useState } from "react";
import { useStudioStore } from "../lib/store.js";

export default function Console() {
  const [value, setValue] = useState("");
  const submit = useStudioStore((state) => state.submit);
  const isLoading = useStudioStore((state) => state.isLoading);

  function handleSubmit(event) {
    event.preventDefault();
    if (!value.trim()) return;
    submit(value);
    setValue("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  }

  return (
    <form id="studio-form" className="studio-console" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="user-input">
        Ask a L&apos;Oreal beauty question
      </label>
      <textarea
        id="user-input"
        name="message"
        rows={1}
        maxLength={1200}
        placeholder="Tell the atelier what you need..."
        autoComplete="off"
        required
        value={value}
        disabled={isLoading}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button id="send-button" type="submit" disabled={isLoading}>
        {isLoading ? "Refining" : "Send"}
      </button>
      <p className="console-note">
        Not medical advice. For irritation, allergy, or infection, consult a qualified professional.
      </p>
    </form>
  );
}
