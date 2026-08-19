# L'Oreal Studio — Elite Rebuild Design

Date: 2026-08-19

## Context

Current state: a working, rubric-complete chatbot (`index.html`/`script.js`/`experience.js`
+ `RESOURCE_cloudflare-worker.js`) deployed as a static site to GitHub Pages, with a native
WebGL shader, domain-driven visual state, and a secure Worker proxy. `PREMIUM_CQI_PLAN.md`
documents a prior CQI pass that deliberately rejected a Three.js/framework rewrite as
disproportionate risk for a rubric assignment.

Decision made explicitly, with that conflict surfaced and accepted: pursue the full
"$100k studio" vision anyway, treating this as a real business project rather than
strictly optimizing for the rubric. This spec covers **Phase 1 only** — the foundation
the other three phases build on. Phases 2-4 get their own specs before implementation.

## Scope Decomposition

1. **Foundation** (this spec) — Next.js migration, Cloudflare Pages hosting, state
   scaffold, faithful port of the current studio stage.
2. **3D engine** — Three.js/React Three Fiber garment-morph rendering, custom shaders.
3. **AI backend** — multi-agent orchestration (stylist/router/copywriter), streaming.
4. **Choreography** — Framer Motion + GSAP kinetic typography, texture-reveal cursor,
   layout transitions integrating phases 2-3.

Explicitly cut from the original pitch: persistent user accounts/profile database —
nothing in this project (current or planned) needs cross-visit identity. Stateless
per-session chat stays the model.

## Non-negotiable constraint

**Phase 1, on its own, must be a complete, working, submittable version of the
assignment.** No intermediate deploy state may be broken or missing rubric-required
behavior (branded UI, relevant AI answers via the Worker, off-topic refusal, secure key
handling, deployment). Phases 2-4 are additive on top of a working Phase 1, not
prerequisites for it.

## Architecture

- Next.js (App Router), deployed to **Cloudflare Pages** via the official Next.js
  adapter — keeps frontend and the existing Worker backend on one platform/account.
- The existing `RESOURCE_cloudflare-worker.js` is **unchanged and reused as-is**,
  called via `fetch` from the Next.js app exactly as `script.js` calls it today
  (same request/response contract, same CORS allowlist, same refusal behavior).
  No backend rewrite in this phase.
- Global state: a single Zustand store, shape:
  ```ts
  type StudioState = {
    mode: "idle" | "thinking" | "answering" | "refused";
    domain: "skincare" | "haircare" | "makeup" | "fragrance" | "general";
    transcript: { role: "user" | "assistant"; text: string }[];
  };
  ```
  This is the contract Phases 2-4 read from — the 3D engine reacts to `domain`, the AI
  backend writes `mode`/`transcript`, choreography animates on `mode` transitions.

## Components

Each owns one visual region of the current studio stage, ported 1:1 from the existing
HTML/CSS/vanilla-JS implementation into React:

- `StageCanvas` — hosts the existing native WebGL shader (unchanged shader code,
  wrapped in a React component with a `domain` prop).
- `DomainRail` — the live domain indicator strip.
- `ReasoningRail` — the Diagnose/Match/Sequence/Refine live-feedback strip.
- `Transcript` — the editorial transcript view (replaces the old boxed chat widget).
- `Console` — prompt input, submit, and the visible legal/medical disclaimer.

## Data flow

1. User submits a prompt in `Console`.
2. Store sets `mode: "thinking"` and a client-side domain guess immediately (existing
   Codex logic, ported as-is) — UI updates before the network call resolves.
3. `fetch` to the Worker (same endpoint-selection logic as today: localhost vs.
   production).
4. On response: store updates `mode` (`answering` or `refused`) and `domain` from the
   Worker's actual classification, appends to `transcript`.
5. All four rail/stage/console components re-render reactively off the store — no
   direct component-to-component calls.

## Error handling

- Worker fetch failure (network error, non-2xx, timeout) maps to `mode: "refused"`
  with the existing disclaimer/fallback copy — never a raw error thrown to the UI.
- No client-side retry logic beyond what exists today (out of scope for this phase).

## Testing

- `next build` succeeds with no type errors.
- Cloudflare Pages preview deploy loads and renders the full studio stage.
- Live Worker round-trip: one relevant prompt (expect real answer + correct domain),
  one off-topic prompt (expect refusal) — same test Codex already ran, re-run against
  the migrated frontend.
- Visual comparison against `cqi-evidence/studio-desktop-final-clean.png` and
  `studio-mobile-final-clean.png` — no regression at desktop or mobile widths.
- `prefers-reduced-motion` still respected (carried over from current implementation).

## Explicitly out of scope for Phase 1

- Any Three.js/R3F code (Phase 2).
- Any multi-agent backend changes (Phase 3) — Worker stays exactly as-is.
- Any Framer Motion/GSAP additions beyond what already exists (Phase 4).
- User accounts/auth/persistent profiles (cut entirely, see Scope Decomposition).
