---
name: L'Oreal Beauty Genius Atelier
description: A private beauty consultation, not a chatbot — near-black editorial stage with gold used as a rare signature, not wallpaper.
colors:
  ink-deep: "#0c0c0b"
  ink: "#141412"
  porcelain: "#f4f1ea"
  porcelain-dim: "#c9c4b7"
  gold: "#b89b5e"
  gold-bright: "#d8c39a"
  line: "#2a2823"
  danger: "#e8877a"
  skincare-accent: "#c9a97e"
  haircare-accent: "#c08a5a"
  makeup-accent: "#c65f6b"
  fragrance-accent: "#9b87c4"
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.75rem, 6vw, 6rem)"
    fontWeight: 500
    lineHeight: 0.94
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.5rem, 2.5vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Archivo', -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "'Archivo', -apple-system, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.pill}"
    padding: "16px 28px"
  button-primary-hover:
    backgroundColor: "{colors.gold-bright}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.pill}"
    padding: "16px 28px"
  domain-control:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.porcelain-dim}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  domain-control-active:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink-deep}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  recommendation-card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.md}"
    padding: "20px"
---

# Design System: L'Oreal Beauty Genius Atelier

## 1. Overview

**Creative North Star: "The Midnight Atelier"**

Picture a private consultation room after hours: low, warm light, one attentive editor, no crowd. The interface is dominated by near-black — not a generic "dark mode," but the actual color of an atelier at night, where gold is a signature worn once, not a wallpaper repeated everywhere. Every screen should feel like the user has the beauty editor's undivided attention, not like they're scrolling a marketing site that happens to have a chat box bolted on.

This system explicitly rejects the warm-cream-and-gold "AI luxury" default: a near-white parchment background with a gold accent sprinkled across every card, border, and icon is the single most common AI-generated palette of this era, and it reads as generic regardless of the brand it's dressed up as. Committing to near-black as the dominant surface — and demoting gold to a true accent — is what separates an editorial point of view from a template. This system also rejects decorative "AI is thinking" theater (reasoning stages with no real state behind them), monotone typography where one serif carries headline, label, and body copy alike, and generic prose standing in for real, structured beauty guidance.

**Key Characteristics:**
- Near-black ink as the dominant surface across ~85% of any screen
- Gold appears on ≤10% of any given screen: the send button, an active domain state, a single underline — never a background wash
- Serif reserved for display and headline moments only; sans-serif carries every functional and body role
- Structured, specific answer content (named products, clear reasoning) over generic paragraphs

## 2. Colors

A near-black editorial stage with warm porcelain text and a single gold signature, plus four muted domain accents used only when a category is actively selected.

### Primary
- **Ink Deep** (`#0c0c0b`): The dominant page background. Not a "dark mode gray" — a true near-black with a whisper of warmth, the base of the whole experience.
- **Gold** (`#b89b5e`): The one deliberate accent. Reserved for the primary action (send button), the active domain indicator, and small structural marks (a single rule, an active-state underline). Never a body background.

### Secondary
- **Gold Bright** (`#d8c39a`): Hover/active state for gold elements only. Never used at rest.

### Tertiary — Domain accents (used only on the active domain, never simultaneously)
- **Skincare Accent** (`#c9a97e`): warm sand-gold, used only when skincare is the active domain.
- **Haircare Accent** (`#c08a5a`): warm copper, used only when haircare is the active domain.
- **Makeup Accent** (`#c65f6b`): muted rose, used only when makeup is the active domain.
- **Fragrance Accent** (`#9b87c4`): muted violet, used only when fragrance is the active domain.

### Neutral
- **Ink** (`#141412`): Secondary surface — cards, the console, the transcript's raised elements — one step lighter than Ink Deep.
- **Porcelain** (`#f4f1ea`): Primary text on dark surfaces. Warm, not stark white — avoids the harshness of pure `#fff` on near-black.
- **Porcelain Dim** (`#c9c4b7`): Secondary/muted text — labels, metadata, inactive states.
- **Line** (`#2a2823`): Borders and dividers on dark surfaces — barely visible at rest, present on demand.
- **Danger** (`#e8877a`): Error states — warm coral-red, not a jarring pure red, stays in the system's warm family.

### Named Rules
**The Signature Rule.** Gold is worn once per screen, like a single piece of jewelry — the primary action, or the one active state. It is never a background, never a border on more than one element at a time, never repeated as decoration.

## 3. Typography

**Display Font:** Georgia, with 'Times New Roman' and serif fallback
**Body Font:** Archivo, with -apple-system, 'Helvetica Neue', Arial, sans-serif fallback
**Label/Mono Font:** Archivo, same stack as body, distinguished by weight and tracking, not family

**Character:** Georgia carries the moments that deserve editorial weight — the hero headline, section headlines, a recommended product's name. Archivo carries everything the user actually reads to get through their task — body copy, labels, buttons, metadata. The contrast between a warm literary serif and a precise geometric-humanist sans is what creates hierarchy; using Georgia everywhere (the current state) collapses that hierarchy into a single, undifferentiated voice.

