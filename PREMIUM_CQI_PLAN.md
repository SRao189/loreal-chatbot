# Premium CQI Plan: L'Oreal Smart Routine Advisor

Date: 2026-08-19

## Objective

Turn the current rubric-complete chatbot into a more premium L'Oreal-inspired
experience without breaking the assignment fundamentals: branded UI, relevant AI
answers, secure Cloudflare Worker routing, conversation history, latest-question
display, chat bubbles, deployment, and reflection answers.

## Research Signals

- L'Oreal Paris already has Beauty Genius, an AI beauty assistant positioned
  around expert analysis, product recommendations, and personalized routines:
  https://www.lorealparisusa.com/beauty-genius-ai-beauty-virtual-assistant
- L'Oreal's virtual try-on tools frame beauty tech as immersive product
  experimentation, not generic chat:
  https://www.lorealparisusa.com/virtual-try-on-makeup
- L'Oreal Groupe describes beauty technology as spanning AI skin tech and AR
  virtual try-ons:
  https://www.loreal.com/en/beauty-science-and-technology/
- FutureBrand's L'Oreal identity work emphasizes sophisticated subtlety,
  typography, heritage, and inclusivity:
  https://www.futurebrand.com/our-work/loreal
- GSAP ScrollTrigger is appropriate for controlled scroll-linked animations:
  https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Three.js is the right tool for real 3D/WebGL, but that also means real
  performance and accessibility responsibility:
  https://threejs.org/
- Motion must respect `prefers-reduced-motion`:
  https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion

## Experience Thesis

The site should feel like a **digital beauty atelier**: calm, precise, luxurious,
and diagnostic. The chatbot should not be a generic bot inside a branded shell.
It should feel like a personalized routine consultation inspired by Beauty
Genius: the user arrives with a beauty goal, the interface narrows the context,
and the AI gives practical L'Oreal-focused guidance.

## Design Direction

- **Mood:** quiet luxury, editorial, black/porcelain/champagne, restrained gold.
- **Primary metaphor:** consultation table, not sci-fi dashboard.
- **Motion language:** silk-like transitions, subtle shimmer, staged message
  entry, no loud parallax or particle spectacle.
- **Interaction focus:** fast question entry, clear response, visible memory of
  the latest question, and polished loading state.
- **Brand signal:** large wordmark, editorial serif headline, minimal palette,
  footer links, product/routine categories.

## Worth Building

1. **Typing indicator**
   - Acceptance criterion: while waiting for the Worker, assistant bubble shows
     animated dots; once the response arrives, the dots are replaced by text.
   - Reason: improves chatbot polish and does not threaten rubric behavior.

2. **Message entrance motion**
   - Acceptance criterion: new bubbles fade and rise in under 220ms, but all
     motion is disabled under `prefers-reduced-motion: reduce`.
   - Reason: gives the experience cinematic fluidity without a heavy dependency.

3. **Premium send-button state**
   - Acceptance criterion: hover/focus/disabled states feel intentional, with a
     subtle gold sweep or border shift and no layout movement.
   - Reason: low-cost micro-interaction that reinforces brand polish.

4. **Prompt chips**
   - Acceptance criterion: four clickable examples populate the input with
     common L'Oreal-relevant questions.
   - Reason: helps evaluators immediately test relevant use cases.

5. **Live Worker completion**
   - Acceptance criterion: deployed Cloudflare Worker responds to a relevant
     question and refuses an unrelated one from the deployed site.
   - Reason: this is rubric-critical and more important than visual polish.

## Traps To Avoid

- **Three.js/WebGL for this assignment.** High effort, high mobile/performance
  risk, no rubric value unless there is a real product model and time to verify.
- **Fake virtual try-on.** L'Oreal has real AR try-on tools; a fake version will
  invite comparison and look weaker.
- **Scroll animation inside the chat window.** It will fight the chat's own
  scroll-to-bottom behavior.
- **Heavy webfonts.** The current serif/sans-serif pairing already reads as
  premium and loads instantly.
- **Client-side keyword filtering.** The system prompt should handle relevance;
  crude local filters create false positives.

## Pre-Mortem

Imagine it is 14 days after submission and this project failed.

