# Reflection Answers

## 1. Project URL

Paste the GitHub Pages URL here after publishing:

`https://username.github.io/loreal-chatbot`

## 1B. LevelUps

I completed all three LevelUps: conversation history, latest user question display,
and a chat conversation UI with distinct user and assistant message bubbles.

## 2. Process Reflection

The part that required the most problem-solving was keeping the API key secure
while still making the chatbot feel responsive in the browser. I addressed it by
using a Cloudflare Worker as a middle layer. The page sends the conversation to
the Worker, and the Worker is the only place that talks to the AI provider with a
secret key. What surprised me was how much the system prompt mattered: a clear
prompt made the chatbot stay focused on L'Oreal products, routines, and beauty
recommendations instead of answering every random question.

## 3. Recruiter Talking Points

- Built a branded AI chatbot that helps users navigate skincare, haircare,
  makeup, and fragrance questions.
- Designed the interface to match L'Oreal's polished black, white, and gold
  visual identity.
- Used a system prompt to keep the chatbot focused on beauty-related questions
  and to politely reject unrelated topics.
- Routed AI requests through a Cloudflare Worker so the API key is not exposed
  in frontend code.
- Added conversation history and chat bubbles to make the experience feel like a
  real assistant instead of a single-response form.

## 4. L'Oreal Recruiter Response

I would highlight that the chatbot combines brand presentation with practical
AI functionality. It does more than answer generic questions: it is designed to
guide customers toward L'Oreal routines and product categories based on their
needs. The visual design uses a polished L'Oreal-inspired style, and the secure
Worker setup shows that I considered privacy and production deployment, not just
the demo interface. The project shows creativity through the customer-facing
experience and technical skill through API integration, prompt design,
conversation state, and secure deployment.