### Hierarchy
- **Display** (500 weight, `clamp(2.75rem, 6vw, 6rem)`, 0.94 line-height): The hero headline only. One per page.
- **Headline** (500 weight, `clamp(1.5rem, 2.5vw, 2.25rem)`, 1.1 line-height): Section and card headlines — a recommendation's product name, a routine step title.
- **Title** (600 weight, 1.1rem, 1.3 line-height, Archivo): Component-level titles — rail labels, card headers.
- **Body** (400 weight, 1rem, 1.6 line-height, Archivo, max 68ch): Transcript prose, descriptions, everything the user reads at length.
- **Label** (700 weight, 0.78rem, 1.2 line-height, 0.08em tracking, uppercase, Archivo): Metadata, status text, domain-rail labels, form labels.

### Named Rules
**The One Serif Rule.** Georgia appears only in Display and Headline roles. If a piece of text is functional (a label, a button, a metadata line, a prompt), it is Archivo, always.

## 4. Elevation

Flat by default, on a near-black stage — depth is conveyed through layering (Ink Deep → Ink → a slightly lighter surface for the active console), not shadows. Shadows on a dark background read as dirt, not depth. The one exception: the console (the input area) gets a soft ambient glow to signal it is the primary interactive element floating above the transcript.

### Shadow Vocabulary
- **Console glow** (`box-shadow: 0 24px 80px rgba(184, 155, 94, 0.08)`): A faint gold-tinted glow under the console only, signaling "this is where you act."

### Named Rules
**The Layer-Not-Shadow Rule.** Depth on dark surfaces comes from stepping Ink Deep → Ink → a lighter card surface, never from a black-on-black shadow, which is invisible or muddy.

## 5. Components

### Buttons
- **Shape:** Full pill (`border-radius: 999px`)
- **Primary:** Gold background (`#b89b5e`), Ink Deep text (`#0c0c0b`), `16px 28px` padding, 700-weight Archivo label
- **Hover / Focus:** Background shifts to Gold Bright (`#d8c39a`), a 2px focus ring in Gold at 45% opacity, offset 3px
- **Disabled:** Gold at 40% opacity, cursor `wait` while a request is in flight

### Domain Controls (real buttons, not decorative spans)
- **Style:** Pill-shaped, Ink background, Porcelain Dim text at rest
- **Active state:** Gold background, Ink Deep text — but recolored to that domain's own accent (Skincare/Haircare/Makeup/Fragrance) rather than plain gold, so the active domain is visually distinct from the primary action button
- **Focus:** Visible focus ring, keyboard-operable — these must be real `<button>` elements, not `<span>`s with a click handler

### Recommendation Cards (new — replaces plain transcript prose for structured answers)
- **Corner Style:** `16px` radius
- **Background:** Ink (`#141412`), one step lighter than the page
- **Border:** 1px Line (`#2a2823`), barely visible at rest
- **Internal Padding:** `20px`
- **Content:** A headline-weight product/step name, a body-weight one-line rationale, and an optional Label-weight tag row (concern, finish, price band) — built from the AI's text response, not a fabricated product database
- **Shadow Strategy:** None — relies on the Ink/Ink Deep layering for separation, per the Layer-Not-Shadow Rule

### Transcript
- **User turns:** Ink Deep pill, right-aligned, Porcelain text
- **Assistant turns:** No pill/bubble — editorial prose directly on the Ink Deep stage, Georgia Headline weight for a short direct answer, Archivo Body for supporting detail, Recommendation Cards for structured product guidance

### Inputs / Fields
- **Style:** Transparent background inside the console container, Line-colored bottom rule only (no full border box) — feels like writing on the stage, not filling out a form
- **Focus:** The console's ambient glow intensifies slightly; no harsh outline
- **Error / Disabled:** Text dims to Porcelain Dim while `isLoading`, cursor `wait`

### Navigation / Console
- **Style:** The console is a floating Ink-surfaced pill-cornered container (`24px` radius) with the Console Glow shadow, anchored at the base of the stage — the one component allowed a shadow, because it is the single interactive anchor of the page

## 6. Do's and Don'ts

### Do:
- **Do** make Ink Deep (`#0c0c0b`) the dominant surface across the page — target ~85% of visual weight.
- **Do** treat gold as a signature: the send button, the active domain, one underline. Never a background, never repeated.
- **Do** use Georgia only for Display and Headline text; everything functional is Archivo.
- **Do** build domain controls as real, keyboard-operable `<button>` elements with visible focus states.
- **Do** render structured AI answers as Recommendation Cards when the response names a specific product or step, falling back to editorial prose for conversational replies.
- **Do** keep every reduced-motion fallback already in place; new motion must gate on `prefers-reduced-motion`.

### Don't:
- **Don't** use a cream, sand, or parchment body background — per PRODUCT.md's anti-references, this is the "saturated AI default of 2026" regardless of brand dressing.
- **Don't** let gold (or any accent) become a pervasive background wash, border-everywhere treatment, or repeated card accent.
- **Don't** animate a multi-stage "reasoning" indicator that doesn't reflect real backend state — per PRODUCT.md, "show, don't theater."
- **Don't** let the WebGL canvas produce large, loud color-wash gradients that compete with the transcript — the shimmer is ambient texture, not a headline visual.
- **Don't** use `border-left`/`border-right` as a colored accent stripe on cards or list items.
- **Don't** render the domain rail as non-interactive `<span>` elements.
- **Don't** let a single serif family carry headline, label, prompt, and body roles simultaneously — collapse the hierarchy and the page reads as one undifferentiated voice.
