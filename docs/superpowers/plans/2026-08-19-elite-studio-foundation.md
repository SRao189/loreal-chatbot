# Elite Studio Foundation (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the existing, working, rubric-complete L'Oreal studio chatbot from vanilla HTML/CSS/JS into a Next.js app deployed on Cloudflare Pages, with zero visual or functional regression, as the foundation Phases 2-4 (3D engine, AI backend, choreography) build on.

**Architecture:** Next.js App Router with `output: 'export'` (static export) — this app has zero server-rendered data (all content is client-driven post-load, same as today), so static export gets the real "Next.js App Router" architecture line item from the spec without adding an edge-runtime adapter or SSR data-fetching complexity that nothing here needs. Deploys to Cloudflare Pages via plain `wrangler pages deploy`, no `@cloudflare/next-on-pages` package required. The existing `RESOURCE_cloudflare-worker.js` backend is untouched and called via `fetch`, exactly as `script.js` calls it today.

**Tech Stack:** Next.js 14 (App Router), React 18, Zustand (state), plain CSS (ported from `styles.css`, no CSS-in-JS/Tailwind — matches existing project's plain-CSS pattern). Pure-logic unit tests use Node's built-in `node:test` + `node:assert` — no new test framework dependency.

## Global Constraints

- New app lives in `studio/` at the repo root. The existing `index.html`/`script.js`/`experience.js`/`styles.css` at the repo root are left untouched and still deployable to GitHub Pages the entire time — this plan never puts the project in a state where nothing is deployable.
- The Worker (`RESOURCE_cloudflare-worker.js`, `wrangler.toml` at repo root) is not modified in this plan.
- `maxlength="1200"` on the prompt textarea must be preserved (matches server-side truncation).
- The disclaimer copy ("Not medical advice. For irritation, allergy, or infection, consult a qualified professional.") must render unchanged.
- `prefers-reduced-motion: reduce` must still disable the WebGL shader, cursor lens, and all CSS animations, exactly as today.
- No user accounts/auth/persistent profile storage (explicitly cut in the spec).
- Every task ends with `npm run build` succeeding in `studio/` before commit.

---

### Task 1: Scaffold the Next.js app

**Files:**
- Create: `studio/package.json`
- Create: `studio/next.config.mjs`
- Create: `studio/app/layout.js`
- Create: `studio/app/page.js`
- Create: `studio/.gitignore`

**Interfaces:**
- Produces: a buildable Next.js app at `studio/`, `npm run build` emits static output to `studio/out/`.

- [ ] **Step 1: Create `studio/package.json`**

```json
{
  "name": "loreal-studio",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "test": "node --test lib/**/*.test.js"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "zustand": "^4.5.0"
  }
}
```

- [ ] **Step 2: Create `studio/next.config.mjs`**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
```

- [ ] **Step 3: Create `studio/.gitignore`**

```
node_modules/
.next/
out/
```

- [ ] **Step 4: Create `studio/app/layout.js`**

```jsx
import "./globals.css";

export const metadata = {
  title: "L'Oreal Beauty Genius Atelier",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 5: Create a placeholder `studio/app/page.js` (replaced fully in Task 6)**

```jsx
export default function Page() {
  return <main>Loading studio...</main>;
}
```

- [ ] **Step 6: Create a placeholder `studio/app/globals.css` (replaced fully in Task 8)**

```css
body {
  margin: 0;
}
```

- [ ] **Step 7: Install and build**

Run: `cd studio && npm install && npm run build`
Expected: exits 0, creates `studio/out/index.html`.

- [ ] **Step 8: Commit**

```bash
git add studio/package.json studio/package-lock.json studio/next.config.mjs studio/.gitignore studio/app/layout.js studio/app/page.js studio/app/globals.css
git commit -m "feat(studio): scaffold Next.js app with static export"
```

---

### Task 2: Port pure text/logic utilities with real unit tests

**Files:**
- Create: `studio/lib/text.js`
- Test: `studio/lib/text.test.js`

**Interfaces:**
- Produces:
  - `headlines: { general, skincare, haircare, makeup, fragrance }` (strings)
  - `detectDomain(text: string): "skincare"|"haircare"|"makeup"|"fragrance"|"general"`
  - `isRefusal(answer: string): boolean`
  - `formatReply(text: string): string` — returns HTML string
  - `escapeHtml(value: string): string`

- [ ] **Step 1: Write the failing tests**

```js
// studio/lib/text.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { headlines, detectDomain, isRefusal, formatReply, escapeHtml } from "./text.js";

test("detectDomain matches skincare keywords", () => {
  assert.equal(detectDomain("What serum helps dry skin?"), "skincare");
});

test("detectDomain matches haircare keywords", () => {
  assert.equal(detectDomain("How do I fix frizz after color?"), "haircare");
});

test("detectDomain matches makeup keywords", () => {
  assert.equal(detectDomain("Best matte lipstick finish?"), "makeup");
});

test("detectDomain matches fragrance keywords", () => {
  assert.equal(detectDomain("Looking for a floral signature scent"), "fragrance");
});

test("detectDomain falls back to general", () => {
  assert.equal(detectDomain("What time is it in Paris?"), "general");
});

test("isRefusal detects the refusal phrasing", () => {
  assert.equal(isRefusal("I can only help with beauty topics."), true);
});

test("isRefusal returns false for a normal answer", () => {
  assert.equal(isRefusal("Try a hyaluronic acid serum morning and night."), false);
});

test("escapeHtml escapes all five reserved characters", () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#039;&lt;/a&gt;");
});

test("formatReply wraps a paragraph in <p> and bolds markdown", () => {
  assert.equal(formatReply("Use **retinol** at night."), "<p>Use <strong>retinol</strong> at night.</p>");
});

test("formatReply splits on double newlines into separate paragraphs", () => {
  assert.equal(formatReply("First.\n\nSecond."), "<p>First.</p><p>Second.</p>");
});

test("headlines has an entry for every domain", () => {
  for (const key of ["general", "skincare", "haircare", "makeup", "fragrance"]) {
    assert.equal(typeof headlines[key], "string");
  }
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd studio && node --test lib/text.test.js`
Expected: FAIL — `Cannot find module './text.js'`

- [ ] **Step 3: Write `studio/lib/text.js`** (ported verbatim from `script.js`'s pure functions)

```js
export const headlines = {
  general: "What are we solving today.",
  skincare: "Skin. Diagnosed.",
  haircare: "Color. Considered.",
  makeup: "Finish. Decided.",
  fragrance: "Signature. Found.",
};

export function detectDomain(text) {
  const value = text.toLowerCase();
  if (/(skin|serum|treatment|cleanser|moistur|spf|acne|dry|oily|sensitive|hyaluronic)/.test(value)) return "skincare";
  if (/(hair|color|colour|shampoo|conditioner|frizz|scalp|strand|blonde|brunette)/.test(value)) return "haircare";
  if (/(makeup|lipstick|foundation|mascara|blush|liner|shade|finish|gloss|matte)/.test(value)) return "makeup";
  if (/(fragrance|perfume|scent|signature|note|floral|amber|musk)/.test(value)) return "fragrance";
  return "general";
}

export function isRefusal(answer) {
  return /only (able to )?(help|assist)|cannot help|can't help|beauty topics/i.test(answer);
}

export function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}

export function formatInlineMarkdown(value) {
  return value.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*\*/g, "");
}

export function formatReply(text) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph.trim());
      if (!escaped) return "";
      if (escaped.startsWith("### ")) {
        return `<p><strong>${formatInlineMarkdown(escaped.replace(/^###\s+/, ""))}</strong></p>`;
      }
      return `<p>${formatInlineMarkdown(escaped).replace(/\n/g, "<br>")}</p>`;
    })
    .join("");
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd studio && node --test lib/text.test.js`
Expected: PASS, 11 tests passing.

- [ ] **Step 5: Commit**

```bash
git add studio/lib/text.js studio/lib/text.test.js
git commit -m "feat(studio): port text/domain-detection utilities with unit tests"
```

---

### Task 3: Worker client

**Files:**
- Create: `studio/lib/workerClient.js`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces:
  - `WORKER_ENDPOINTS: { local: string, production: string }`
  - `getWorkerEndpoint(): string`
  - `async askAdvisor(conversationHistory: {role: string, content: string}[]): Promise<{ reply: string } | { error: string }>`

- [ ] **Step 1: Write `studio/lib/workerClient.js`** (ported from `script.js`'s fetch logic, restructured to return a result instead of throwing)

```js
export const WORKER_ENDPOINTS = {
  local: "http://127.0.0.1:8787",
  production: "https://YOUR-CLOUDFLARE-WORKER.workers.dev",
};

export function getWorkerEndpoint() {
  const hostname = typeof window !== "undefined" ? window.location.hostname : "";
  return hostname === "127.0.0.1" || hostname === "localhost"
    ? WORKER_ENDPOINTS.local
    : WORKER_ENDPOINTS.production;
}

export async function askAdvisor(conversationHistory) {
  try {
    const response = await fetch(getWorkerEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationHistory.slice(-10) }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { error: errorText || `Request failed with status ${response.status}` };
    }

    const data = await response.json();
    const reply = data.reply?.trim();
    if (!reply) return { error: "The advisor returned an empty response." };

    return { reply };
  } catch (error) {
    return {
      error:
        "The secure atelier Worker did not respond. Check the Cloudflare Worker URL and secret configuration, then try again.",
    };
  }
}
```

- [ ] **Step 2: Verify no syntax errors**

Run: `cd studio && node --check lib/workerClient.js`
Expected: no output, exit 0. (`package.json`'s `"type": "module"` from Task 1 makes `node` parse `.js` files as ESM, so `export`/`import` syntax checks cleanly.)

- [ ] **Step 3: Commit**

```bash
git add studio/lib/workerClient.js
git commit -m "feat(studio): port Worker client with result-based error handling"
```

---

### Task 4: Zustand store

**Files:**
- Create: `studio/lib/store.js`

**Interfaces:**
- Consumes: `headlines`, `detectDomain`, `isRefusal`, `formatReply` from `studio/lib/text.js`; `askAdvisor` from `studio/lib/workerClient.js`.
- Produces: `useStudioStore` — a Zustand hook with state shape:
  ```ts
  {
    mode: "idle" | "thinking" | "answering" | "refused";
    domain: "general" | "skincare" | "haircare" | "makeup" | "fragrance";
    transcript: { id: number; role: "user" | "assistant"; text: string; status?: "thinking" | "error" }[];
    latestQuestion: string;
    isLoading: boolean;
    activeRailStep: number; // 0-3
    submit: (question: string) => Promise<void>;
  }
  ```
  Later tasks (components) read this shape by name — do not rename fields.

- [ ] **Step 1: Write `studio/lib/store.js`**

```js
import { create } from "zustand";
import { headlines, detectDomain, isRefusal, formatReply } from "./text.js";
import { askAdvisor } from "./workerClient.js";

let nextId = 1;

function pulseRail(set) {
  [0, 1, 2, 3].forEach((step, index) => {
    setTimeout(() => set({ activeRailStep: step }), index * 180);
  });
}

export const useStudioStore = create((set, get) => ({
  mode: "idle",
  domain: "general",
  transcript: [],
  latestQuestion: "",
  isLoading: false,
  activeRailStep: 0,

  submit: async (question) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const domain = detectDomain(trimmed);
    const userTurnId = nextId++;
    const assistantTurnId = nextId++;

    set((state) => ({
      mode: "thinking",
      domain,
      latestQuestion: trimmed,
      isLoading: true,
      transcript: [
        ...state.transcript,
        { id: userTurnId, role: "user", text: trimmed },
        { id: assistantTurnId, role: "assistant", text: "Diagnosing your request...", status: "thinking" },
      ],
    }));
    pulseRail(set);

    const conversationHistory = get()
      .transcript.filter((turn) => turn.id !== assistantTurnId)
      .map((turn) => ({ role: turn.role, content: turn.text }));

    const result = await askAdvisor(conversationHistory);

    if ("error" in result) {
      set((state) => ({
        mode: "refused",
        domain: "general",
        isLoading: false,
        transcript: state.transcript.map((turn) =>
          turn.id === assistantTurnId ? { ...turn, text: result.error, status: "error" } : turn
        ),
      }));
      return;
    }

    const refused = isRefusal(result.reply);
    set((state) => ({
      mode: refused ? "refused" : "answering",
      domain: refused ? "general" : domain,
      isLoading: false,
      transcript: state.transcript.map((turn) =>
        turn.id === assistantTurnId ? { ...turn, text: formatReply(result.reply), status: undefined } : turn
      ),
    }));
  },
}));

export { headlines };
```

- [ ] **Step 2: Verify no syntax errors**

Run: `cd studio && node --check lib/store.js`
Expected: no output, exit 0.

- [ ] **Step 3: Commit**

```bash
git add studio/lib/store.js
git commit -m "feat(studio): add Zustand store porting submit/pulseRail/state logic"
```

---

### Task 5: StageCanvas (WebGL shader) component

**Files:**
- Create: `studio/components/StageCanvas.jsx`

**Interfaces:**
- Consumes: `useStudioStore` (reads `domain`) from `studio/lib/store.js`.
- Produces: `<StageCanvas />` — renders `<canvas id="beauty-canvas">`, no props.

- [ ] **Step 1: Write `studio/components/StageCanvas.jsx`** (ported from `experience.js`'s `initBeautyShader`, domain now read from the store via a ref instead of a `window` CustomEvent)

```jsx
"use client";

import { useEffect, useRef } from "react";
import { useStudioStore } from "../lib/store.js";

const domainColors = {
  general: [0.78, 0.64, 0.34],
  skincare: [0.86, 0.68, 0.58],
  haircare: [0.72, 0.42, 0.22],
  makeup: [0.72, 0.16, 0.24],
  fragrance: [0.44, 0.34, 0.78],
};

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export default function StageCanvas() {
  const canvasRef = useRef(null);
  const domain = useStudioStore((state) => state.domain);
  const domainRef = useRef(domain);

  useEffect(() => {
    domainRef.current = domain;
  }, [domain]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (reduceMotion || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vertexSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_scroll;
      uniform vec3 u_domainColor;

      float circle(vec2 uv, vec2 point, float radius, float blur) {
        float distanceToPoint = distance(uv, point);
        return smoothstep(radius + blur, radius, distanceToPoint);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 mouse = u_mouse / u_resolution.xy;
        mouse.y = 1.0 - mouse.y;

        float wave = sin((uv.x * 7.0) + (u_time * 0.45) + (u_scroll * 0.002)) * 0.018;
        vec2 silk = vec2(uv.x + wave, uv.y);

        float aura = circle(silk, mouse, 0.20, 0.44);
        float ribbonA = smoothstep(0.015, 0.0, abs(silk.y - (0.28 + sin(silk.x * 4.0 + u_time * 0.3) * 0.04)));
        float ribbonB = smoothstep(0.012, 0.0, abs(silk.y - (0.68 + cos(silk.x * 5.0 - u_time * 0.22) * 0.035)));
        float vignette = smoothstep(0.92, 0.22, distance(uv, vec2(0.5)));

        vec3 champagne = u_domainColor;
        vec3 porcelain = vec3(0.94, 0.88, 0.74);
        vec3 ink = vec3(0.02, 0.018, 0.015);

        float intensity = 0.16 + (aura * 0.65) + (ribbonA * 0.42) + (ribbonB * 0.34);
        vec3 color = mix(porcelain, champagne, intensity);
        color = mix(color, ink, (1.0 - vignette) * 0.10);

        gl_FragColor = vec4(color, min(0.92, intensity * 0.95 + 0.24));
      }
    `;

    const program = createProgram(gl, vertexSource, fragmentSource);
    if (!program) return;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const scrollLocation = gl.getUniformLocation(program, "u_scroll");
    const domainColorLocation = gl.getUniformLocation(program, "u_domainColor");

    const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const currentColor = [...domainColors.general];
    let targetColor = [...domainColors.general];
    let frameId;

    function onPointerMove(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }
    window.addEventListener("pointermove", onPointerMove);

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    function render(time) {
      targetColor = [...(domainColors[domainRef.current] || domainColors.general)];
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.enableVertexAttribArray(positionLocation);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(
        mouseLocation,
        pointer.x * (canvas.width / window.innerWidth),
        pointer.y * (canvas.height / window.innerHeight)
      );
      gl.uniform1f(timeLocation, time * 0.001);
      gl.uniform1f(scrollLocation, window.scrollY || 0);
      currentColor.forEach((value, index) => {
        currentColor[index] = value + (targetColor[index] - value) * 0.045;
      });
      gl.uniform3f(domainColorLocation, currentColor[0], currentColor[1], currentColor[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = requestAnimationFrame(render);
    }
    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas id="beauty-canvas" aria-hidden="true" ref={canvasRef} />;
}
```

- [ ] **Step 2: Commit**

```bash
git add studio/components/StageCanvas.jsx
git commit -m "feat(studio): port WebGL beauty shader as StageCanvas component"
```

---

### Task 6: CursorLens component

**Files:**
- Create: `studio/components/CursorLens.jsx`

**Interfaces:**
- Consumes: nothing from the store.
- Produces: `<CursorLens />` — renders `<div class="cursor-lens">`, no props.

- [ ] **Step 1: Write `studio/components/CursorLens.jsx`** (ported from `experience.js`'s `initCursorLens`; the original's `.chat-card, .chat-form` selectors don't exist in the current DOM at all — only `.studio-console` does, so this ports the functional behavior using the selector that's actually live today)

```jsx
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
```

- [ ] **Step 2: Commit**

```bash
git add studio/components/CursorLens.jsx
git commit -m "feat(studio): port cursor lens as CursorLens component"
```

---

### Task 7: Studio layout components (Header, Hero, ReasoningRail, PromptChips, Transcript, Console, Footer)

**Files:**
- Create: `studio/components/Header.jsx`
- Create: `studio/components/Hero.jsx`
- Create: `studio/components/ReasoningRail.jsx`
- Create: `studio/components/PromptChips.jsx`
- Create: `studio/components/Transcript.jsx`
- Create: `studio/components/Console.jsx`
- Create: `studio/components/Footer.jsx`

**Interfaces:**
- Consumes: `useStudioStore`, `headlines` from `studio/lib/store.js`.
- Produces: components composed into `app/page.js` in Task 8. No inter-component props — each reads what it needs from the store directly.

- [ ] **Step 1: Write `studio/components/Header.jsx`** (static, ported from `index.html`'s `.studio-mark`)

```jsx
export default function Header() {
  return (
    <header className="studio-mark" aria-label="L'Oreal studio header">
      <a className="brand-mark" href="#" aria-label="L'Oreal Paris home">
        <span className="brand-name">L&apos;Oreal</span>
        <span className="brand-city">Paris</span>
      </a>
      <p>An atelier that listens before it recommends.</p>
    </header>
  );
}
```

- [ ] **Step 2: Write `studio/components/Hero.jsx`**

```jsx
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
```

- [ ] **Step 3: Write `studio/components/ReasoningRail.jsx`**

```jsx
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
```

- [ ] **Step 4: Write `studio/components/PromptChips.jsx`**

```jsx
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
```

- [ ] **Step 5: Write `studio/components/Transcript.jsx`**

```jsx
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
```

- [ ] **Step 6: Write `studio/components/Console.jsx`**

```jsx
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
```

- [ ] **Step 7: Write `studio/components/Footer.jsx`** (static, ported from `index.html`)

```jsx
export default function Footer() {
  return (
    <footer className="site-footer">
      <span>&copy; 2026 L&apos;Oreal-inspired student project. Not affiliated with L&apos;Oreal.</span>
      <nav aria-label="Footer">
        <a href="https://www.lorealparisusa.com/privacy-policy" rel="noreferrer">
          Privacy Policy
        </a>
        <a href="https://www.lorealparisusa.com/contact-us" rel="noreferrer">
          Contact
        </a>
      </nav>
    </footer>
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add studio/components/Header.jsx studio/components/Hero.jsx studio/components/ReasoningRail.jsx studio/components/PromptChips.jsx studio/components/Transcript.jsx studio/components/Console.jsx studio/components/Footer.jsx
git commit -m "feat(studio): port studio layout components"
```

---

### Task 8: Wire up `app/page.js` and port `globals.css`

**Files:**
- Modify: `studio/app/page.js`
- Modify: `studio/app/globals.css`

**Interfaces:**
- Consumes: every component from Tasks 5-7.
- Produces: the complete rendered studio page.

- [ ] **Step 1: Replace `studio/app/page.js`**

```jsx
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
```

- [ ] **Step 2: Replace `studio/app/globals.css`** with the full, unmodified contents of `../styles.css` (repo-root file read in the brainstorming step) — copy it byte-for-byte. This is a direct copy, not re-typed: run

```bash
cp ../styles.css studio/app/globals.css
```

from inside `studio/`. Verify: `diff ../styles.css studio/app/globals.css` produces no output.

- [ ] **Step 3: Build and manually verify**

Run: `cd studio && npm run build`
Expected: exits 0.

Run: `cd studio && npx serve out -p 3001` (or `python -m http.server 3001 --directory out`), open `http://127.0.0.1:3001`, confirm:
- Page renders the full studio stage (header, hero headline, domain rail, reasoning rail, 4 prompt chips, transcript placeholder text, console with disclaimer).
- Typing in the console and pressing Enter updates `mode`/`domain` on `#studio` (check via browser devtools).
- WebGL shader canvas is visible behind the content (unless `prefers-reduced-motion` is on).

- [ ] **Step 4: Commit**

```bash
git add studio/app/page.js studio/app/globals.css
git commit -m "feat(studio): wire studio components into page, port full stylesheet"
```

---

### Task 9: Deploy to Cloudflare Pages and verify live

**Files:**
- Modify: `studio/lib/workerClient.js` (replace placeholder production URL — only after the Worker is actually deployed, see Global Constraints)
- Modify: repo-root `README.md` (document the new deploy path alongside the existing one)

**Interfaces:**
- Consumes: the built `studio/out/` directory from Task 8.

- [ ] **Step 1: Deploy the Worker if not already deployed (existing, unmodified process)**

Run: `cd .. && npx wrangler deploy` (from repo root, targets the existing `RESOURCE_cloudflare-worker.js` per `wrangler.toml`)
Expected: prints a deployed Worker URL (e.g. `https://loreal-worker.<subdomain>.workers.dev`).

- [ ] **Step 2: Set the Worker secret if not already set**

Run: `cd .. && npx wrangler secret put GEMINI_API_KEY` (or `OPENAI_API_KEY`, matching whichever the Worker is configured to prefer)
Expected: prompts for the secret value, confirms it's set.

- [ ] **Step 3: Update `studio/lib/workerClient.js` with the real deployed Worker URL**

Replace the `production` value in `WORKER_ENDPOINTS` (from Task 3, Step 1) with the real URL from Step 1's output — e.g.:

```js
export const WORKER_ENDPOINTS = {
  local: "http://127.0.0.1:8787",
  production: "https://loreal-worker.<your-subdomain>.workers.dev",
};
```

- [ ] **Step 4: Rebuild and deploy the static export to Cloudflare Pages**

Run:
```bash
cd studio && npm run build
npx wrangler pages deploy out --project-name=loreal-studio
```
Expected: prints a deployed Pages URL (e.g. `https://loreal-studio.pages.dev`).

- [ ] **Step 5: Live smoke test against the deployed site**

Open the deployed Pages URL. Submit one relevant prompt (e.g. "Build me a simple skincare routine for dry skin") — expect a real answer and `data-domain="skincare"` on `#studio`. Submit one off-topic prompt (e.g. "What's the capital of France?") — expect `data-mode="refused"`. Confirm no horizontal overflow at desktop and mobile widths (matches the check pattern already used in `cqi-evidence/`).

- [ ] **Step 6: Update `README.md`** — add a note under "Deployment Setup" pointing at the new `studio/` app and its deploy command, without removing the existing GitHub Pages instructions (both remain valid; the studio app is the new canonical target once verified).

- [ ] **Step 7: Commit**

```bash
git add studio/lib/workerClient.js README.md
git commit -m "feat(studio): deploy to Cloudflare Pages, wire production Worker URL"
```