| Risk | Category | Urgency | Evidence | Mitigation | Owner | Decision Date |
|---|---|---|---|---|---|---|
| The live site still points to the placeholder Worker URL, so the chatbot fails for evaluators. | Tiger | Launch-blocking | `script.js` currently uses `https://YOUR-CLOUDFLARE-WORKER.workers.dev`. | Deploy Worker, add secret, replace endpoint, test live. | Sahar/Codex | Before submission |
| Visual upgrades consume time and deployment is left unfinished. | Tiger | Launch-blocking | WebGL/GSAP ideas can expand quickly; rubric grades secure deployment. | Time-box polish to CSS-first micro-interactions after live Worker works. | Sahar/Codex | Before adding polish |
| The assistant answers off-topic questions, losing AI relevance points. | Tiger | Launch-blocking | Rubric explicitly grades refusal of unrelated questions. | Test one beauty prompt and one unrelated prompt against live Worker. Tighten system prompt only if needed. | Sahar/Codex | Before final PDF |
| The design becomes flashy but off-brand. | Tiger | Fast-follow | L'Oreal evidence points to sophisticated subtlety and beauty tech, not gaming-style spectacle. | Use restrained palette, editorial type, and diagnostic-consultation metaphor. | Sahar/Codex | During polish pass |
| Mobile layout breaks after adding premium effects. | Tiger | Fast-follow | Chat UI has a small-screen breakpoint; motion/canvas additions often overflow. | Run Edge/Playwright screenshots at desktop and mobile after each visual change. | Codex | Each loop |
| Gemini key is exposed in frontend code. | Tiger | Launch-blocking | User identified a local Gemini key file; keys are easy to accidentally paste. | Store only as Cloudflare Worker secret `GEMINI_API_KEY`; never place it in `script.js`. | Sahar | Worker setup |
| The project looks modest compared to a "$100k website." | Paper Tiger | Track | This is a student rubric assignment; evaluators reward working secure chatbot first. | Use premium micro-interactions, not high-risk 3D. | Codex | Final polish |
| The real elephant: the assignment asks for OpenAI, but the free available key is Gemini. | Elephant | TBD | Rubric text names OpenAI, but user has a Gemini key. | Worker supports both. Prefer OpenAI if available; otherwise document Gemini fallback clearly if used. | Sahar/Codex | Before submission |

## CQI Loop

Repeat this loop for each improvement. Do not batch all changes and verify only
at the end.

1. **Rubric Gate**
   - Confirm the change does not weaken branding, Worker routing, relevance
     refusal, conversation history, latest question display, or chat bubbles.

2. **One-Sentence Acceptance Criterion**
   - Example: "Typing dots appear while waiting, then disappear when the AI
     response renders."

3. **Smallest Diff**
   - Touch only the files required for that change.
   - No framework migration unless the static app blocks the assignment, which
     it currently does not.

4. **Immediate Verification**
   - `node --check script.js`
   - `node --check RESOURCE_cloudflare-worker.js`
   - Browser smoke test at desktop and mobile widths.
   - Relevant prompt test.
   - Off-topic refusal test.
   - Reduced-motion check for any new animation.

5. **Decision**
   - Keep if it passes and improves the evaluator experience.
   - Cut if it creates layout risk, accessibility risk, or delays deployment.

6. **Final Submission Gate**
   - Deployed GitHub Pages URL works in private/incognito browser.
   - Worker endpoint is not placeholder.
   - API key is only in Cloudflare secrets.
   - Reflection document contains the real URL and LevelUps.
   - PDF export is ready for upload.

## Recommended Build Order

1. Deploy Cloudflare Worker and set `GEMINI_API_KEY` or `OPENAI_API_KEY`.
2. Replace `WORKER_ENDPOINT` in `script.js`.
3. Test relevant and unrelated prompts against the live Worker.
4. Add typing indicator.
5. Add message entrance motion and reduced-motion fallback.
6. Add prompt chips.
7. Re-run desktop/mobile browser checks.
8. Publish GitHub Pages.
9. Update `REFLECTION_QUESTIONS.md` with the final URL.
10. Export the submission document as PDF.

## Ensemble Note

Claude second-opinion critique agreed with the main direction: the current app is
already rubric-complete except for live deployment placeholders. The best
premium lift is restrained CSS/UX polish plus a real deployed Worker, not
Three.js, fake AR, or heavy cinematic rewrites.

## 2026-08-19 CQI Revision

The earlier direction still read as a dressed-up chatbot website. The corrected
architecture collapses the separate hero, advisor panel, chat widget, and static
story cards into a single **studio stage**:

- The prompt changes the headline immediately, before the network response.
- Client-side domain detection maps the request to skincare, haircare, makeup,
  fragrance, or general.
- Domain state updates the UI rail and WebGL shader color.
- The reasoning rail is live feedback during the request, not a static feature
  grid.
- The transcript is editorial text on the stage rather than a boxed chat widget.
- The console includes visible legal/medical disclaimer text.
- The Worker now uses an origin allowlist instead of wildcard CORS.

Verified after this revision:

- Relevant prompt response: ~1.1-1.3s in browser checks.
- Off-topic refusal: under 1s direct Worker check.
- Desktop screenshot: `cqi-evidence/studio-desktop-final-clean.png`.
- Mobile screenshot: `cqi-evidence/studio-mobile-final-clean.png`.
- No horizontal overflow.
- Cursor lens does not cover console controls.
- No raw API key patterns in public source files.
