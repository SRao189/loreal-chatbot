"use client";

import { useEffect, useRef } from "react";

export default function CursorLens() {
  const lensRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lens = lensRef.current;
    if (reduceMotion || !lens || window.matchMedia("(pointer: coarse)").matches) return;

    function onPointerMove(event) {
      if (event.target.closest(".studio-console")) {
        lens.classList.remove("is-visible", "is-active");
        return;
      }
      lens.classList.add("is-visible");
      lens.style.left = `${event.clientX}px`;
      lens.style.top = `${event.clientY}px`;
    }
    window.addEventListener("pointermove", onPointerMove);

    const consoleEl = document.querySelector(".studio-console");
    function onConsoleEnter() {
      lens.classList.remove("is-visible");
    }
    consoleEl?.addEventListener("pointerenter", onConsoleEnter);

    const links = document.querySelectorAll("a");
    function onLinkEnter() {
      lens.classList.add("is-active");
    }
    function onLinkLeave() {
      lens.classList.remove("is-active");
    }
    links.forEach((link) => {
      link.addEventListener("pointerenter", onLinkEnter);
      link.addEventListener("pointerleave", onLinkLeave);
    });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      consoleEl?.removeEventListener("pointerenter", onConsoleEnter);
      links.forEach((link) => {
        link.removeEventListener("pointerenter", onLinkEnter);
        link.removeEventListener("pointerleave", onLinkLeave);
      });
    };
  }, []);

  return <div className="cursor-lens" aria-hidden="true" ref={lensRef} />;
}
