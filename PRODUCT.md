# Product

## Register

brand

## Users

Someone seeking personalized L'Oreal beauty guidance across skincare, haircare, makeup, or fragrance. Casual, exploratory mindset — often comparing options, often on mobile. The job to be done: get a clear, trustworthy, personalized recommendation without wading through generic marketing copy or a wall of undifferentiated prose.

## Product Purpose

An AI-driven beauty advisor that feels like a private consultation with a discerning beauty editor, not a generic support chatbot bolted onto a brand shell. Success looks like: the interface itself signals premium/expert authority before the AI even answers, and the answer itself reads as curated guidance — structured, specific, visually confident — not a paragraph of text standing in for a real recommendation.

## Brand Personality

Warm, editorial, discerning. Voice: attentive and specific, like a knowledgeable beauty editor who asks the right follow-up question rather than a search engine returning results. Emotional goal: the user should feel personally attended to, and trust that the recommendation was considered for them specifically, not generated generically.

## Anti-references

- Generic AI-chatbot visual grammar: decorative "reasoning stage" indicators with no real state behind them (a timer pretending to be a process), loud unfocused background shaders/gradients that compete with content instead of supporting it, monotone typography where one serif does every job (headline, labels, prompts, body).
- Stock "AI landing page" tells: sweeping color-wash gradients, glassmorphism as decoration, gradient text, tiny uppercase tracked eyebrows on every section, 01/02/03 numbered scaffolding without a real sequence behind it.
- Cluttered arrival: too much conceptual furniture (brand mark, tagline, oversized headline, domain rail, 4-step process rail, 4 prompt tiles, explanatory transcript copy) before the user can act on their actual question.

## Design Principles

1. **Show, don't theater** — every visual signal implying "the system is working" must reflect real state. If there's no real multi-stage process behind it, don't animate one.
2. **Beauty needs to be seen, not just described** — recommendations should read as curated and specific (named products, clear structure, a reason why), not as generic prose that could answer any category of question.
3. **Restraint carries luxury** — one strong visual gesture (the shimmer canvas, the serif display headline) beats five competing ones. Loud is not the same as premium.
4. **Get out of the way fast** — minimize furniture between arrival and the user's first real answer. The interface should feel like it's listening, not performing.

## Accessibility & Inclusion

WCAG AA: body text contrast ≥4.5:1, large text ≥3:1. Domain rail and prompt controls must be real, keyboard-navigable, focus-visible controls (not decorative `<span>`s). Screen-reader labels on all interactive elements. Reduced-motion is already respected (WebGL shader disables, CSS animations gate on `prefers-reduced-motion`) — preserve this in any new motion work.
