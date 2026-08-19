"use client";

import { useStudioStore } from "../lib/store.js";
import StageCanvas from "../components/StageCanvas.jsx";
import CursorLens from "../components/CursorLens.jsx";
import Header from "../components/Header.jsx";
import Hero from "../components/Hero.jsx";
import ReasoningRail from "../components/ReasoningRail.jsx";
import PromptChips from "../components/PromptChips.jsx";
import Transcript from "../components/Transcript.jsx";
import Console from "../components/Console.jsx";
import Footer from "../components/Footer.jsx";

export default function Page() {
  const mode = useStudioStore((state) => state.mode);
  const domain = useStudioStore((state) => state.domain);

  return (
    <>
      <StageCanvas />
      <CursorLens />
      <main id="studio" className="studio" data-mode={mode} data-domain={domain}>
        <Header />
        <Hero />
        <ReasoningRail />
        <PromptChips />
        <Transcript />
        <Console />
        <Footer />
      </main>
    </>
  );
}
